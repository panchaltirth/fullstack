const r = require("express").Router();
const a = require("../middleware/authenticate");
const c = require("../controllers/file.controller");

r.get("/users/:userId/avatar", a, c.avatar);

module.exports = r;
