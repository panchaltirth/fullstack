const pool = require("../config/db");

const sessionRepository = require("../repositories/session.repository");
const userRepository = require("../repositories/user.repository");

const { generateAccessToken } = require("../utils/jwt");

const { generateRefreshToken, hashToken } = require("../utils/token");

function createError(message, statusCode, code) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.code = code;

  return error;
}

/**
 * Refresh an access token using a refresh token.
 *
 * IMPORTANT:
 *
 * The entire refresh-token rotation happens
 * inside ONE database transaction.
 *
 * The refresh-token SELECT uses FOR UPDATE,
 * which prevents concurrent refresh requests
 * from rotating the same token simultaneously.
 */
async function refreshAccessToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw createError(
      "Refresh token is required",
      401,
      "REFRESH_TOKEN_REQUIRED",
    );
  }

  const tokenHash = hashToken(rawRefreshToken);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    /**
     * IMPORTANT:
     *
     * findRefreshTokenByHash() uses:
     *
     * SELECT ... FOR UPDATE
     *
     * Therefore this token row is locked until
     * COMMIT or ROLLBACK.
     */
    const storedToken = await sessionRepository.findRefreshTokenByHash(
      tokenHash,
      connection,
    );

    /**
     * Token does not exist.
     */
    if (!storedToken) {
      await connection.rollback();

      throw createError("Invalid refresh token", 401, "INVALID_REFRESH_TOKEN");
    }

    /**
     * REUSE DETECTION
     *
     * A refresh token that has already been revoked
     * because it was rotated must never be accepted again.
     *
     * If someone attempts to use it again, revoke the
     * entire token family.
     */
    if (storedToken.revokedAt || storedToken.reusedAt) {
      /**
       * Mark this token as reused.
       */
      await sessionRepository.markRefreshTokenReused(
        storedToken.id,
        connection,
      );

      /**
       * Revoke every token belonging to the
       * same token family.
       */
      await sessionRepository.revokeTokenFamily(
        storedToken.tokenFamily,
        connection,
      );

      /**
       * Also revoke the associated session.
       *
       * This prevents the compromised session from
       * continuing to refresh.
       */
      await sessionRepository.revokeSession(storedToken.sessionId, connection);

      await connection.commit();

      throw createError(
        "Refresh token reuse detected. Please log in again.",
        401,
        "REFRESH_TOKEN_REUSE_DETECTED",
      );
    }

    /**
     * Check refresh-token expiration.
     */
    const tokenExpired = new Date(storedToken.expiresAt) <= new Date();

    if (tokenExpired) {
      await sessionRepository.revokeRefreshToken(storedToken.id, connection);

      await connection.commit();

      throw createError(
        "Refresh token has expired",
        401,
        "REFRESH_TOKEN_EXPIRED",
      );
    }

    /**
     * Check session revocation.
     */
    if (storedToken.sessionRevokedAt) {
      await connection.rollback();

      throw createError("Session has been revoked", 401, "SESSION_REVOKED");
    }

    /**
     * Check session expiration.
     */
    const sessionExpired = new Date(storedToken.sessionExpiresAt) <= new Date();

    if (sessionExpired) {
      await sessionRepository.revokeSession(storedToken.sessionId, connection);

      await connection.commit();

      throw createError("Session has expired", 401, "SESSION_EXPIRED");
    }

    /**
     * Load user using the SAME transaction connection.
     *
     * We intentionally don't use the normal pool here.
     */
    const [userRows] = await connection.query(
      `
          SELECT
            u.id,
            u.first_name AS firstName,
            u.last_name AS lastName,
            u.email,
            u.status,
            r.name AS role
          FROM users u
          INNER JOIN roles r
            ON r.id = u.role_id
          WHERE u.id = ?
          LIMIT 1
        `,
      [storedToken.userId],
    );

    const user = userRows[0];

    if (!user) {
      /**
       * User no longer exists.
       *
       * Revoke the session/token family.
       */
      await sessionRepository.revokeTokenFamily(
        storedToken.tokenFamily,
        connection,
      );

      await sessionRepository.revokeSession(storedToken.sessionId, connection);

      await connection.commit();

      throw createError("User no longer exists", 401, "USER_NOT_FOUND");
    }

    /**
     * Inactive users cannot continue using
     * an existing refresh token.
     */
    if (user.status !== "ACTIVE") {
      await sessionRepository.revokeTokenFamily(
        storedToken.tokenFamily,
        connection,
      );

      await sessionRepository.revokeSession(storedToken.sessionId, connection);

      await connection.commit();

      throw createError("User account is inactive", 403, "ACCOUNT_INACTIVE");
    }

    /**
     * Generate NEW refresh token.
     *
     * Same token family.
     */
    const newRefreshToken = generateRefreshToken();

    const newRefreshTokenHash = hashToken(newRefreshToken);

    /**
     * Refresh-token lifetime.
     *
     * Default: 7 days.
     */
    const refreshTokenExpiresIn = parseExpiration(
      process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    );

    const newRefreshTokenExpiresAt = new Date(
      Date.now() + refreshTokenExpiresIn,
    );

    /**
     * Insert the replacement token.
     */
    const newRefreshTokenId = await sessionRepository.createRefreshToken(
      {
        sessionId: storedToken.sessionId,
        tokenHash: newRefreshTokenHash,
        tokenFamily: storedToken.tokenFamily,
        expiresAt: newRefreshTokenExpiresAt,
      },
      connection,
    );

    /**
     * Revoke old token and link it to
     * the replacement token.
     */
    await sessionRepository.replaceRefreshToken(
      storedToken.id,
      newRefreshTokenId,
      connection,
    );

    /**
     * Update session activity.
     */
    await sessionRepository.updateSessionLastUsed(
      storedToken.sessionId,
      connection,
    );

    /**
     * Generate a fresh access token.
     */
    const accessToken = generateAccessToken({
      id: user.id,
      role: user.role,
    });

    /**
     * Everything succeeded.
     */
    await connection.commit();

    return {
      accessToken,
      refreshToken: newRefreshToken,

      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    };
  } catch (error) {
    /**
     * Only rollback if the transaction is still active.
     *
     * Calling rollback after commit/rollback is unnecessary.
     */
    try {
      await connection.rollback();
    } catch (_) {
      // Transaction was already completed.
    }

    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Convert values such as:
 *
 * 10m
 * 7d
 * 1h
 * 30s
 *
 * into milliseconds.
 *
 * This keeps the service independent from
 * JWT's internal duration parser.
 */
function parseExpiration(value) {
  if (typeof value === "number") {
    return value;
  }

  const match = String(value)
    .trim()
    .match(/^(\d+)\s*(s|m|h|d|w)$/);

  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const amount = Number(match[1]);

  const unit = match[2];

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };

  return amount * multipliers[unit];
}

module.exports = {
  refreshAccessToken,
};
