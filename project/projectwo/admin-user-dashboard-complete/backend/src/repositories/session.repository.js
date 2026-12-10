// ============================================================
// COUNT ACTIVE SESSIONS
// ============================================================

async function countActiveSessions(c, userId) {
  const [r] = await c.query(
    `
      SELECT COUNT(*) total
      FROM sessions
      WHERE user_id=?
        AND revoked_at IS NULL
        AND expires_at>NOW()
      FOR UPDATE
      `,
    [userId],
  );

  return r[0].total;
}

// ============================================================
// GET OLDEST SESSION
// ============================================================

async function oldest(c, userId) {
  const [r] = await c.query(
    `
      SELECT id
      FROM sessions
      WHERE user_id=?
        AND revoked_at IS NULL
        AND expires_at>NOW()
      ORDER BY last_used_at ASC
      LIMIT 1
      FOR UPDATE
      `,
    [userId],
  );

  return r[0] || null;
}

// ============================================================
// CREATE SESSION
// ============================================================

async function createSession(c, d) {
  const [r] = await c.query(
    `
      INSERT INTO sessions(
        user_id,
        session_id,
        device_name,
        user_agent,
        ip_address,
        created_at,
        last_activity_at,
        last_used_at,
        expires_at
      )
      VALUES(
        ?,
        ?,
        ?,
        ?,
        ?,
        NOW(),
        NOW(),
        NOW(),
        ?
      )
      `,
    [
      d.userId,
      d.sessionId,
      d.deviceName,
      d.userAgent,
      d.ipAddress,
      d.expiresAt,
    ],
  );

  return r.insertId;
}

// ============================================================
// CREATE REFRESH TOKEN
// ============================================================

async function createRefreshToken(c, d) {
  const [r] = await c.query(
    `
      INSERT INTO refresh_tokens(
        session_id,
        token_hash,
        token_family,
        expires_at,
        created_at
      )
      VALUES(
        ?,
        ?,
        ?,
        ?,
        NOW()
      )
      `,
    [d.sessionId, d.tokenHash, d.tokenFamily, d.expiresAt],
  );

  return r.insertId;
}

// ============================================================
// FIND REFRESH TOKEN
// ============================================================

async function getToken(c, hash) {
  const [r] = await c.query(
    `
      SELECT
        rt.*,
        s.user_id,
        s.session_id AS sessionUuid,
        s.revoked_at AS sessionRevoked
      FROM refresh_tokens rt
      JOIN sessions s
        ON s.id = rt.session_id
      WHERE rt.token_hash=?
      FOR UPDATE
    `,
    [hash],
  );

  return r[0] || null;
}

// ============================================================
// FIND SESSION BY UUID
// ============================================================

async function findSessionByUuid(c, sessionUuid) {
  const [r] = await c.query(
    `
      SELECT
        id,
        user_id,
        session_id,
        last_activity_at,
        revoked_at,
        expires_at

      FROM sessions

      WHERE session_id=?

      LIMIT 1
      `,
    [sessionUuid],
  );

  return r[0] || null;
}

// ============================================================
// UPDATE LAST ACTIVITY
// ============================================================

async function updateActivity(c, sessionId) {
  await c.query(
    `
    UPDATE sessions
    SET last_activity_at=NOW()
    WHERE id=?
      AND revoked_at IS NULL
    `,
    [sessionId],
  );
}

// ============================================================
// REVOKE SESSION
// ============================================================

async function revokeSession(c, id) {
  await c.query(
    `
    UPDATE sessions
    SET revoked_at=NOW()
    WHERE id=?
    `,
    [id],
  );
}

// ============================================================
// REVOKE REFRESH TOKEN
// ============================================================

async function revokeToken(c, id) {
  await c.query(
    `
    UPDATE refresh_tokens
    SET revoked_at=NOW()
    WHERE id=?
    `,
    [id],
  );
}

// ============================================================
// REVOKE TOKEN FAMILY
// ============================================================

async function revokeFamily(c, f) {
  await c.query(
    `
    UPDATE refresh_tokens
    SET revoked_at=NOW()
    WHERE token_family=?
      AND revoked_at IS NULL
    `,
    [f],
  );
}

// ============================================================
// ROTATE REFRESH TOKEN
// ============================================================

async function rotate(
  c,
  id,
  sessionId,
  newHash,
  family,
  newExpiry
) {
  const [r] = await c.query(
    `
      INSERT INTO refresh_tokens(
        session_id,
        token_hash,
        token_family,
        expires_at,
        created_at
      )
      VALUES(
        ?,
        ?,
        ?,
        ?,
        NOW()
      )
    `,
    [
      sessionId,
      newHash,
      family,
      newExpiry,
    ],
  );

  await c.query(
    `
      UPDATE refresh_tokens
      SET
        revoked_at=NOW(),
        replaced_by_token_id=?
      WHERE id=?
    `,
    [
      r.insertId,
      id,
    ],
  );

  return r.insertId;
}

// ============================================================
// UPDATE SESSION LAST USED
// ============================================================

async function touch(c, id) {
  await c.query(
    `
    UPDATE sessions

    SET last_used_at=NOW()

    WHERE id=?
      AND revoked_at IS NULL
    `,
    [id],
  );
}

// ============================================================
// REVOKE ALL USER SESSIONS
// ============================================================

async function revokeAll(c, userId) {
  // Revoke every session
  await c.query(
    `
    UPDATE sessions

    SET revoked_at=NOW()

    WHERE user_id=?
      AND revoked_at IS NULL
    `,
    [userId],
  );

  // Revoke every refresh token
  await c.query(
    `
    UPDATE refresh_tokens rt

    JOIN sessions s
      ON s.id=rt.session_id

    SET rt.revoked_at=NOW()

    WHERE s.user_id=?
      AND rt.revoked_at IS NULL
    `,
    [userId],
  );
}

module.exports = {
  countActiveSessions,
  oldest,
  createSession,
  createRefreshToken,
  getToken,
  findSessionByUuid,
  updateActivity,
  revokeSession,
  revokeToken,
  revokeFamily,
  rotate,
  touch,
  revokeAll,
};
