const bcrypt = require("bcryptjs");
const fs = require("fs");
const pool = require("../config/db");
const repo = require("../repositories/user.repository");

async function getUserFormData(id) {
  const user = await repo.findUserById(id);

  if (!user) return null;

  const [skills, permissions] = await Promise.all([
    repo.findUserSkills(id),
    repo.findUserPermissions(id),
  ]);

  delete user.passwordHash;

  return {
    ...user,
    skills,
    permissions,
  };
}

async function createUser(data) {
  const existing = await repo.findUserByEmail(data.email);

  if (existing) {
    const error = new Error("Email already exists");
    error.status = 409;
    throw error;
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const role = await repo.findRoleByName(
      data.role,
      connection,
    );

    if (!role) {
      const error = new Error("Invalid role");
      error.status = 400;
      throw error;
    }

    const passwordHash = await bcrypt.hash(
      data.password,
      12,
    );

    const id = await repo.createUser(
      {
        ...data,
        password: passwordHash,
        roleId: role.id,
      },
      connection,
    );

    await repo.replaceUserSkills(
      id,
      data.skills,
      connection,
    );

    await repo.replaceUserPermissions(
      id,
      data.permissionIds,
      connection,
    );

    await connection.commit();

    return getUserFormData(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateUser(id, data) {
  const existing = await repo.findUserById(id);

  if (!existing) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const role = await repo.findRoleByName(
      data.role,
      connection,
    );

    if (!role) {
      const error = new Error("Invalid role");
      error.status = 400;
      throw error;
    }

    const updated = await repo.updateUser(
      id,
      {
        ...data,
        roleId: role.id,
      },
      connection,
    );

    if (!updated) {
      const error = new Error(
        "User was modified by another request",
      );
      error.status = 409;
      throw error;
    }

    await repo.replaceUserSkills(
      id,
      data.skills,
      connection,
    );

    await repo.replaceUserPermissions(
      id,
      data.permissionIds,
      connection,
    );

    await connection.commit();

    return getUserFormData(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function listUsers(query) {
  const result = await repo.findAllUsers(query);

  return {
    users: result.rows,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: result.total,
      totalPages: Math.ceil(
        result.total / query.limit,
      ),
    },
  };
}

async function removeUser(id) {
  const deleted = await repo.deleteUser(id);

  if (!deleted) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }
}

async function bulkDelete(ids) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const deleted = await repo.deleteUsersByIds(
      ids,
      connection,
    );

    await connection.commit();

    return deleted;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function dashboard() {
  return repo.dashboard();
}

async function profile(id) {
  return getUserFormData(id);
}

async function updateProfile(id, data) {
  const current = await repo.findUserById(id);

  if (!current) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const role = await repo.findRoleByName(
      current.role,
      connection,
    );

    const updated = await repo.updateUser(
      id,
      {
        ...current,
        ...data,
        role: current.role,
        roleId: role.id,
      },
      connection,
    );

    if (!updated) {
      const error = new Error(
        "Profile was modified by another request",
      );
      error.status = 409;
      throw error;
    }

    await connection.commit();

    return getUserFormData(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Kept for the existing /api/profile/avatar endpoint.
// Admin UserForm now uses the combined avatar + gallery endpoint.
async function uploadAvatar(id, file) {
  const oldAvatar = await repo.findAvatar(id);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    await repo.deleteAvatarRows(id, connection);

    await repo.createFile(
      {
        userId: id,
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: file.mimetype,
        size: file.size,
        storagePath: file.path,
        fileType: "AVATAR",
      },
      connection,
    );

    await connection.commit();

    if (oldAvatar) {
      fs.unlink(oldAvatar.storagePath, (error) => {
        if (
          error &&
          error.code !== "ENOENT"
        ) {
          console.error(
            "Failed to delete old avatar:",
            error,
          );
        }
      });
    }

    return {
      message: "Avatar uploaded",
    };
  } catch (error) {
    await connection.rollback();

    fs.unlink(file.path, () => {});

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getUserFormData,
  createUser,
  updateUser,
  listUsers,
  removeUser,
  bulkDelete,
  dashboard,
  profile,
  updateProfile,
  uploadAvatar,
};
