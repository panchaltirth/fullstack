const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDirectory = path.join(
  __dirname,
  "../../uploads/users",
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const allowedExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (_req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    callback(
      null,
      `${Date.now()}-${crypto.randomUUID()}${extension}`,
    );
  },
});

function fileFilter(_req, file, callback) {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  if (!allowedMimeTypes.has(file.mimetype)) {
    return callback(
      new Error(
        "Only JPG, JPEG, PNG and WEBP images are allowed",
      ),
    );
  }

  if (!allowedExtensions.has(extension)) {
    return callback(new Error("Invalid image extension"));
  }

  callback(null, true);
}

const multerUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 11,
  },
}).fields([
  { name: "avatar", maxCount: 1 },
  { name: "gallery", maxCount: 10 },
]);

function uploadUserFiles(req, res, next) {
  multerUpload(req, res, (error) => {
    if (!error) return next();

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Each image must be 5 MB or smaller",
      });
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "Too many files uploaded",
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        message: "Unexpected file field",
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message || "Invalid file upload",
    });
  });
}

module.exports = {
  uploadUserFiles,
  uploadDirectory,
};
