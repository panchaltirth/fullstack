const r = require("express").Router();

const a = require("../middleware/authenticate");
const z = require("../middleware/authorize");

const c = require("../controllers/user.controller");

r.use(a, z("USER"));

r.get("/dashboard", c.userDashboard);

r.get("/profile", c.userProfile);

r.patch("/profile", c.updateUserProfile);

module.exports = r;
