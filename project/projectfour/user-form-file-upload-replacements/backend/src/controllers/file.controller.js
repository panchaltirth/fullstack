const fs = require("fs");
const fileService = require("../services/file.service");

function getTargetUserId(req) {
  const requestedId = Number(req.params.userId);

  if (!Number.isInteger(requestedId) || requestedId <= 0) {
    const error = new Error("Invalid user id");
    error.status = 400;
    throw error;
  }

  if (req.user.role === "ADMIN") {
    return requestedId;
  }

  if (Number(req.user.id) !== requestedId) {
    const error = new Error("Forbidden");
    error.status = 403;
    throw error;
  }

  return requestedId;
}

exports.list = async (req, res, next) => {
  try {
    const userId = getTargetUserId(req);
    const files = await fileService.listUserFiles(userId);

    res.json({
      success: true,
      data: files,
    });
  } catch (error) {
    next(error);
  }
};

exports.upload = async (req, res, next) => {
  try {
    const userId = getTargetUserId(req);

    const files = req.files || {};
    const result = await fileService.uploadUserFiles(
      userId,
      files,
    );

    res.status(201).json({
      success: true,
      message: "Files uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.view = async (req, res, next) => {
  try {
    const userId = getTargetUserId(req);
    const file = await fileService.getFileForUser(
      req.params.fileId,
      userId,
    );

    const storagePath = fileService.resolveStoragePath(
      file.storagePath,
    );

    if (!fs.existsSync(storagePath)) {
      const error = new Error("File not found on disk");
      error.status = 404;
      throw error;
    }

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename*=UTF-8''${encodeURIComponent(
        file.originalName,
      )}`,
    );
    res.setHeader("Cache-Control", "private, no-store");

    fs.createReadStream(storagePath).pipe(res);
  } catch (error) {
    next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const userId = getTargetUserId(req);

    const result = await fileService.deleteUserFile(
      req.params.fileId,
      userId,
    );

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Backward-compatible avatar endpoint.
exports.avatar = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id",
      });
    }

    if (
      req.user.role !== "ADMIN" &&
      Number(req.user.id) !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const files = await fileService.listUserFiles(userId);
    const avatar = files.find(
      (file) => file.fileType === "AVATAR",
    );

    if (!avatar) {
      return res.status(404).json({
        success: false,
        message: "Avatar not found",
      });
    }

    const storagePath = fileService.resolveStoragePath(
      avatar.storagePath,
    );

    if (!fs.existsSync(storagePath)) {
      return res.status(404).json({
        success: false,
        message: "Avatar not found on disk",
      });
    }

    res.setHeader("Content-Type", avatar.mimeType);
    res.setHeader("Cache-Control", "private, no-store");
    fs.createReadStream(storagePath).pipe(res);
  } catch (error) {
    next(error);
  }
};
