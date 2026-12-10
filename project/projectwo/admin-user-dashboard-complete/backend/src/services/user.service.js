const bcrypt = require("bcryptjs");

const withTransaction = require("../utils/transaction");
const fs = require("fs");
const path = require("path");

const repo = require("../repositories/user.repository");
const UPLOAD_ROOT = path.resolve(__dirname, "../uploads/users");

function getStoredPath(file) {
  return `uploads/users/${file.filename}`;
}

function getPhysicalPath(storedPath) {
  if (typeof storedPath !== "string" || !storedPath) {
    return null;
  }

  const normalized = storedPath.replace(/\\/g, "/");

  if (!normalized.startsWith("uploads/users/")) {
    return null;
  }

  const filename = normalized.replace("uploads/users/", "");

  if (filename.includes("/") || filename.includes("..")) {
    return null;
  }

  return path.join(UPLOAD_ROOT, filename);
}

function deletePhysicalFile(storedPath) {
  const physicalPath = getPhysicalPath(storedPath);

  if (!physicalPath) {
    return;
  }

  fs.unlink(physicalPath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Failed to delete file:", error);
    }
  });
}
/*
|--------------------------------------------------------------------------
| JSON helper
|--------------------------------------------------------------------------
*/

function parseJsonArray(value) {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

/*
|--------------------------------------------------------------------------
| Normalize user
|--------------------------------------------------------------------------
|
| MySQL JSON values can arrive as either:
|
| - JSON string
| - JavaScript array
|
| Frontend should always receive arrays.
|
|--------------------------------------------------------------------------
*/

function normalizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    ...user,

    phoneNumbers: parseJsonArray(user.phoneNumbers),

    addresses: parseJsonArray(user.addresses),

    experience: parseJsonArray(user.experience),

    hobbies: parseJsonArray(user.hobbies),
  };
}

/*
|--------------------------------------------------------------------------
| Get complete user form data
|--------------------------------------------------------------------------
*/

async function getUserFormData(id) {
  const user = await repo.findUserById(id);

  if (!user) {
    return null;
  }

  const [skills, permissions] = await Promise.all([
    repo.findUserSkills(id),
    repo.findUserPermissions(id),
  ]);

  delete user.passwordHash;

  return {
    ...normalizeUser(user),

    skills,

    permissions,
  };
}

/*
|--------------------------------------------------------------------------
| Create user
|--------------------------------------------------------------------------
*/

async function createUser(data, files = {}) {
  const existing = await repo.findUserByEmail(data.email);

  if (existing) {
    const error = new Error("Email already exists");

    error.status = 409;

    throw error;
  }

  const avatar = files?.avatar?.[0] || null;

  const gallery = files?.gallery || [];

  const uploadedPaths = [];

  try {
    const userId = await withTransaction(async (connection) => {
      const role = await repo.findRoleByName(data.role, connection);

      if (!role) {
        const error = new Error("Role not found");

        error.status = 400;

        throw error;
      }

      const passwordHash = await bcrypt.hash(data.password, 12);

      const avatarPath = avatar ? getStoredPath(avatar) : null;

      const galleryPaths = gallery.map((file) => {
        const storedPath = getStoredPath(file);

        uploadedPaths.push(storedPath);

        return storedPath;
      });

      if (avatar) {
        uploadedPaths.push(avatarPath);
      }

      const id = await repo.createUser(
        {
          ...data,

          password: passwordHash,

          roleId: role.id,

          avatar: avatarPath,

          gallery: galleryPaths,
        },
        connection,
      );

      await repo.replaceUserSkills(id, data.skills || [], connection);

      await repo.replaceUserPermissions(
        id,
        data.permissionIds || [],
        connection,
      );

      return id;
    });

    return getUserFormData(userId);
  } catch (error) {
    for (const storedPath of uploadedPaths) {
      deletePhysicalFile(storedPath);
    }

    throw error;
  }
}

/*
|--------------------------------------------------------------------------
| Update user
|--------------------------------------------------------------------------
*/

