const bcrypt = require("bcryptjs");
const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const { parse, replaceRelations, details } = require("../services/userData");
const { removeTemp } = require("../services/files");

const userFields = (b) => [
  b.name,
  b.dateOfBirth || null,
  b.email.toLowerCase(),
  b.gender || null,
  b.about || null,
  b.countryId || null,
  b.stateId || null,
  b.cityId || null,
];

exports.dashboard = asyncHandler(async (req, res) => {
  const [r] = await pool.execute(
    "SELECT COUNT(*) totalUsers,COALESCE(SUM(is_active=1),0) activeUsers FROM users WHERE role='user'",
  );
  res.json({ data: r[0] });
});
exports.adminProfile = asyncHandler(async (req, res) =>
  res.json({ user: req.user }),
);
exports.updateAdminProfile = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (name.length < 2 || name.length > 120)
    return res.status(400).json({ message: "Name must be 2–120 characters." });
  await pool.execute("UPDATE users SET name=? WHERE id=? AND role=?", [
    name,
    req.user.id,
    "admin",
  ]);
  res.json({ message: "Profile updated." });
});
exports.changeAdminPassword = asyncHandler(async (req, res) => {
  const [r] = await pool.execute("SELECT password_hash FROM users WHERE id=?", [
    req.user.id,
  ]);
  if (!(await bcrypt.compare(req.body.currentPassword, r[0].password_hash)))
    return res.status(400).json({ message: "Current password is incorrect." });
  const hash = await bcrypt.hash(req.body.newPassword, 12);
  await pool.execute("UPDATE users SET password_hash=? WHERE id=?", [
    hash,
    req.user.id,
  ]);
  await pool.execute(
    "UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=? AND revoked_at IS NULL",
    [req.user.id],
  );
  res.json({ message: "Password changed. Please log in again." });
});

exports.list = asyncHandler(async (req, res) => {
  const q = req.query,
    page = Number(q.page),
    limit = Number(q.limit),
    offset = (page - 1) * limit;
  const sortMap = {
    name: "u.name",
    dateOfBirth: "u.date_of_birth",
    email: "u.email",
    gender: "u.gender",
    createdAt: "u.created_at",
  };
  const order = q.sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";
  const cond = ["u.role='user'"],
    p = [];
  if (q.search) {
    const like = `%${q.search}%`;
    cond.push(
      "(u.name LIKE ? OR u.email LIKE ? OR ci.name LIKE ? OR st.name LIKE ? OR co.name LIKE ?)",
    );
    p.push(like, like, like, like, like);
  }
  for (const [key, col] of [
    ["gender", "u.gender"],
    ["countryId", "u.country_id"],
    ["stateId", "u.state_id"],
    ["cityId", "u.city_id"],
  ]) {
    if (q[key]) {
      cond.push(`${col}=?`);
      p.push(q[key]);
    }
  }
  const where = cond.join(" AND ");
  const [count] = await pool.execute(
    `SELECT COUNT(*) total FROM users u LEFT JOIN countries co ON co.id=u.country_id LEFT JOIN states st ON st.id=u.state_id LEFT JOIN cities ci ON ci.id=u.city_id WHERE ${where}`,
    p,
  );
  const [rows] = await pool.execute(
    `SELECT u.id,u.name,u.date_of_birth,u.email,u.gender,u.about,u.profile_photo_file_id,
   co.name country,st.name state,ci.name city
   FROM users u LEFT JOIN countries co ON co.id=u.country_id LEFT JOIN states st ON st.id=u.state_id
   LEFT JOIN cities ci ON ci.id=u.city_id WHERE ${where}
   ORDER BY ${sortMap[q.sortBy] || "u.created_at"} ${order} LIMIT ? OFFSET ?`,
    [...p, limit, offset],
  );
  res.json({
    data: rows.map((u) => ({
      ...u,
      profilePhotoUrl: u.profile_photo_file_id
        ? `/api/files/${u.profile_photo_file_id}`
        : null,
    })),
    pagination: {
      page,
      limit,
      total: count[0].total,
      totalPages: Math.ceil(count[0].total / limit),
    },
  });
});

