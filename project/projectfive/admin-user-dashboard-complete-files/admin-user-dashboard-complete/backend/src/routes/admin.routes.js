const r = require("express").Router();
const a = require("../middleware/authenticate");
const z = require("../middleware/authorize");
const v = require("../middleware/validate");
const c = require("../controllers/user.controller");
const fc = require("../controllers/file.controller");
const p = require("../controllers/permission.controller");
const q = require("../validators/user.validator");
const { uploadUserFiles } = require("../middleware/upload");

r.use(a, z("ADMIN"));

r.get("/dashboard", c.dashboard);

r.get(
  "/users",
  v(q.userListQuerySchema, "query"),
  c.list,
);

r.delete(
  "/users/bulk",
  v(q.bulkDeleteUsersSchema),
  c.bulk,
);

r.get(
  "/users/:id",
  v(q.userIdSchema, "params"),
  c.get,
);

r.post(
  "/users",
  v(q.createUserSchema),
  c.create,
);

r.patch(
  "/users/:id",
  v(q.userIdSchema, "params"),
  v(q.updateUserSchema),
  c.update,
);

// Files must be declared before DELETE /users/:id.
r.get(
  "/users/:id/files",
  v(q.userIdSchema, "params"),
  fc.listUserFiles,
);

r.post(
  "/users/:id/files",
  v(q.userIdSchema, "params"),
  uploadUserFiles,
  fc.uploadUserFiles,
);

r.get(
  "/users/:id/files/:fileId/view",
  v(q.userIdSchema, "params"),
  fc.viewUserFile,
);

r.delete(
  "/users/:id/files/:fileId",
  v(q.userIdSchema, "params"),
  fc.deleteUserFile,
);

r.delete(
  "/users/:id",
  v(q.userIdSchema, "params"),
  c.remove,
);

r.get("/permissions", p.getPermissions);

module.exports = r;