async function updateUser(id, data, files = {}) {
  const existing = await repo.findUserById(id);

  if (!existing) {
    const error = new Error("User not found");

    error.status = 404;

    throw error;
  }

  const avatar = files?.avatar?.[0] || null;

  const gallery = files?.gallery || [];

  const uploadedPaths = [];

  const oldAvatar = existing.avatar;

  const oldGallery = Array.isArray(existing.gallery) ? existing.gallery : [];

  try {
    await withTransaction(async (connection) => {
      const role = await repo.findRoleByName(data.role, connection);

      if (!role) {
        const error = new Error("Role not found");

        error.status = 400;

        throw error;
      }

      /*
        |--------------------------------------------------------------------------
        | Avatar
        |--------------------------------------------------------------------------
        */

      let avatarPath = existing.avatar;

      if (avatar) {
        avatarPath = getStoredPath(avatar);

        uploadedPaths.push(avatarPath);
      }

      /*
        |--------------------------------------------------------------------------
        | Gallery
        |--------------------------------------------------------------------------
        |
        | Existing gallery remains.
        | Newly uploaded images are appended.
        |--------------------------------------------------------------------------
        */

      const galleryPaths = [...oldGallery];

      for (const file of gallery) {
        const storedPath = getStoredPath(file);

        galleryPaths.push(storedPath);

        uploadedPaths.push(storedPath);
      }

      const affectedRows = await repo.updateUser(
        id,
        {
          ...data,

          roleId: role.id,

          avatar: avatar ? avatarPath : undefined,

          gallery: galleryPaths,
        },
        connection,
      );

      if (!affectedRows) {
        const error = new Error("User was modified by another request");

        error.status = 409;

        throw error;
      }

      await repo.replaceUserSkills(id, data.skills || [], connection);

      await repo.replaceUserPermissions(
        id,
        data.permissionIds || [],
        connection,
      );
    });

    /*
    |--------------------------------------------------------------------------
    | Delete replaced old avatar AFTER DB success
    |--------------------------------------------------------------------------
    */

    if (avatar && oldAvatar && oldAvatar !== getStoredPath(avatar)) {
      deletePhysicalFile(oldAvatar);
    }

    return getUserFormData(id);
  } catch (error) {
    for (const storedPath of uploadedPaths) {
      deletePhysicalFile(storedPath);
    }

    throw error;
  }
}
async function viewUserFile(userId, type, index) {
  const user = await repo.findUserById(userId);

  if (!user) {
    const error = new Error("User not found");

    error.status = 404;

    throw error;
  }

  let storedPath;

  if (type === "avatar") {
    storedPath = user.avatar;
  }

  if (type === "gallery") {
    const gallery = Array.isArray(user.gallery) ? user.gallery : [];

    storedPath = gallery[index];
  }

  if (!storedPath) {
    const error = new Error("File not found");

    error.status = 404;

    throw error;
  }

  const physicalPath = getPhysicalPath(storedPath);

  if (!physicalPath) {
    const error = new Error("Invalid file path");

    error.status = 400;

    throw error;
  }

  if (!fs.existsSync(physicalPath)) {
    const error = new Error("Physical file not found");

    error.status = 404;

    throw error;
  }

  return physicalPath;
}

async function deleteUserFile(userId, type, index) {
  const user = await repo.findUserById(userId);

  if (!user) {
    const error = new Error("User not found");

    error.status = 404;

    throw error;
  }

  if (type === "avatar") {
    const oldAvatar = user.avatar;

    if (!oldAvatar) {
      return;
    }

    await withTransaction(async (connection) => {
      const affectedRows = await repo.clearAvatar(
        userId,
        user.version,
        connection,
      );

      if (!affectedRows) {
        const error = new Error("User was modified by another request");

        error.status = 409;

        throw error;
      }
    });

    deletePhysicalFile(oldAvatar);

    return;
  }

  if (type === "gallery") {
    const gallery = Array.isArray(user.gallery) ? [...user.gallery] : [];

    if (index < 0 || index >= gallery.length) {
      const error = new Error("Gallery file not found");

      error.status = 404;

      throw error;
    }

    const removedPath = gallery[index];

    gallery.splice(index, 1);

    await withTransaction(async (connection) => {
      const affectedRows = await repo.updateGallery(
        userId,
        gallery,
        user.version,
        connection,
      );

      if (!affectedRows) {
        const error = new Error("User was modified by another request");

        error.status = 409;

        throw error;
      }
    });

    deletePhysicalFile(removedPath);
  }
}
/*
|--------------------------------------------------------------------------
| List users
|--------------------------------------------------------------------------
*/

