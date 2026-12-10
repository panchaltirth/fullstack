const router = require("express").Router();
const authenticate = require("../middleware/authenticate");
const { uploadUserFiles } = require("../middleware/upload");
const controller = require("../controllers/file.controller");

router.use(authenticate);

router.get(
  "/user/:userId",
  controller.list,
);

router.post(
  "/user/:userId",
  uploadUserFiles,
  controller.upload,
);

router.get(
  "/user/:userId/:fileId/view",
  controller.view,
);

router.delete(
  "/user/:userId/:fileId",
  controller.delete,
);

// Backward-compatible endpoint.
router.get(
  "/users/:userId/avatar",
  controller.avatar,
);

module.exports = router;
