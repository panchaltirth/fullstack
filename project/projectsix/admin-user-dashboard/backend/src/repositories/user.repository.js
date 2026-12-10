const pool = require("../config/db");

const SORT_COLUMNS = {
  id: "u.id",
  firstName: "u.first_name",
  lastName: "u.last_name",
  email: "u.email",
  role: "r.name",
  status: "u.status",
  department: "u.department",
  createdAt: "u.created_at",
};

async function findAllUsers({
  page = 1,
  limit = 10,
  search = "",
  role = "",
  status = "",
  department = "",
  sortBy = "createdAt",
  sortOrder = "desc",
}) {
  const offset = (page - 1) * limit;

  const sortColumn = SORT_COLUMNS[sortBy] || SORT_COLUMNS.createdAt;

  const order = sortOrder === "asc" ? "ASC" : "DESC";

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push(`
      (
        u.first_name LIKE ?
        OR u.last_name LIKE ?
        OR u.email LIKE ?
      )
    `);

    const searchValue = `%${search}%`;

    params.push(searchValue, searchValue, searchValue);
  }

  if (role) {
    conditions.push("r.name = ?");

    params.push(role);
  }

  if (status) {
    conditions.push("u.status = ?");

    params.push(status);
  }

  if (department) {
    conditions.push("u.department LIKE ?");

    params.push(`%${department}%`);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [countRows] = await pool.query(
    `
        SELECT COUNT(*) AS total
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        ${whereClause}
      `,
    params,
  );

  const total = Number(countRows[0]?.total) || 0;

  const [rows] = await pool.query(
    `
        SELECT
          u.id,
          u.first_name AS firstName,
          u.last_name AS lastName,
          u.email,
          u.phone,
          r.name AS role,
          u.status,
          u.department,
          u.gender,
          u.dob,
          u.employment_type AS employmentType,
          u.contract_start_date AS contractStartDate,
          u.contract_end_date AS contractEndDate,
          u.version,
          u.created_at AS createdAt,
          u.updated_at AS updatedAt
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        ${whereClause}
        ORDER BY ${sortColumn} ${order}
        LIMIT ?
        OFFSET ?
      `,
    [...params, Number(limit), Number(offset)],
  );

  return {
    users: rows,
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / limit),
  };
}

async function findUserById(id) {
  const [rows] = await pool.query(
    `
        SELECT
          u.id,
          u.first_name AS firstName,
          u.last_name AS lastName,
          u.email,
          u.password,
          u.phone,
          r.name AS role,
          u.status,
          u.department,
          u.gender,
          u.dob,
          u.employment_type AS employmentType,
          u.contract_start_date AS contractStartDate,
          u.contract_end_date AS contractEndDate,
          u.version,
          u.created_at AS createdAt,
          u.updated_at AS updatedAt
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        WHERE u.id = ?
        LIMIT 1
      `,
    [id],
  );

  return rows[0] || null;
}

async function findProfileById(id) {
  const [rows] = await pool.query(
    `
        SELECT
          u.id,
          u.first_name AS firstName,
          u.last_name AS lastName,
          u.email,
          u.phone,
          r.name AS role,
          u.status,
          u.department,
          u.gender,
          u.dob,
          u.employment_type AS employmentType,
          u.contract_start_date AS contractStartDate,
          u.contract_end_date AS contractEndDate,
          u.version,
          u.created_at AS createdAt,
          u.updated_at AS updatedAt
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        WHERE u.id = ?
        LIMIT 1
      `,
    [id],
  );

  return rows[0] || null;
}

async function findRoleByName(name) {
  const [rows] = await pool.query(
    `
        SELECT id, name
        FROM roles
        WHERE name = ?
        LIMIT 1
      `,
    [name],
  );

  return rows[0] || null;
}

async function findUserByEmail(email) {
  const [rows] = await pool.query(
    `
        SELECT
          u.id,
          u.first_name AS firstName,
          u.last_name AS lastName,
          u.email,
          u.password,
          u.phone,
          r.name AS role,
          u.status,
          u.department,
          u.gender,
          u.dob,
          u.employment_type AS employmentType,
          u.contract_start_date AS contractStartDate,
          u.contract_end_date AS contractEndDate,
          u.version,
          u.created_at AS createdAt,
          u.updated_at AS updatedAt
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        WHERE u.email = ?
        LIMIT 1
      `,
    [email],
  );

  return rows[0] || null;
}

