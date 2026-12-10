const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const FileType = require("file-type");

const uploadDirectory = path.join(process.cwd(), "uploads", "avatars");

fs.mkdirSync(uploadDirectory, {
  recursive: true,
});

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${extension}`;

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error("Only JPG, JPEG, PNG and WebP images are allowed"));
  }

  if (!allowedExtensions.includes(extension)) {
    return cb(new Error("Invalid image extension"));
  }

  cb(null, true);
};

const uploadAvatar = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
});

async function validateImageSignature(filePath) {
  const detectedType = await FileType.fromFile(filePath);

  if (!detectedType) {
    return false;
  }

  return allowedMimeTypes.includes(detectedType.mime);
}

module.exports = {
  uploadAvatar,
  uploadDirectory,
  validateImageSignature,
};
