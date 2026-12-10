const pool = require("../config/db");

const SORT = {
  id: "u.id",
  firstName: "u.first_name",
  lastName: "u.last_name",
  email: "u.email",
  role: "r.name",
  status: "u.status",
  department: "u.department",
  createdAt: "u.created_at",
};

function parseJson(value, fallback) {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (_error) {
    return fallback;
  }
}

async function findAllUsers(q) {
  const where = [];
  const params = [];

  if (q.search) {
    where.push("(u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)");

    const search = `%${q.search}%`;
    params.push(search, search, search);
  }

  if (q.role) {
    where.push("r.name=?");
    params.push(q.role);
  }

  if (q.status) {
    where.push("u.status=?");
    params.push(q.status);
  }

  if (q.department) {
    where.push("u.department=?");
    params.push(q.department);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const order = SORT[q.sortBy] || SORT.createdAt;
  const direction =
    String(q.sortOrder || "DESC").toUpperCase() === "ASC" ? "ASC" : "DESC";

  const [countRows] = await pool.query(
    `SELECT COUNT(*) total
     FROM users u
     JOIN roles r ON r.id=u.role_id
     ${whereSql}`,
    params,
  );

  const offset = (q.page - 1) * q.limit;

  const [rows] = await pool.query(
    `SELECT
       u.id,
       u.first_name firstName,
       u.last_name lastName,
       u.email,
       u.phone,
       r.name role,
       u.status,
       u.department,
       u.gender,
       u.dob,
       u.employment_type employmentType,
       u.contract_start_date contractStartDate,
       u.contract_end_date contractEndDate,
       u.version,
       u.created_at createdAt
     FROM users u
     JOIN roles r ON r.id=u.role_id
     ${whereSql}
     ORDER BY ${order} ${direction}
     LIMIT ? OFFSET ?`,
    [...params, q.limit, offset],
  );

  return {
    rows,
    total: countRows[0].total,
  };
}

async function findUserById(id, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       u.id,
       u.first_name firstName,
       u.last_name lastName,
       u.email,
       u.phone,
       r.name role,
       u.status,
       u.department,
       u.gender,
       u.dob,
       u.employment_type employmentType,
       u.contract_start_date contractStartDate,
       u.contract_end_date contractEndDate,
       u.version,
       u.password_hash passwordHash,
       u.phone_numbers phoneNumbers,
       u.addresses addresses,
       u.experience experience,
       u.hobbies hobbies,
       u.created_at createdAt
     FROM users u
     JOIN roles r ON r.id=u.role_id
     WHERE u.id=?`,
    [id],
  );

  const user = rows[0] || null;

  if (!user) return null;

  user.phoneNumbers = parseJson(user.phoneNumbers, []);
  user.addresses = parseJson(user.addresses, []);
  user.experience = parseJson(user.experience, []);
  user.hobbies = parseJson(user.hobbies, []);

  return user;
}

async function findUserByEmail(email, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       u.id,
       u.first_name firstName,
       u.last_name lastName,
       u.email,
       u.password_hash passwordHash,
       u.status,
       r.name role
     FROM users u
     JOIN roles r ON r.id=u.role_id
     WHERE u.email=?`,
    [email],
  );

  return rows[0] || null;
}

async function findRoleByName(name, conn = pool) {
  const [rows] = await conn.query("SELECT id,name FROM roles WHERE name=?", [
    name,
  ]);

  return rows[0] || null;
}

async function createUser(data, conn = pool) {
  const [result] = await conn.query(
    `INSERT INTO users(
       first_name,
       last_name,
       email,
       phone,
       password_hash,
       role_id,
       status,
       department,
       gender,
       dob,
       employment_type,
       contract_start_date,
       contract_end_date,
       phone_numbers,
       addresses,
       experience,
       hobbies
     ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      data.firstName,
      data.lastName,
      data.email,
      data.phone || null,
      data.password,
      data.roleId,
      data.status,
      data.department || null,
      data.gender || null,
      data.dob || null,
      data.employmentType,
      data.contractStartDate || null,
      data.contractEndDate || null,
      JSON.stringify(data.phoneNumbers || []),
      JSON.stringify(data.addresses || []),
      JSON.stringify(data.experience || []),
      JSON.stringify(data.hobbies || []),
    ],
  );

  return result.insertId;
}

async function updateUser(id, data, conn = pool) {
  const [result] = await conn.query(
    `UPDATE users
     SET
       first_name=?,
       last_name=?,
       email=?,
       phone=?,
       role_id=?,
       status=?,
       department=?,
       gender=?,
       dob=?,
       employment_type=?,
       contract_start_date=?,
       contract_end_date=?,
       phone_numbers=?,
       addresses=?,
       experience=?,
       hobbies=?,
       version=version+1
     WHERE id=? AND version=?`,
    [
      data.firstName,
      data.lastName,
      data.email,
      data.phone || null,
      data.roleId,
      data.status,
      data.department || null,
      data.gender || null,
      data.dob || null,
      data.employmentType,
      data.contractStartDate || null,
      data.contractEndDate || null,
      JSON.stringify(data.phoneNumbers || []),
      JSON.stringify(data.addresses || []),
      JSON.stringify(data.experience || []),
      JSON.stringify(data.hobbies || []),
      id,
      data.version,
    ],
  );

  return result.affectedRows;
}

async function deleteUser(id, conn = pool) {
  const [result] = await conn.query("DELETE FROM users WHERE id=?", [id]);

  return result.affectedRows;
}

async function deleteUsersByIds(ids, conn = pool) {
  if (!ids.length) return 0;

  const placeholders = ids.map(() => "?").join(",");

  const [result] = await conn.query(
    `DELETE FROM users WHERE id IN (${placeholders})`,
    ids,
  );

  return result.affectedRows;
}

async function findAllPermissions() {
  const [rows] = await pool.query(
    "SELECT id,name,description FROM permissions ORDER BY name",
  );

  return rows;
}

async function findUserSkills(id, conn = pool) {
  const [rows] = await conn.query(
    "SELECT skill FROM user_skills WHERE user_id=? ORDER BY skill",
    [id],
  );

  return rows.map((row) => row.skill);
}

async function findUserPermissions(id, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       p.id,
       p.name,
       p.description
     FROM user_permissions up
     JOIN permissions p ON p.id=up.permission_id
     WHERE up.user_id=?
     ORDER BY p.name`,
    [id],
  );

  return rows;
}

