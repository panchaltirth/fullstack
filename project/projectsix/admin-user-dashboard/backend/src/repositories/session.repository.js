const pool = require("../config/db");

/**
 * Count active sessions for a user.
 *
 * A session is active when:
 * - it has not been revoked
 * - it has not expired
 */
async function countActiveSessions(userId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT COUNT(*) AS count
      FROM sessions
      WHERE user_id = ?
        AND revoked_at IS NULL
        AND expires_at > NOW()
    `,
    [userId],
  );

  return Number(rows[0].count);
}

/**
 * Find the oldest active session.
 *
 * Used when MAX_SESSIONS has been reached.
 */
async function findOldestActiveSession(userId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT
        id,
        user_id AS userId,
        session_id AS sessionId,
        device_name AS deviceName,
        user_agent AS userAgent,
        ip_address AS ipAddress,
        created_at AS createdAt,
        last_used_at AS lastUsedAt,
        expires_at AS expiresAt,
        revoked_at AS revokedAt
      FROM sessions
      WHERE user_id = ?
        AND revoked_at IS NULL
        AND expires_at > NOW()
      ORDER BY created_at ASC
      LIMIT 1
    `,
    [userId],
  );

  return rows[0] || null;
}

/**
 * Create a new session.
 */
async function createSession(
  { userId, sessionId, deviceName, userAgent, ipAddress, expiresAt },
  connection = pool,
) {
  const [result] = await connection.query(
    `
      INSERT INTO sessions (
        user_id,
        session_id,
        device_name,
        user_agent,
        ip_address,
        created_at,
        last_used_at,
        expires_at
      )
      VALUES (?, ?, ?, ?, ?, NOW(), NOW(), ?)
    `,
    [
      userId,
      sessionId,
      deviceName || null,
      userAgent || null,
      ipAddress || null,
      expiresAt,
    ],
  );

  return result.insertId;
}

/**
 * Create refresh token metadata.
 *
 * IMPORTANT:
 * Only the SHA-256 hash of the refresh token
 * is stored in the database.
 */
async function createRefreshToken(
  { sessionId, tokenHash, tokenFamily, expiresAt },
  connection = pool,
) {
  const [result] = await connection.query(
    `
      INSERT INTO refresh_tokens (
        session_id,
        token_hash,
        token_family,
        expires_at,
        created_at
      )
      VALUES (?, ?, ?, ?, NOW())
    `,
    [sessionId, tokenHash, tokenFamily, expiresAt],
  );

  return result.insertId;
}

/**
 * Find a refresh token.
 *
 * IMPORTANT:
 * FOR UPDATE is used here.
 *
 * The refresh-token service calls this while
 * inside a transaction.
 *
 * This prevents two concurrent refresh requests
 * from reading the same valid token and both
 * rotating it successfully.
 */
async function findRefreshTokenByHash(tokenHash, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT
        rt.id,
        rt.session_id AS sessionId,
        rt.token_hash AS tokenHash,
        rt.token_family AS tokenFamily,
        rt.expires_at AS expiresAt,
        rt.created_at AS createdAt,
        rt.revoked_at AS revokedAt,
        rt.replaced_by_token_id AS replacedByTokenId,
        rt.reused_at AS reusedAt,

        s.user_id AS userId,
        s.session_id AS sessionIdValue,
        s.revoked_at AS sessionRevokedAt,
        s.expires_at AS sessionExpiresAt

      FROM refresh_tokens rt

      INNER JOIN sessions s
        ON s.id = rt.session_id

      WHERE rt.token_hash = ?

      LIMIT 1

      FOR UPDATE
    `,
    [tokenHash],
  );

  return rows[0] || null;
}

/**
 * Revoke one refresh token.
 */
async function revokeRefreshToken(tokenId, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE refresh_tokens
      SET revoked_at = NOW()
      WHERE id = ?
        AND revoked_at IS NULL
    `,
    [tokenId],
  );

  return result;
}

/**
 * Mark refresh token as reused.
 */