async function listUsers(query) {
  const result = await repo.findAllUsers(query);

  return {
    users: result.rows,

    pagination: {
      page: query.page,

      limit: query.limit,

      total: result.total,

      totalPages: Math.ceil(result.total / query.limit),
    },
  };
}

/*
|--------------------------------------------------------------------------
| Delete user
|--------------------------------------------------------------------------
*/

async function removeUser(id) {
  const deleted = await repo.deleteUser(id);

  if (!deleted) {
    const error = new Error("User not found");

    error.status = 404;

    throw error;
  }
}

/*
|--------------------------------------------------------------------------
| Bulk delete
|--------------------------------------------------------------------------
*/

async function bulkDelete(ids) {
  return withTransaction(async (connection) => {
    return repo.deleteUsersByIds(ids, connection);
  });
}

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

async function dashboard() {
  return repo.dashboard();
}

/*
|--------------------------------------------------------------------------
| User profile
|--------------------------------------------------------------------------
*/

async function profile(id) {
  return getUserFormData(id);
}

/*
|--------------------------------------------------------------------------
| Update own profile
|--------------------------------------------------------------------------
*/
async function userDashboard(id) {
  const user = await getUserFormData(id);

  if (!user) {
    return null;
  }

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  };
}
async function updateProfile(id, data) {
  const current = await repo.findUserById(id);

  if (!current) {
    const error = new Error("User not found");

    error.status = 404;

    throw error;
  }

  await withTransaction(async (connection) => {
    /*
      |--------------------------------------------------------------------------
      | Preserve existing role
      |--------------------------------------------------------------------------
      */

    const role = await repo.findRoleByName(current.role, connection);

    if (!role) {
      const error = new Error("Role not found");

      error.status = 400;

      throw error;
    }

    /*
      |--------------------------------------------------------------------------
      | Preserve JSON fields that profile
      | update did not send.
      |--------------------------------------------------------------------------
      */

    const phoneNumbers =
      data.phoneNumbers ?? parseJsonArray(current.phoneNumbers);

    const addresses = data.addresses ?? parseJsonArray(current.addresses);

    const experience = data.experience ?? parseJsonArray(current.experience);

    const hobbies = data.hobbies ?? parseJsonArray(current.hobbies);

    /*
      |--------------------------------------------------------------------------
      | Update profile
      |--------------------------------------------------------------------------
      */

    const affectedRows = await repo.updateUser(
      id,

      {
        ...current,

        ...data,

        role: current.role,

        roleId: role.id,

        /*
            |--------------------------------------------------------------------------
            | Preserve dynamic JSON fields
            |--------------------------------------------------------------------------
            */

        phoneNumbers,

        addresses,

        experience,

        hobbies,

        /*
            |--------------------------------------------------------------------------
            | Preserve skills / permissions
            |--------------------------------------------------------------------------
            |
            | Profile endpoint does not necessarily send
            | these fields.
            |
            |--------------------------------------------------------------------------
            */

        skills: data.skills ?? [],

        permissionIds: data.permissionIds ?? [],
      },

      connection,
    );

    /*
      |--------------------------------------------------------------------------
      | Optimistic locking
      |--------------------------------------------------------------------------
      */

    if (!affectedRows) {
      const error = new Error("Profile was modified by another request");

      error.status = 409;

      throw error;
    }

    /*
      |--------------------------------------------------------------------------
      | Only replace skills if provided
      |--------------------------------------------------------------------------
      */

    if (data.skills !== undefined) {
      await repo.replaceUserSkills(id, data.skills, connection);
    }

    /*
      |--------------------------------------------------------------------------
      | Only replace permissions if provided
      |--------------------------------------------------------------------------
      */

    if (data.permissionIds !== undefined) {
      await repo.replaceUserPermissions(id, data.permissionIds, connection);
    }
  });

  return getUserFormData(id);
}

