const bcrypt = require("bcryptjs");

const userRepository = require("../repositories/user.repository");
const sessionService = require("./session.service");
const refreshTokenService = require("./refresh-token.service");
const sessionRepository = require("../repositories/session.repository");

const { generateAccessToken } = require("../utils/jwt");

const { hashToken } = require("../utils/token");

function createError(message, statusCode, code) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.code = code;

  return error;
}

/**
 * LOGIN
 */
async function login({ email, password, userAgent, ipAddress, deviceName }) {
  const user = await userRepository.findUserByEmail(email);

  if (!user) {
    throw createError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (user.status !== "ACTIVE") {
    throw createError("Your account is inactive", 403, "ACCOUNT_INACTIVE");
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw createError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const session = await sessionService.createLoginSession({
    userId: user.id,
    userAgent,
    ipAddress,
    deviceName,
  });

  const accessToken = generateAccessToken({
    id: user.id,
    role: user.role,
  });

  return {
    accessToken,
    refreshToken: session.refreshToken,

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

/**
 * REFRESH
 */
async function refresh(refreshToken) {
  if (!refreshToken) {
    throw createError(
      "Refresh token is required",
      401,
      "REFRESH_TOKEN_REQUIRED",
    );
  }

  return refreshTokenService.refreshAccessToken(refreshToken);
}

/**
 * LOGOUT CURRENT SESSION
 *
 * The raw refresh token identifies the
 * current session.
 */
async function logout(refreshToken) {
  if (!refreshToken) {
    return;
  }

  const tokenHash = hashToken(refreshToken);

  const storedToken = await sessionRepository.findRefreshTokenByHash(tokenHash);

  if (!storedToken) {
    return;
  }

  await sessionRepository.revokeSessionAndTokens(storedToken.sessionId);
}

/**
 * LOGOUT ALL SESSIONS
 */
async function logoutAll(userId) {
  if (!userId) {
    throw createError("User ID is required", 401, "USER_REQUIRED");
  }

  await sessionRepository.revokeAllUserSessions(userId);
}

module.exports = {
  login,
  refresh,
  logout,
  logoutAll,
};
