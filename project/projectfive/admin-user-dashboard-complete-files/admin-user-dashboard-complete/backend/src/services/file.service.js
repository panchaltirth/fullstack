const fs = require("fs");
const path = require("path");
const FileType = require("file-type");
const pool = require("../config/db");
const repo = require("../repositories/user.repository");

function removePhysicalFile(filePath) {
  if (!filePath) return;

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Failed to delete file:", error);
    }
  });
}

async function withTransaction(work) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error("Transaction rollback failed:", rollbackError);
    }

    throw error;
  } finally {
    connection.release();
  }
}

function normalizeFile(row) {
  return {
    id: row.id,
    userId: row.userId,
    originalName: row.originalName,
    mimeType: row.mimeType,
    size: row.size,
    fileType: row.fileType,
    createdAt: row.createdAt,
  };
}

async function listUserFiles(userId) {
  const user = await repo.findUserById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  const files = await repo.findUserFiles(userId);
  return files.map(normalizeFile);
}

async function validateUploadedFiles(files) {
  const allFiles = [
    ...(files?.avatar || []),
    ...(files?.gallery || []),
  ];

  for (const file of allFiles) {
    const detected = await FileType.fromFile(file.path);

    if (!detected) {
      const error = new Error(
        `Could not verify image contents for ${file.originalname}`,
      );
      error.status = 400;
      throw error;
    }

    const allowed = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);

    if (!allowed.has(detected.mime)) {
      const error = new Error(
        `Invalid image contents for ${file.originalname}`,
      );
      error.status = 400;
      throw error;
    }
  }
}

async function uploadUserFiles(userId, files) {
  const user = await repo.findUserById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  const avatar = files?.avatar?.[0] || null;
  const gallery = files?.gallery || [];
  const uploadedFiles = [
    ...(avatar ? [avatar] : []),
    ...gallery,
  ];

  if (!uploadedFiles.length) {
    const error = new Error("No files selected");
    error.status = 400;
    throw error;
  }

  const oldAvatar = avatar
    ? await repo.findAvatar(userId)
    : null;

  try {
    await validateUploadedFiles(files);
    await withTransaction(async (connection) => {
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
      }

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
      }
    });

    if (oldAvatar) {
      removePhysicalFile(oldAvatar.storagePath);
    }

    return {
      avatar: avatar
        ? {
            originalName: avatar.originalname,
            size: avatar.size,
          }
        : null,
      galleryCount: gallery.length,
    };
  } catch (error) {
    // DB failed. Delete every new physical file because no DB rows should remain.
    for (const file of uploadedFiles) {
      removePhysicalFile(file.path);
    }

    throw error;
  }
}

async function getFileForUser(userId, fileId) {
  const file = await repo.findFileById(fileId);

  if (!file || Number(file.userId) !== Number(userId)) {
    const error = new Error("File not found");
    error.status = 404;
    throw error;
  }

  const safePath = path.resolve(file.storagePath);

  if (!fs.existsSync(safePath)) {
    const error = new Error("Stored file not found");
    error.status = 404;
    throw error;
  }

  return {
    ...file,
    absolutePath: safePath,
  };
}

async function deleteUserFile(userId, fileId) {
  const file = await repo.findFileById(fileId);

  if (!file || Number(file.userId) !== Number(userId)) {
    const error = new Error("File not found");
    error.status = 404;
    throw error;
  }

  await withTransaction(async (connection) => {
    const deleted = await repo.deleteFileById(fileId, connection);

    if (!deleted) {
      const error = new Error("File not found");
      error.status = 404;
      throw error;
    }
  });

  removePhysicalFile(file.storagePath);

  return {
    id: file.id,
    originalName: file.originalName,
  };
}

module.exports = {
  listUserFiles,
  uploadUserFiles,
  getFileForUser,
  deleteUserFile,
};
