const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDirectory = path.join(__dirname, "../uploads/users");

fs.mkdirSync(uploadDirectory, {
  recursive: true,
});

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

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

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();

  if (!allowedMimeTypes.has(file.mimetype)) {
    return cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"));
  }

  if (!allowedExtensions.has(extension)) {
    return cb(new Error("Invalid image extension"));
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 5 * 1024 * 1024,

    files: 11,
  },
});

const uploadAvatar = upload.single("avatar");

const uploadUserFiles = upload.fields([
  {
    name: "avatar",
    maxCount: 1,
  },

  {
    name: "gallery",
    maxCount: 10,
  },
]);

module.exports = upload;

module.exports.uploadAvatar = uploadAvatar;

module.exports.uploadUserFiles = uploadUserFiles;
