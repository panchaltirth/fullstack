const bcrypt = require("bcryptjs");

const repo = require("../repositories/user.repository");

const session = require("./session.service");

const { generateAccessToken } = require("../utils/jwt");

async function login(data, meta) {
  // ==========================================================
  // FIND USER
  // ==========================================================

  const user = await repo.findUserByEmail(data.email);

  // ==========================================================
  // CHECK PASSWORD
  // ==========================================================

  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    const e = new Error("Invalid email or password");

    e.status = 401;

    throw e;
  }

  // ==========================================================
  // CHECK ACCOUNT STATUS
  // ==========================================================

  if (user.status !== "ACTIVE") {
    const e = new Error("Account is inactive");

    e.status = 403;

    throw e;
  }

  // ==========================================================
  // CREATE SESSION FIRST
  // ==========================================================

  const s = await session.create(user, meta);

  // ==========================================================
  // GENERATE ACCESS TOKEN
  // ==========================================================
  //
  // sessionId is now stored inside JWT
  //
  // ==========================================================

  const accessToken = generateAccessToken(user, s.sessionId);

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

module.exports = {
  login,
};
