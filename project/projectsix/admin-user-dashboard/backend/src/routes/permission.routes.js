const express = require("express");

const router = express.Router();

const permissionController = require("../controllers/permission.controller");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  permissionController.getPermissions,
);

module.exports = router;
