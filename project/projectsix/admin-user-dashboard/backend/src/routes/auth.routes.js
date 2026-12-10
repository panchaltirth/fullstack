const express = require("express");

const authController = require("../controllers/auth.controller");
const validate = require("../middleware/validate");
const { loginSchema } = require("../validators/auth.validator");
const authenticate = require("../middleware/authenticate");
const router = express.Router();

router.post("/login", validate(loginSchema), authController.login);

router.post("/refresh", authController.refresh);

router.post("/logout", authController.logout);

router.post("/logout-all", authenticate, authController.logoutAll);
module.exports = router;
