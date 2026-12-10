const bcrypt = require("bcryptjs");
const repo = require("../repositories/user.repository");
const session = require("./session.service");
const { generateAccessToken } = require("../utils/jwt");
async function login(data, meta) {
  const user = await repo.findUserByEmail(data.email);
  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    const e = new Error("Invalid email or password");
    e.status = 401;
    throw e;
  }
  if (user.status !== "ACTIVE") {
    const e = new Error("Account is inactive");
    e.status = 403;
    throw e;
  }
  const accessToken = generateAccessToken(user);
  const s = await session.create(user, meta);
  return {
    accessToken,
    refreshToken: s.refreshToken,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  };
}
module.exports = { login };
