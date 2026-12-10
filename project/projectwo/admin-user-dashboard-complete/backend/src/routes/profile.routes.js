const r = require("express").Router(),
  a = require("../middleware/authenticate"),
  c = require("../controllers/profile.controller"),
  v = require("../middleware/validate"),
  schema = require("../validators/profile.validator"),
  upload = require("../middleware/upload");
r.use(a);
r.get("/", c.get);
r.patch("/", v(schema), c.update);
r.post("/avatar", upload.single("avatar"), c.avatar);
module.exports = r;
