const fs = require("fs");
const path = require("path");
const repo = require("../repositories/user.repository");
const fileService = require("../services/file.service");

exports.avatar = async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);

    if (
      req.user.role !== "ADMIN" &&
      req.user.id !== userId
    ) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const file = await repo.findAvatar(userId);

    if (
      !file ||
      !fs.existsSync(path.resolve(file.storagePath))
    ) {
      return res.status(404).json({
        success: false,
        message: "Avatar not found",
      });
    }

    res.type(file.mimeType);
    res.setHeader("Cache-Control", "private, no-store");
    res.sendFile(path.resolve(file.storagePath));
  } catch (error) {
    next(error);
  }
};

exports.listUserFiles = async (req, res, next) => {
  try {
    const files = await fileService.listUserFiles(
      Number(req.params.id),
    );

    res.json({
      success: true,
      data: files,
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadUserFiles = async (req, res, next) => {
  try {
    const result = await fileService.uploadUserFiles(
      Number(req.params.id),
      req.files,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.viewUserFile = async (req, res, next) => {
  try {
    const file = await fileService.getFileForUser(
      Number(req.params.id),
      Number(req.params.fileId),
    );

    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader(
      "Content-Disposition",
      `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
    );

    res.sendFile(file.absolutePath);
  } catch (error) {
    next(error);
  }
};

exports.deleteUserFile = async (req, res, next) => {
  try {
    const result = await fileService.deleteUserFile(
      Number(req.params.id),
      Number(req.params.fileId),
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
