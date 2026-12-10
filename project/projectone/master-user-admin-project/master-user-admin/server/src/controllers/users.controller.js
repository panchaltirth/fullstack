import bcrypt from "bcryptjs";
import Joi from "joi";
import { pool } from "../config/db.js";
import { fileToRecord, safeDeleteFile } from "../utils/files.js";

const sortable = {
  name: "u.name",
  email: "u.email",
  age: "u.age",
  gender: "u.gender",
  country: "u.country",
  date: "u.date",
  createdAt: "u.created_at",
};

const formSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().email().max(190).required(),
  password: Joi.string().min(6).max(100).allow(""),
  age: Joi.number().integer().min(1).max(120).allow(null, ""),
  gender: Joi.string().valid("male", "female", "other").required(),
  country: Joi.string().max(80).required(),
  languages: Joi.array().items(Joi.string()).default([]),
  skills: Joi.array().items(Joi.string()).default([]),
  bio: Joi.string().allow("").max(5000),
  date: Joi.string().allow(""),
  employmentStatus: Joi.string()
    .valid("student", "employed", "freelancer", "unemployed")
    .required(),
  companyName: Joi.string().allow("").max(160),
  experiences: Joi.array()
    .items(
      Joi.object({
        id: Joi.any(),
        name: Joi.string().trim().required(),
        gender: Joi.string().valid("male", "female", "other").required(),
        languages: Joi.array().items(Joi.string()).default([]),
        skills: Joi.array().items(Joi.string()).default([]),
        date: Joi.string().allow(""),
      }),
    )
    .default([]),
  deletedProfilePictureId: Joi.any().allow(null, ""),
  deletedDocumentIds: Joi.array().items(Joi.number()).default([]),
  deletedExperienceSingleFileIds: Joi.array().items(Joi.number()).default([]),
  deletedExperienceMultipleFileIds: Joi.array().items(Joi.number()).default([]),
});

function parseJson(value, fallback = []) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function parseForm(req) {
  return {
    ...req.body,
    age:
      req.body.age === "" || req.body.age === undefined
        ? null
        : Number(req.body.age),
    languages: parseJson(req.body.languages),
    employmentStatus: req.body.employmentStatus || "employed",
    companyName: req.body.companyName || "",
    skills: parseJson(req.body.skills),
    experiences: parseJson(req.body.experiences),
    deletedDocumentIds: parseJson(req.body.deletedDocumentIds),
    deletedExperienceSingleFileIds: parseJson(
      req.body.deletedExperienceSingleFileIds,
    ),
    deletedExperienceMultipleFileIds: parseJson(
      req.body.deletedExperienceMultipleFileIds,
    ),
  };
}

function serializeUser(row, documents, experiences) {
  return {
    ...row,
    employmentStatus: row.employment_status,
    companyName: row.company_name || "",
    languages: parseJson(row.languages_json),
    skills: parseJson(row.skills_json),
    profilePicture: row.profile_picture_url
      ? {
          id: `profile-${row.id}`,
          url: row.profile_picture_url,
          originalName: "Profile picture",
          mimetype: "image/*",
        }
      : null,
    documents: documents
      .filter((d) => d.user_id === row.id)
      .map((d) => ({
        id: d.id,
        url: d.url,
        originalName: d.original_name,
        mimetype: d.mimetype,
      })),
    experiences: experiences
      .filter((e) => e.user_id === row.id)
      .map((e) => ({
        id: e.id,
        name: e.name,
        gender: e.gender,
        date: e.date,
        languages: parseJson(e.languages_json),
        skills: parseJson(e.skills_json),
        singleFile: e.single_file_url
          ? {
              id: `exp-single-${e.id}`,
              url: e.single_file_url,
              originalName: e.single_file_name,
              mimetype: e.single_file_mimetype,
            }
          : null,
        multipleFiles: e.files.map((f) => ({
          id: f.id,
          url: f.url,
          originalName: f.original_name,
          mimetype: f.mimetype,
        })),
      })),
  };
}

