const r = require("express").Router();
const a = require("../middleware/authenticate");
const z = require("../middleware/authorize");
const v = require("../middleware/validate");
const c = require("../controllers/user.controller");
const p = require("../controllers/permission.controller");
const q = require("../validators/user.validator");
const upload = require("../middleware/upload");

/*
 * FormData sends arrays/objects as strings.
 * Multer must run first, then we restore the JSON fields before Joi validation.
 */
function parseMultipartJsonFields(req, res, next) {
  const fields = [
    "skills",
    "hobbies",
    "permissionIds",
    "phoneNumbers",
    "addresses",
    "experience",
  ];

  for (const field of fields) {
    if (typeof req.body[field] !== "string") continue;

    try {
      req.body[field] = JSON.parse(req.body[field]);
    } catch {
      return res.status(400).json({
        success: false,
        message: `Invalid JSON in ${field}`,
      });
    }
  }

  next();
}

r.use(a, z("ADMIN"));

r.get("/dashboard", c.dashboard);
r.get("/users", v(q.userListQuerySchema, "query"), c.list);
r.delete("/users/bulk", v(q.bulkDeleteUsersSchema), c.bulk);

/*
 * File routes must be declared before the normal /users/:id route only
 * for readability. Express will not confuse these paths with /users/:id
 * because they contain additional path segments.
 */
r.get(
  "/users/:id/files/:type/:index?",
  v(q.userFileParamsSchema, "params"),
  c.viewFile,
);
r.delete(
  "/users/:id/files/:type/:index?",
  v(q.userFileParamsSchema, "params"),
  c.deleteFile,
);

r.get("/users/:id", v(q.userIdSchema, "params"), c.get);

r.post(
  "/users",
  upload.uploadUserFiles,
  parseMultipartJsonFields,
  v(q.createUserSchema),
  c.create,
);

r.patch(
  "/users/:id",
  upload.uploadUserFiles,
  parseMultipartJsonFields,
  v(q.userIdSchema, "params"),
  v(q.updateUserSchema),
  c.update,
);

r.delete("/users/:id", v(q.userIdSchema, "params"), c.remove);
r.get("/permissions", p.getPermissions);

module.exports = r;
