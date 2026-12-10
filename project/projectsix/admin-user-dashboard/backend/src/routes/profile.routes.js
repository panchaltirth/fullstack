const express = require("express");

const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");
const userController = require("../controllers/user.controller");
const { uploadAvatar } = require("../middleware/upload");

const {
  updateProfileSchema
} = require("../validators/profile.validator");

const router = express.Router();

router.use(authenticate);

router.get(
  "/",
  userController.getProfile
);

router.patch(
  "/",
  validate(updateProfileSchema),
  userController.updateProfile
);

router.post(
  "/avatar",
  uploadAvatar.single("avatar"),
  userController.uploadAvatar
);

module.exports = router;