async function replaceUserSkills(id, skills, conn) {
  await conn.query("DELETE FROM user_skills WHERE user_id=?", [id]);

  if (!skills?.length) return;

  await conn.query("INSERT INTO user_skills(user_id,skill) VALUES ?", [
    skills.map((skill) => [id, skill]),
  ]);
}

async function replaceUserPermissions(id, permissionIds, conn) {
  await conn.query("DELETE FROM user_permissions WHERE user_id=?", [id]);

  if (!permissionIds?.length) return;

  await conn.query(
    "INSERT INTO user_permissions(user_id,permission_id) VALUES ?",
    [permissionIds.map((permissionId) => [id, permissionId])],
  );
}

async function dashboard() {
  const [[total]] = await pool.query("SELECT COUNT(*) total FROM users");

  const [[active]] = await pool.query(
    "SELECT COUNT(*) total FROM users WHERE status='ACTIVE'",
  );

  const [[inactive]] = await pool.query(
    "SELECT COUNT(*) total FROM users WHERE status='INACTIVE'",
  );

  const [[admins]] = await pool.query(
    `SELECT COUNT(*) total
     FROM users u
     JOIN roles r ON r.id=u.role_id
     WHERE r.name='ADMIN'`,
  );

  const [[users]] = await pool.query(
    `SELECT COUNT(*) total
     FROM users u
     JOIN roles r ON r.id=u.role_id
     WHERE r.name='USER'`,
  );

  const [recentUsers] = await pool.query(
    `SELECT
       u.id,
       u.first_name firstName,
       u.last_name lastName,
       u.email,
       r.name role,
       u.created_at createdAt
     FROM users u
     JOIN roles r ON r.id=u.role_id
     ORDER BY u.created_at DESC
     LIMIT 5`,
  );

  return {
    totalUsers: total.total,
    activeUsers: active.total,
    inactiveUsers: inactive.total,
    adminCount: admins.total,
    userCount: users.total,
    recentUsers,
  };
}

async function findUserFiles(userId, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       id,
       user_id userId,
       original_name originalName,
       stored_name storedName,
       mime_type mimeType,
       size,
       storage_path storagePath,
       file_type fileType,
       created_at createdAt
     FROM user_files
     WHERE user_id=?
     ORDER BY
       CASE WHEN file_type='AVATAR' THEN 0 ELSE 1 END,
       created_at DESC`,
    [userId],
  );

  return rows;
}

async function findFileById(fileId, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       id,
       user_id userId,
       original_name originalName,
       stored_name storedName,
       mime_type mimeType,
       size,
       storage_path storagePath,
       file_type fileType,
       created_at createdAt
     FROM user_files
     WHERE id=?`,
    [fileId],
  );

  return rows[0] || null;
}

async function findAvatar(userId, conn = pool) {
  const [rows] = await conn.query(
    `SELECT
       id,
       user_id userId,
       original_name originalName,
       stored_name storedName,
       mime_type mimeType,
       size,
       storage_path storagePath,
       file_type fileType,
       created_at createdAt
     FROM user_files
     WHERE user_id=? AND file_type='AVATAR'
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId],
  );

  return rows[0] || null;
}

async function createFile(data, conn = pool) {
  const [result] = await conn.query(
    `INSERT INTO user_files(
       user_id,
       original_name,
       stored_name,
       mime_type,
       size,
       storage_path,
       file_type
     ) VALUES(?,?,?,?,?,?,?)`,
    [
      data.userId,
      data.originalName,
      data.storedName,
      data.mimeType,
      data.size,
      data.storagePath,
      data.fileType,
    ],
  );

  return result.insertId;
}

async function deleteAvatarRows(userId, conn = pool) {
  const [result] = await conn.query(
    "DELETE FROM user_files WHERE user_id=? AND file_type='AVATAR'",
    [userId],
  );

  return result.affectedRows;
}

async function deleteFileById(fileId, conn = pool) {
  const [result] = await conn.query("DELETE FROM user_files WHERE id=?", [
    fileId,
  ]);

  return result.affectedRows;
}

module.exports = {
  findAllUsers,
  findUserById,
  findUserByEmail,
  findRoleByName,
  createUser,
  updateUser,
  deleteUser,
  deleteUsersByIds,
  findAllPermissions,
  findUserSkills,
  findUserPermissions,
  replaceUserSkills,
  replaceUserPermissions,
  dashboard,
  findUserFiles,
  findFileById,
  findAvatar,
  createFile,
  deleteAvatarRows,
  deleteFileById,
};