async function createUser(data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      `
          INSERT INTO users (
            first_name,
            last_name,
            email,
            password,
            phone,
            role_id,
            status,
            department,
            gender,
            dob,
            employment_type,
            contract_start_date,
            contract_end_date
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      [
        data.firstName,
        data.lastName,
        data.email,
        data.password,
        data.phone || null,
        data.roleId,
        data.status,
        data.department || null,
        data.gender || null,
        data.dob || null,
        data.employmentType,
        data.contractStartDate || null,
        data.contractEndDate || null,
      ],
    );

    await connection.commit();

    return result.insertId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateUser(id, data, version) {
  const [result] = await pool.query(
    `
        UPDATE users
        SET
          first_name = ?,
          last_name = ?,
          email = ?,
          phone = ?,
          role_id = ?,
          status = ?,
          department = ?,
          gender = ?,
          dob = ?,
          employment_type = ?,
          contract_start_date = ?,
          contract_end_date = ?,
          version = version + 1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
          AND version = ?
      `,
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
      id,
      version,
    ],
  );

  return result;
}

async function deleteUser(id) {
  const [result] = await pool.query(
    `
        DELETE FROM users
        WHERE id = ?
      `,
    [id],
  );

  return result;
}

async function deleteUsersByIds(userIds, connection) {
  const placeholders = userIds.map(() => "?").join(",");

  const [result] = await connection.query(
    `
        DELETE FROM users
        WHERE id IN (${placeholders})
      `,
    userIds,
  );

  return result;
}

/**
 * Dashboard statistics.
 *
 * Keep these calculations in SQL rather than
 * fetching every user into Node.js.
 */
async function getDashboardStats() {
  const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS totalUsers,

        SUM(
          CASE
            WHEN status = 'ACTIVE'
            THEN 1
            ELSE 0
          END
        ) AS activeUsers,

        SUM(
          CASE
            WHEN status = 'INACTIVE'
            THEN 1
            ELSE 0
          END
        ) AS inactiveUsers,

        SUM(
          CASE
            WHEN role_id = (
              SELECT id
              FROM roles
              WHERE name = 'ADMIN'
              LIMIT 1
            )
            THEN 1
            ELSE 0
          END
        ) AS adminUsers

      FROM users
    `);

  const stats = rows[0] || {};

  return {
    totalUsers: Number(stats.totalUsers) || 0,

    activeUsers: Number(stats.activeUsers) || 0,

    inactiveUsers: Number(stats.inactiveUsers) || 0,

    adminUsers: Number(stats.adminUsers) || 0,
  };
}

/**
 * Recently created users.
 */
async function findRecentlyCreatedUsers(limit = 5) {
  const [rows] = await pool.query(
    `
        SELECT
          u.id,
          u.first_name AS firstName,
          u.last_name AS lastName,
          u.email,
          r.name AS role,
          u.status,
          u.created_at AS createdAt
        FROM users u
        INNER JOIN roles r
          ON r.id = u.role_id
        ORDER BY u.created_at DESC
        LIMIT ?
      `,
    [Number(limit)],
  );

  return rows;
}

async function findAvatarByUserId(userId, connection = pool) {
  const [rows] = await connection.query(
    `
        SELECT
          id,
          user_id AS userId,
          original_name AS originalName,
          stored_name AS storedName,
          mime_type AS mimeType,
          size,
          storage_path AS storagePath,
          created_at AS createdAt
        FROM user_files
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 1
      `,
    [userId],
  );

  return rows[0] || null;
}

async function createUserFile(data, connection = pool) {
  const [result] = await connection.query(
    `
        INSERT INTO user_files (
          user_id,
          original_name,
          stored_name,
          mime_type,
          size,
          storage_path
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `,
    [
      data.userId,
      data.originalName,
      data.storedName,
      data.mimeType,
      data.size,
      data.storagePath,
    ],
  );

  return result.insertId;
}

async function deleteUserFile(fileId, connection = pool) {
  const [result] = await connection.query(
    `
        DELETE FROM user_files
        WHERE id = ?
      `,
    [fileId],
  );

  return result;
}
async function findAllPermissions() {
  const [rows] = await pool.query(
    `
      SELECT
        id,
        name,
        description
      FROM permissions
      ORDER BY name ASC
    `,
  );

  return rows;
}

async function findUserSkills(userId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT skill
      FROM user_skills
      WHERE user_id = ?
      ORDER BY skill ASC
    `,
    [userId],
  );

  return rows.map((row) => row.skill);
}

async function findUserPermissions(userId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT p.id, p.name, p.description
      FROM user_permissions up
      INNER JOIN permissions p ON p.id = up.permission_id
      WHERE up.user_id = ?
      ORDER BY p.name ASC
    `,
    [userId],
  );

  return rows;
}

async function replaceUserSkills(userId, skills, connection) {
  await connection.query(`DELETE FROM user_skills WHERE user_id = ?`, [userId]);

  if (!skills || skills.length === 0) {
    return;
  }

  const values = skills.map((skill) => [userId, skill]);

  await connection.query(
    `
      INSERT INTO user_skills (user_id, skill)
      VALUES ?
    `,
    [values],
  );
}

async function replaceUserPermissions(userId, permissionIds, connection) {
  await connection.query(`DELETE FROM user_permissions WHERE user_id = ?`, [
    userId,
  ]);

  if (!permissionIds || permissionIds.length === 0) {
    return;
  }

  const values = permissionIds.map((permissionId) => [userId, permissionId]);

  await connection.query(
    `
      INSERT INTO user_permissions (user_id, permission_id)
      VALUES ?
    `,
    [values],
  );
}

module.exports = {
  findAllUsers,
  findUserById,
  findProfileById,
  findRoleByName,
  findUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  deleteUsersByIds,
  getDashboardStats,
  findRecentlyCreatedUsers,
  findAvatarByUserId,
  createUserFile,
  deleteUserFile,

  findAllPermissions,
  findUserSkills,
  findUserPermissions,
  replaceUserSkills,
  replaceUserPermissions,
};