/*
|--------------------------------------------------------------------------
| Avatar upload
|--------------------------------------------------------------------------
*/

async function uploadAvatar(id, file) {
  /*
  |--------------------------------------------------------------------------
  | Get old avatar
  |--------------------------------------------------------------------------
  */

  const old = await repo.findAvatar(id);

  try {
    /*
    |--------------------------------------------------------------------------
    | Save DB changes
    |--------------------------------------------------------------------------
    */

    await withTransaction(async (connection) => {
      /*
        |--------------------------------------------------------------------------
        | Remove previous avatar row
        |--------------------------------------------------------------------------
        */

      await repo.deleteAvatarRows(id, connection);

      /*
        |--------------------------------------------------------------------------
        | Create new file row
        |--------------------------------------------------------------------------
        */

      await repo.createFile(
        {
          userId: id,

          originalName: file.originalname,

          storedName: file.filename,

          mimeType: file.mimetype,

          size: file.size,

          storagePath: file.path,
        },

        connection,
      );
    });

    /*
    |--------------------------------------------------------------------------
    | Remove old physical file
    |--------------------------------------------------------------------------
    */

    if (old) {
      require("fs").unlink(old.storage_path, () => {});
    }

    return {
      message: "Avatar uploaded",
    };
  } catch (error) {
    /*
    |--------------------------------------------------------------------------
    | If DB operation failed,
    | remove newly uploaded file
    |--------------------------------------------------------------------------
    */

    require("fs").unlink(file.path, () => {});

    throw error;
  }
}

/*
|--------------------------------------------------------------------------
| EXPORT
|--------------------------------------------------------------------------
*/
async function uploadUserFiles(userId, files) {
  const avatar = files?.avatar?.[0] || null;

  const gallery = files?.gallery || [];

  if (!avatar && gallery.length === 0) {
    const error = new Error("No files selected");

    error.status = 400;

    throw error;
  }

  const oldAvatar = avatar ? await repo.findAvatar(userId) : null;

  const uploadedPaths = [];

  try {
    await withTransaction(async (connection) => {
      /*
        ==========================================
        AVATAR
        ==========================================
        */

      if (avatar) {
        await repo.deleteAvatarRows(userId, connection);

        await repo.createFile(
          {
            userId,

            originalName: avatar.originalname,

            storedName: avatar.filename,

            mimeType: avatar.mimetype,

            size: avatar.size,

            storagePath: avatar.path,

            fileType: "AVATAR",
          },
          connection,
        );

        uploadedPaths.push(avatar.path);
      }

      /*
        ==========================================
        GALLERY
        ==========================================
        */

      for (const file of gallery) {
        await repo.createFile(
          {
            userId,

            originalName: file.originalname,

            storedName: file.filename,

            mimeType: file.mimetype,

            size: file.size,

            storagePath: file.path,

            fileType: "GALLERY",
          },
          connection,
        );

        uploadedPaths.push(file.path);
      }
    });

    /*
    ==========================================
    DELETE OLD AVATAR FILE
    ==========================================
    */

    if (oldAvatar) {
      fs.unlink(oldAvatar.storagePath, (error) => {
        if (error && error.code !== "ENOENT") {
          console.error("Failed to delete old avatar:", error);
        }
      });
    }

    return {
      avatarUploaded: Boolean(avatar),
      galleryUploaded: gallery.length,
    };
  } catch (error) {
    /*
    ==========================================
    DB FAILED
    DELETE FILES THAT WERE JUST UPLOADED
    ==========================================
    */

    for (const filePath of uploadedPaths) {
      fs.unlink(filePath, () => {});
    }

    throw error;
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
  userDashboard,
  viewUserFile,
  deleteUserFile,

  uploadAvatar,
  uploadUserFiles,
};
