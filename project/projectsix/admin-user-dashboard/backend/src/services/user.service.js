const bcrypt = require("bcryptjs");
const fs = require("fs/promises");
const path = require("path");

const pool = require("../config/db");
const userRepository = require("../repositories/user.repository");
const { userListQuerySchema } = require("../validators/user.validator");
function createError(message, statusCode, code) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.code = code;

  return error;
}

/**
 * GET /api/admin/users
 */
const { userListQuerySchema } = require("../validators/user.validator");

async function getUsers(query) {
  const { error, value } = userListQuerySchema.validate(query, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const validationError = new Error("Validation failed");

    validationError.statusCode = 400;
    validationError.code = "VALIDATION_ERROR";

    validationError.errors = error.details.map((detail) => ({
      field: detail.path.join("."),
      message: detail.message,
    }));

    throw validationError;
  }

  return userRepository.findAllUsers(value);
}

/**
 * GET /api/admin/users/:id
 */
async function getUserById(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return user;
}

/**
 * CREATE USER
 */
async function createUser(data) {
  const existingUser = await userRepository.findUserByEmail(data.email);

  if (existingUser) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    error.code = "EMAIL_ALREADY_EXISTS";
    throw error;
  }

  const role = await userRepository.findRoleByName(data.role);

  if (!role) {
    const error = new Error("Invalid role");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const userId = await userRepository.createUser(
      {
        ...data,
        password: hashedPassword,
        roleId: role.id,
      },
      connection,
    );

    await userRepository.replaceUserSkills(
      userId,
      data.skills || [],
      connection,
    );

    await userRepository.replaceUserPermissions(
      userId,
      data.permissionIds || [],
      connection,
    );

    await connection.commit();

    return getUserFormData(userId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

/**
 * UPDATE USER
 *
 * Uses optimistic locking through version.
 */
async function updateUser(id, data) {
  const existingUser =
    await userRepository.findUserById(id);

  if (!existingUser) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const duplicate =
    await userRepository.findUserByEmail(data.email);

  if (duplicate && Number(duplicate.id) !== Number(id)) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    error.code = "EMAIL_ALREADY_EXISTS";
    throw error;
  }

  const role =
    await userRepository.findRoleByName(data.role);

  if (!role) {
    const error = new Error("Invalid role");
    error.statusCode = 400;
    throw error;
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const updated =
      await userRepository.updateUser(
        id,
        {
          ...data,
          roleId: role.id,
        },
        connection
      );

    if (!updated) {
      const error = new Error(
        "User was modified by another request"
      );

      error.statusCode = 409;
      error.code = "OPTIMISTIC_LOCK_CONFLICT";

      throw error;
    }

    await userRepository.replaceUserSkills(
      id,
      data.skills || [],
      connection
    );

    await userRepository.replaceUserPermissions(
      id,
      data.permissionIds || [],
      connection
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

/**
 * UPDATE OWN PROFILE
 *
 * USER cannot modify:
 * - role
 * - status
 *
 * Those fields are deliberately not accepted here.
 */
async function updateOwnProfile(userId, data) {
  const existingUser = await userRepository.findUserById(userId);

  if (!existingUser) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  const {
    firstName,
    lastName,
    email,
    phone,
    department,
    gender,
    dob,
    employmentType,
    contractStartDate,
    contractEndDate,
    version,
  } = data;

  /**
   * Email uniqueness.
   */
  const emailUser = await userRepository.findUserByEmail(email);

  if (emailUser && Number(emailUser.id) !== Number(userId)) {
    throw createError(
      "A user with this email already exists",
      409,
      "EMAIL_ALREADY_EXISTS",
    );
  }

  /**
   * IMPORTANT:
   *
   * Keep existing role and status.
   *
   * The profile endpoint must not allow a normal
   * USER to promote themselves to ADMIN.
   */
  const roleRecord = await userRepository.findRoleByName(existingUser.role);

  if (!roleRecord) {
    throw createError("User role is invalid", 500, "INVALID_EXISTING_ROLE");
  }

  const result = await userRepository.updateUser(
    userId,
    {
      firstName,
      lastName,
      email,
      phone,
      roleId: roleRecord.id,
      status: existingUser.status,
      department,
      gender,
      dob,
      employmentType,
      contractStartDate,
      contractEndDate,
    },
    version,
  );

  if (result.affectedRows === 0) {
    throw createError(
      "Profile was modified by another request. Please reload and try again.",
      409,
      "OPTIMISTIC_LOCK_CONFLICT",
    );
  }

  return getUserById(userId);
}

/**
 * DELETE ONE USER
 */
async function deleteUser(userId) {
  const existingUser = await userRepository.findUserById(userId);

  if (!existingUser) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  const result = await userRepository.deleteUser(userId);

  if (result.affectedRows === 0) {
    throw createError("User could not be deleted", 500, "USER_DELETE_FAILED");
  }

  return {
    id: userId,
  };
}

/**
 * BULK DELETE USERS
 *
 * Uses a transaction because multiple
 * records must be handled atomically.
 */
async function bulkDeleteUsers(userIds) {
  if (!Array.isArray(userIds) || !userIds.length) {
    throw createError("At least one user is required", 400, "INVALID_USER_IDS");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    /**
     * Make sure all requested users exist.
     */
    const placeholders = userIds.map(() => "?").join(", ");

    const [users] = await connection.query(
      `
          SELECT id
          FROM users
          WHERE id IN (${placeholders})
        `,
      userIds,
    );

    const existingIds = users.map((user) => Number(user.id));

    const missingIds = userIds.filter(
      (id) => !existingIds.includes(Number(id)),
    );

    if (missingIds.length > 0) {
      throw createError(
        `Some users were not found: ${missingIds.join(", ")}`,
        404,
        "USERS_NOT_FOUND",
      );
    }

    /**
     * Delete user files metadata first.
     *
     * This avoids foreign-key problems when
     * user_files.user_id references users.id.
     */
    await connection.query(
      `
        DELETE FROM user_files
        WHERE user_id IN (${placeholders})
      `,
      userIds,
    );

    /**
     * Delete user permissions if they exist.
     */
    await connection.query(
      `
        DELETE FROM user_permissions
        WHERE user_id IN (${placeholders})
      `,
      userIds,
    );

    /**
     * Delete refresh tokens through sessions.
     */
    await connection.query(
      `
        DELETE rt
        FROM refresh_tokens rt
        INNER JOIN sessions s
          ON s.id = rt.session_id
        WHERE s.user_id IN (${placeholders})
      `,
      userIds,
    );

    /**
     * Delete sessions.
     */
    await connection.query(
      `
        DELETE FROM sessions
        WHERE user_id IN (${placeholders})
      `,
      userIds,
    );

    /**
     * Finally delete users.
     */
    const [deleteResult] = await connection.query(
      `
          DELETE FROM users
          WHERE id IN (${placeholders})
        `,
      userIds,
    );

    await connection.commit();

    return {
      deletedCount: deleteResult.affectedRows,
      deletedUserIds: existingIds,
    };
  } catch (error) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
}

/**
 * DASHBOARD STATISTICS
 */
async function getDashboardStats() {
  return userRepository.getDashboardStats();
}

/**
 * Complete dashboard data.
 */
async function getDashboardData() {
  const [stats, recentlyCreatedUsers] = await Promise.all([
    userRepository.getDashboardStats(),
    userRepository.findRecentlyCreatedUsers(5),
  ]);

  return {
    stats,
    recentlyCreatedUsers,
  };
}

/**
 * GET OWN PROFILE
 */
async function getProfile(userId) {
  return getUserById(userId);
}

/**
 * UPLOAD USER AVATAR
 *
 * Admin endpoint:
 * POST /api/admin/users/:id/avatar
 *
 * Profile endpoint:
 * POST /api/profile/avatar
 */
async function uploadAvatar(userId, file) {
  if (!file) {
    throw createError("Avatar file is required", 400, "AVATAR_REQUIRED");
  }

  const user = await userRepository.findUserById(userId);

  if (!user) {
    /**
     * Remove uploaded file because the user
     * does not exist.
     */
    await safeDeleteFile(file.path);

    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  /**
   * Validate actual file signature.
   *
   * file-type@16 is intentionally used here
   * because client-provided MIME type is not trusted.
   */
  let detectedType = null;

  try {
    const fileType = require("file-type");

    if (typeof fileType.fromFile === "function") {
      detectedType = await fileType.fromFile(file.path);
    }
  } catch (error) {
    await safeDeleteFile(file.path);

    throw createError(
      "Unable to validate uploaded image",
      400,
      "INVALID_IMAGE",
    );
  }

  const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

  if (!detectedType || !allowedMimeTypes.has(detectedType.mime)) {
    await safeDeleteFile(file.path);

    throw createError("Invalid image file", 400, "INVALID_IMAGE");
  }

  /**
   * Ensure Multer MIME and actual signature agree.
   */
  if (file.mimetype !== detectedType.mime) {
    await safeDeleteFile(file.path);

    throw createError(
      "Image content does not match the declared file type",
      400,
      "INVALID_IMAGE",
    );
  }

  const previousAvatar = await userRepository.findAvatarByUserId(userId);

  const connection = await pool.getConnection();

  let newFileId;

  try {
    await connection.beginTransaction();

    /**
     * Insert new metadata first.
     *
     * This is safer than deleting the old metadata
     * before the new database record exists.
     */
    newFileId = await userRepository.createUserFile(
      {
        userId,
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: detectedType.mime,
        size: file.size,
        storagePath: file.path,
      },
      connection,
    );

    /**
     * Remove previous metadata.
     */
    if (previousAvatar) {
      await userRepository.deleteUserFile(previousAvatar.id, connection);
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();

    /**
     * New physical file has no valid DB metadata.
     * Remove it.
     */
    await safeDeleteFile(file.path);

    throw error;
  } finally {
    connection.release();
  }

  /**
   * Delete previous physical file only after
   * the database transaction has succeeded.
   */
  if (previousAvatar && previousAvatar.storagePath) {
    await safeDeleteFile(previousAvatar.storagePath);
  }

  return {
    id: newFileId,
    userId,
    originalName: file.originalname,
    storedName: file.filename,
    mimeType: detectedType.mime,
    size: file.size,
    storagePath: file.path,
  };
}

/**
 * Safely remove a file.
 *
 * ENOENT is ignored because the file may already
 * have been removed.
 */
async function safeDeleteFile(filePath) {
  if (!filePath) {
    return;
  }

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to delete file:", filePath, error);
    }
  }
}

async function getUserFormData(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const skills = await userRepository.findUserSkills(userId);

  const permissions = await userRepository.findUserPermissions(userId);

  return {
    ...user,
    skills,
    permissionIds: permissions.map((permission) => permission.id),
    permissions,
  };
}

module.exports = {
  getUsers,
  getUserById,
  getUserFormData,
  createUser,
  updateUser,
  updateOwnProfile,
  deleteUser,
  bulkDeleteUsers,
  getDashboardStats,
  getDashboardData,
  getProfile,
  uploadAvatar,
};