async function hydrateUsers(rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");
  const [docs] = await pool.query(
    `SELECT * FROM user_documents WHERE user_id IN (${placeholders})`,
    ids,
  );
  const [exp] = await pool.query(
    `SELECT * FROM experiences WHERE user_id IN (${placeholders})`,
    ids,
  );
  const expIds = exp.map((e) => e.id);
  let files = [];
  if (expIds.length) {
    const p = expIds.map(() => "?").join(",");
    const [result] = await pool.query(
      `SELECT * FROM experience_files WHERE experience_id IN (${p})`,
      expIds,
    );
    files = result;
  }
  const grouped = exp.map((e) => ({
    ...e,
    files: files.filter((f) => f.experience_id === e.id),
  }));
  return rows.map((r) => serializeUser(r, docs, grouped));
}

function filesByField(files = []) {
  const map = {};
  for (const file of files) (map[file.fieldname] ||= []).push(file);
  return map;
}

async function saveExperiences(connection, userId, experiences, fieldFiles) {
  for (let i = 0; i < experiences.length; i++) {
    const e = experiences[i];
    const single = fieldFiles[`experience_${i}_singleFile`]?.[0];
    const [result] = await connection.query(
      `INSERT INTO experiences (user_id,name,gender,languages_json,skills_json,date,single_file_url,single_file_name,single_file_mimetype) VALUES (?,?,?,?,?,?,?,?,?)`,
      [
        userId,
        e.name,
        e.gender,
        JSON.stringify(e.languages || []),
        JSON.stringify(e.skills || []),
        e.date || null,
        single ? `/uploads/${single.filename}` : null,
        single?.originalname || null,
        single?.mimetype || null,
      ],
    );
    const experienceId = result.insertId;
    for (const file of fieldFiles[`experience_${i}_multipleFiles`] || []) {
      await connection.query(
        `INSERT INTO experience_files (experience_id,original_name,url,mimetype) VALUES (?,?,?,?)`,
        [
          experienceId,
          file.originalname,
          `/uploads/${file.filename}`,
          file.mimetype,
        ],
      );
    }
  }
}

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const search = String(req.query.search || "").trim();
    const country = String(req.query.country || "").trim();
    const gender = String(req.query.gender || "").trim();
    const sortBy = sortable[req.query.sortBy] ? req.query.sortBy : "createdAt";
    const sortOrder =
      String(req.query.sortOrder).toLowerCase() === "asc" ? "ASC" : "DESC";
    const where = [];
    const params = [];
    if (search) {
      where.push("(u.name LIKE ? OR u.email LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }
    if (country) {
      where.push("u.country = ?");
      params.push(country);
    }
    if (gender) {
      where.push("u.gender = ?");
      params.push(gender);
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const [[countRow]] = await pool.query(
      `SELECT COUNT(*) total FROM users u ${whereSql}`,
      params,
    );
    const total = Number(countRow.total);
    const offset = (page - 1) * limit;
    const [rows] = await pool.query(
      `SELECT u.* FROM users u ${whereSql} ORDER BY ${sortable[sortBy]} ${sortOrder}, u.id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    res.json({
      data: await hydrateUsers(rows),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getUser(req, res, next) {
  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [
      req.params.id,
    ]);
    if (!rows.length)
      return res.status(404).json({ message: "User not found" });
    const [data] = await hydrateUsers(rows);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const data = parseForm(req);
    const { error } = formSchema.validate(data, { abortEarly: false });
    if (error)
      return res.status(400).json({
        message: "Validation failed",
        errors: error.details.map((d) => ({
          path: d.path.join("."),
          message: d.message,
        })),
      });
    const files = filesByField(req.files);
    await connection.beginTransaction();
    const passwordHash = data.password
      ? await bcrypt.hash(data.password, 12)
      : null;
    const profile = files.profilePicture?.[0];
    const [result] = await connection.query(
      `INSERT INTO users (name,email,password_hash,age,gender,country,languages_json,skills_json,bio,date,employment_status,company_name,profile_picture_url) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        data.name,
        data.email,
        passwordHash,
        data.age || null,
        data.gender,
        data.country,
        JSON.stringify(data.languages),
        JSON.stringify(data.skills),
        data.bio || "",
        data.date || null,
        data.employmentStatus,
        data.employmentStatus === "employed" ? data.companyName || null : null,
        profile ? `/uploads/${profile.filename}` : null,
      ],
    );
    const userId = result.insertId;
    for (const file of files.documents || [])
      await connection.query(
        `INSERT INTO user_documents (user_id,original_name,url,mimetype) VALUES (?,?,?,?)`,
        [userId, file.originalname, `/uploads/${file.filename}`, file.mimetype],
      );
    await saveExperiences(connection, userId, data.experiences, files);
    await connection.commit();
    res.status(201).json({ message: "User created", id: userId });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

export async function updateUser(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const data = parseForm(req);
    const { error } = formSchema.validate(data, { abortEarly: false });
    if (error)
      return res.status(400).json({
        message: "Validation failed",
        errors: error.details.map((d) => ({
          path: d.path.join("."),
          message: d.message,
        })),
      });
    const files = filesByField(req.files);
    await connection.beginTransaction();
    const [existingRows] = await connection.query(
      "SELECT * FROM users WHERE id = ?",
      [id],
    );
    if (!existingRows.length) {
      await connection.rollback();
      return res.status(404).json({ message: "User not found" });
    }
    const existing = existingRows[0];
    const profile = files.profilePicture?.[0];
    const passwordPart = data.password ? ", password_hash=?" : "";
    const params = [
      data.name,
      data.email,
      data.age || null,
      data.gender,
      data.country,
      JSON.stringify(data.languages),
      JSON.stringify(data.skills),
      data.bio || "",
      data.date || null,
      data.employmentStatus,
      data.employmentStatus === "employed" ? data.companyName || null : null,
      profile ? `/uploads/${profile.filename}` : existing.profile_picture_url,
    ];
    if (data.password) params.push(await bcrypt.hash(data.password, 12));
    params.push(id);
    await connection.query(
      `UPDATE users SET name=?,email=?,age=?,gender=?,country=?,languages_json=?,skills_json=?,bio=?,date=?,employment_status=?,company_name=?,profile_picture_url=?${passwordPart} WHERE id=?`,
      params,
    );
    if (data.deletedProfilePictureId && existing.profile_picture_url)
      await safeDeleteFile(existing.profile_picture_url);
    for (const docId of data.deletedDocumentIds || []) {
      const [rows] = await connection.query(
        "SELECT url FROM user_documents WHERE id=? AND user_id=?",
        [docId, id],
      );
      if (rows[0]) await safeDeleteFile(rows[0].url);
      await connection.query(
        "DELETE FROM user_documents WHERE id=? AND user_id=?",
        [docId, id],
      );
    }
    for (const file of files.documents || [])
      await connection.query(
        `INSERT INTO user_documents (user_id,original_name,url,mimetype) VALUES (?,?,?,?)`,
        [id, file.originalname, `/uploads/${file.filename}`, file.mimetype],
      );
    await connection.query("DELETE FROM experiences WHERE user_id=?", [id]);
    await saveExperiences(connection, id, data.experiences, files);
    await connection.commit();
    res.json({ message: "User updated" });
  } catch (err) {
    await connection.rollback();
    next(err);
  } finally {
    connection.release();
  }
}

export async function deleteUser(req, res, next) {
  try {
    const [result] = await pool.query("DELETE FROM users WHERE id=?", [
      req.params.id,
    ]);
    if (!result.affectedRows)
      return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
}

export async function bulkDelete(req, res, next) {
  const ids = Array.isArray(req.body.ids)
    ? req.body.ids.map(Number).filter(Number.isInteger)
    : [];
  if (!ids.length)
    return res
      .status(400)
      .json({ message: "ids must contain at least one user id" });
  try {
    const p = ids.map(() => "?").join(",");
    const [result] = await pool.query(
      `DELETE FROM users WHERE id IN (${p})`,
      ids,
    );
    res.json({ message: "Users deleted", deleted: result.affectedRows });
  } catch (err) {
    next(err);
  }
}

export async function inlineEdit(req, res, next) {
  const allowed = {
    name: "name",
    email: "email",
    age: "age",
    gender: "gender",
    country: "country",
    date: "date",
  };
  try {
    const field = allowed[req.body.field];
    if (!field)
      return res.status(400).json({ message: "Field cannot be edited inline" });
    let value = req.body.value;
    if (field === "age") value = value === "" ? null : Number(value);
    if (field === "gender" && !["male", "female", "other"].includes(value))
      return res.status(400).json({ message: "Invalid gender" });
    if (field === "name" && String(value).trim().length < 2)
      return res
        .status(400)
        .json({ message: "Name must have at least 2 characters" });
    await pool.query(`UPDATE users SET ${field}=? WHERE id=?`, [
      value,
      req.params.id,
    ]);
    res.json({ message: "Inline update saved" });
  } catch (err) {
    next(err);
  }
}
