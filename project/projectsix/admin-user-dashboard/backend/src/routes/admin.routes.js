const express = require("express");

const userController = require("../controllers/user.controller");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");
const upload = require("../middleware/upload");

const router = express.Router();

/**
 * Every route in this router requires authentication.
 */
router.use(authenticate);

/**
 * Every route in this router requires ADMIN role.
 */
router.use(authorize("ADMIN"));

/**
 * Dashboard
 *
 * GET /api/admin/dashboard
 */
router.get("/dashboard", userController.getDashboard);

/**
 * Users
 */
router.get("/users", userController.getUsers);

router.post("/users", userController.createUser);

/**
 * IMPORTANT:
 * Avatar route must come before /users/:id
 * so the route remains explicit.
 */
router.post(
  "/users/:id/avatar",
  upload.single("avatar"),
  userController.uploadUserAvatar,
);

router.get("/users/:id", userController.getUserById);

router.patch("/users/:id", userController.updateUser);

router.delete("/users/:id", userController.deleteUser);

router.delete("/users/bulk", userController.bulkDeleteUsers);

module.exports = router;
