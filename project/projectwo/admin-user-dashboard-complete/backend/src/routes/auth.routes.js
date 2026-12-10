const r = require("express").Router();

const c = require("../controllers/auth.controller");

const v = require("../middleware/validate");

const { loginSchema } = require("../validators/auth.validator");

const auth = require("../middleware/authenticate");

r.post("/login", v(loginSchema), c.login);

r.post("/refresh", c.refresh);

r.post("/logout", c.logout);

r.post("/logout-all", auth, c.logoutAll);

// New activity endpoint
r.post("/activity", auth, c.activity);

module.exports = r;
