const fs = require("fs/promises");
const path = require("path");
const pool = require("../config/db");
const repo = require("../repositories/user.repository");

function getUploadedFiles(files) {
  return [
    ...(files?.avatar || []),
    ...(files?.gallery || []),
  ];
}

async function safeUnlink(filePath) {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Failed to delete file:", filePath, error);
    }
  }
}

async function uploadUserFiles(userId, files) {
  const uploadedFiles = getUploadedFiles(files);

  if (!uploadedFiles.length) {
    const error = new Error("At least one image is required");
    error.status = 400;
    throw error;
  }

  const avatar = files?.avatar?.[0] || null;
  const oldAvatar = avatar
    ? await repo.findAvatar(userId)
    : null;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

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

    for (const file of files?.gallery || []) {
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

    await connection.commit();

    if (oldAvatar?.storagePath) {
      await safeUnlink(oldAvatar.storagePath);
    }

    return repo.findUserFiles(userId);
  } catch (error) {
    await connection.rollback();

    await Promise.all(
      uploadedFiles.map((file) => safeUnlink(file.path)),
    );

    throw error;
  } finally {
    connection.release();
  }
}

async function listUserFiles(userId) {
  return repo.findUserFiles(userId);
}

async function getFileForUser(fileId, userId) {
  const file = await repo.findFileById(fileId);

  if (!file) {
    const error = new Error("File not found");
    error.status = 404;
    throw error;
  }

  if (Number(file.userId) !== Number(userId)) {
    const error = new Error("Forbidden");
    error.status = 403;
    throw error;
  }

  return file;
}

async function deleteUserFile(fileId, userId) {
  const file = await getFileForUser(fileId, userId);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const affectedRows = await repo.deleteFileById(
      fileId,
      connection,
    );

    if (!affectedRows) {
      const error = new Error("File not found");
      error.status = 404;
      throw error;
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  await safeUnlink(file.storagePath);

  return { message: "File deleted" };
}

function resolveStoragePath(storagePath) {
  return path.resolve(storagePath);
}

module.exports = {
  uploadUserFiles,
  listUserFiles,
  getFileForUser,
  deleteUserFile,
  resolveStoragePath,
};