async function markRefreshTokenReused(tokenId, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE refresh_tokens
      SET reused_at = NOW()
      WHERE id = ?
        AND reused_at IS NULL
    `,
    [tokenId],
  );

  return result;
}

/**
 * Revoke an entire refresh-token family.
 *
 * Used when token reuse is detected.
 */
async function revokeTokenFamily(tokenFamily, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE refresh_tokens
      SET revoked_at = NOW()
      WHERE token_family = ?
        AND revoked_at IS NULL
    `,
    [tokenFamily],
  );

  return result;
}

/**
 * Link old refresh token to its replacement.
 */
async function replaceRefreshToken(oldTokenId, newTokenId, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE refresh_tokens
      SET
        revoked_at = NOW(),
        replaced_by_token_id = ?
      WHERE id = ?
        AND revoked_at IS NULL
    `,
    [newTokenId, oldTokenId],
  );

  return result;
}

/**
 * Revoke a session.
 */
async function revokeSession(sessionId, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE sessions
      SET revoked_at = NOW()
      WHERE id = ?
        AND revoked_at IS NULL
    `,
    [sessionId],
  );

  return result;
}

/**
 * Revoke session + all refresh tokens belonging
 * to that session.
 */
async function revokeSessionAndTokens(sessionId, connection = pool) {
  await connection.query(
    `
      UPDATE refresh_tokens
      SET revoked_at = NOW()
      WHERE session_id = ?
        AND revoked_at IS NULL
    `,
    [sessionId],
  );

  const [result] = await connection.query(
    `
      UPDATE sessions
      SET revoked_at = NOW()
      WHERE id = ?
        AND revoked_at IS NULL
    `,
    [sessionId],
  );

  return result;
}

/**
 * Revoke all sessions belonging to a user
 * and all refresh tokens belonging to those sessions.
 */
async function revokeAllUserSessions(userId, connection = pool) {
  await connection.query(
    `
      UPDATE refresh_tokens rt
      INNER JOIN sessions s
        ON s.id = rt.session_id
      SET rt.revoked_at = NOW()
      WHERE s.user_id = ?
        AND rt.revoked_at IS NULL
    `,
    [userId],
  );

  const [result] = await connection.query(
    `
      UPDATE sessions
      SET revoked_at = NOW()
      WHERE user_id = ?
        AND revoked_at IS NULL
    `,
    [userId],
  );

  return result;
}

/**
 * Update session activity.
 *
 * Called after successful refresh/use of a session.
 */
async function updateSessionLastUsed(sessionId, connection = pool) {
  const [result] = await connection.query(
    `
      UPDATE sessions
      SET last_used_at = NOW()
      WHERE id = ?
        AND revoked_at IS NULL
    `,
    [sessionId],
  );

  return result;
}

/**
 * Find a session by internal database ID.
 */
async function findSessionById(sessionId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT
        id,
        user_id AS userId,
        session_id AS sessionId,
        device_name AS deviceName,
        user_agent AS userAgent,
        ip_address AS ipAddress,
        created_at AS createdAt,
        last_used_at AS lastUsedAt,
        expires_at AS expiresAt,
        revoked_at AS revokedAt
      FROM sessions
      WHERE id = ?
      LIMIT 1
    `,
    [sessionId],
  );

  return rows[0] || null;
}

/**
 * Find all sessions for a user.
 *
 * Useful later for session/device management UI.
 */
async function findUserSessions(userId, connection = pool) {
  const [rows] = await connection.query(
    `
      SELECT
        id,
        session_id AS sessionId,
        device_name AS deviceName,
        user_agent AS userAgent,
        ip_address AS ipAddress,
        created_at AS createdAt,
        last_used_at AS lastUsedAt,
        expires_at AS expiresAt,
        revoked_at AS revokedAt
      FROM sessions
      WHERE user_id = ?
      ORDER BY created_at DESC
    `,
    [userId],
  );

  return rows;
}

module.exports = {
  countActiveSessions,
  findOldestActiveSession,
  createSession,
  createRefreshToken,
  findRefreshTokenByHash,
  revokeRefreshToken,
  markRefreshTokenReused,
  revokeTokenFamily,
  replaceRefreshToken,
  revokeSession,
  revokeSessionAndTokens,
  revokeAllUserSessions,
  updateSessionLastUsed,
  findSessionById,
  findUserSessions,
};