async function persistUser(req, res, isUpdate) {
  const id = req.params.id,
    body = req.body,
    files = req.files || [];
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (isUpdate) {
      const [exists] = await conn.execute(
        "SELECT id FROM users WHERE id=? AND role='user' FOR UPDATE",
        [id],
      );
      if (!exists.length) {
        await conn.rollback();
        await removeTemp(files);
        return res.status(404).json({ message: "User not found." });
      }
      const [oldPhoto] = await conn.execute(
        "SELECT profile_photo_file_id FROM users WHERE id=?",
        [id],
      );
      const photo = files.find((f) => f.fieldname === "profilePhoto");
      let photoId = oldPhoto[0].profile_photo_file_id;
      if (photo) {
        const [fr] = await conn.execute(
          "INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)",
          [
            id,
            photo.filename,
            photo.originalname,
            photo.mimetype,
            photo.size,
            "profile",
          ],
        );
        photoId = fr.insertId;
      }
      await conn.execute(
        `UPDATE users SET name=?,date_of_birth=?,email=?,gender=?,about=?,country_id=?,state_id=?,city_id=?,profile_photo_file_id=? WHERE id=?`,
        [...userFields(body), photoId, id],
      );
      if (body.password) {
        await conn.execute("UPDATE users SET password_hash=? WHERE id=?", [
          await bcrypt.hash(body.password, 12),
          id,
        ]);
        await conn.execute(
          "UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=? AND revoked_at IS NULL",
          [id],
        );
      }
      // Keep old employment logos when a matching entry supplies its existingLogoFileId.
      const oldJobs = parse(body.employment);
      await conn.execute("DELETE FROM employment_details WHERE user_id=?", [
        id,
      ]);
      await insertJobs(conn, id, oldJobs, files);
    } else {
      if (!body.password)
        throw Object.assign(new Error("Password is required."), {
          status: 400,
        });
      const [photo] = [files.find((f) => f.fieldname === "profilePhoto")];
      const [r] = await conn.execute(
        `INSERT INTO users(name,date_of_birth,email,password_hash,role,gender,about,country_id,state_id,city_id)
     VALUES(?,?,?,?,'user',?,?,?,?,?)`,
        [
          ...userFields(body).slice(0, 3),
          await bcrypt.hash(body.password, 12),
          ...userFields(body).slice(3),
        ],
      );
      const newId = r.insertId;
      if (photo) {
        const [fr] = await conn.execute(
          "INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)",
          [
            newId,
            photo.filename,
            photo.originalname,
            photo.mimetype,
            photo.size,
            "profile",
          ],
        );
        await conn.execute(
          "UPDATE users SET profile_photo_file_id=? WHERE id=?",
          [fr.insertId, newId],
        );
      }
      await replaceRelations(conn, newId, body, files, newId);
    }
    if (isUpdate)
      await replaceRelationsWithoutEmployment(conn, id, body, files, id);
    await conn.commit();
    res.status(isUpdate ? 200 : 201).json({
      message: isUpdate ? "User updated." : "User created.",
      id: isUpdate ? id : undefined,
    });
  } catch (e) {
    await conn.rollback();
    await removeTemp(files);
    throw e;
  } finally {
    conn.release();
  }
}
async function insertJobs(conn, userId, jobs, files) {
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i];
    if (!j.companyName && !j.jobTitle) continue;
    if (!j.companyName || !j.jobTitle)
      throw Object.assign(
        new Error("Each employment entry needs company name and job title."),
        { status: 400 },
      );
    const logo = files.find((f) => f.fieldname === `employmentLogo_${i}`);
    let logoId = null;
    if (logo) {
      const [fr] = await conn.execute(
        "INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)",
        [
          userId,
          logo.filename,
          logo.originalname,
          logo.mimetype,
          logo.size,
          "employment_logo",
        ],
      );
      logoId = fr.insertId;
    } else if (j.existingLogoFileId) {
      // Never trust a client-supplied file ID without checking owner and purpose.
      const [old] = await conn.execute(
        "SELECT id FROM stored_files WHERE id=? AND owner_user_id=? AND purpose='employment_logo'",
        [j.existingLogoFileId, userId],
      );
      if (old.length) logoId = old[0].id;
    }
    const [r] = await conn.execute(
      `INSERT INTO employment_details(user_id,company_name,job_title,employment_type,currently_working,work_mode,experience_level,description,company_logo_file_id)
    VALUES(?,?,?,?,?,?,?,?,?)`,
      [
        userId,
        j.companyName,
        j.jobTitle,
        j.employmentType || null,
        !!j.currentlyWorking,
        j.workMode || null,
        j.experienceLevel || null,
        j.description || null,
        logoId,
      ],
    );
    for (const s of j.skills || [])
      await conn.execute(
        "INSERT IGNORE INTO employment_skills(employment_id,skill) VALUES(?,?)",
        [r.insertId, s],
      );
    for (const b of j.benefits || [])
      await conn.execute(
        "INSERT IGNORE INTO employment_benefits(employment_id,benefit) VALUES(?,?)",
        [r.insertId, b],
      );
  }
}
async function replaceRelationsWithoutEmployment(
  conn,
  userId,
  body,
  files,
  ownerId,
) {
  const hobbies = parse(body.hobbies),
    skills = parse(body.skills);
  await conn.execute("DELETE FROM user_hobbies WHERE user_id=?", [userId]);
  await conn.execute("DELETE FROM user_skills WHERE user_id=?", [userId]);
  for (const h of hobbies)
    await conn.execute(
      "INSERT IGNORE INTO user_hobbies(user_id,hobby) VALUES(?,?)",
      [userId, h],
    );
  for (const s of skills)
    await conn.execute(
      "INSERT IGNORE INTO user_skills(user_id,skill) VALUES(?,?)",
      [userId, s],
    );
  for (const f of files.filter((x) => x.fieldname === "documents")) {
    const [r] = await conn.execute(
      "INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)",
      [ownerId, f.filename, f.originalname, f.mimetype, f.size, "document"],
    );
    await conn.execute(
      "INSERT INTO user_documents(user_id,file_id) VALUES(?,?)",
      [userId, r.insertId],
    );
  }
}
exports.create = asyncHandler(async (req, res) => persistUser(req, res, false));
exports.update = asyncHandler(async (req, res) => persistUser(req, res, true));
exports.get = asyncHandler(async (req, res) => {
  const u = await details(req.params.id);
  if (!u || u.role !== "user")
    return res.status(404).json({ message: "User not found." });
  res.json({ data: u });
});
exports.remove = asyncHandler(async (req, res) => {
  const [r] = await pool.execute(
    "DELETE FROM users WHERE id=? AND role='user'",
    [req.params.id],
  );
  if (!r.affectedRows)
    return res.status(404).json({ message: "User not found." });
  res.json({ message: "User deleted." });
});
