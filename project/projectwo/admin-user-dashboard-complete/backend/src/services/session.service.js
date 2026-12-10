const repo = require("../repositories/session.repository");

const { randomUUID } = require("crypto");

const {
  createRefreshToken,
  hashToken,
  createTokenFamily,
} = require("../utils/token");

const withTransaction = require("../utils/transaction");

// ============================================================
// CREATE SESSION
// ============================================================

async function create(user, meta) {
  return withTransaction(async (connection) => {
    const max = Number(process.env.MAX_SESSIONS || 4);

    const activeSessions = await repo.countActiveSessions(connection, user.id);

    if (activeSessions >= max) {
      const old = await repo.oldest(connection, user.id);

      if (old) {
        await repo.revokeSession(connection, old.id);
      }
    }

    const sessionUuid = randomUUID();

    const family = createTokenFamily();

    const raw = createRefreshToken();

    const expiry = new Date(Date.now() + 7 * 864e5);

    const sessionDbId = await repo.createSession(connection, {
      userId: user.id,

      sessionId: sessionUuid,

      deviceName: meta.deviceName || "Browser",

      userAgent: meta.userAgent || "",

      ipAddress: meta.ipAddress || "",

      expiresAt: expiry,
    });

    await repo.createRefreshToken(connection, {
      sessionId: sessionDbId,

      tokenHash: hashToken(raw),

      tokenFamily: family,

      expiresAt: expiry,
    });

    return {
      sessionId: sessionUuid,
      refreshToken: raw,
    };
  });
}

// ============================================================
// REFRESH TOKEN ROTATION
// ============================================================

async function rotate(raw) {
  return withTransaction(async (connection) => {
    const row = await repo.getToken(connection, hashToken(raw));

    // --------------------------------------------------------
    // Token doesn't exist
    // --------------------------------------------------------

    if (!row) {
      const e = new Error("Invalid refresh token");

      e.status = 401;

      throw e;
    }

    // --------------------------------------------------------
    // REVOKED TOKEN REUSE
    // --------------------------------------------------------
    //
    // Someone presented a refresh token that was already
    // revoked.
    //
    // Revoke ALL sessions belonging to that user.
    //
    // --------------------------------------------------------

    if (row.revoked_at || row.sessionRevoked) {
      await repo.revokeAll(connection, row.user_id);

      const e = new Error("Refresh token reuse detected");

      e.status = 401;

      throw e;
    }

    // --------------------------------------------------------
    // EXPIRED TOKEN
    // --------------------------------------------------------

    if (new Date(row.expires_at) < new Date()) {
      const e = new Error("Refresh token expired");

      e.status = 401;

      throw e;
    }

    // --------------------------------------------------------
    // CREATE NEW REFRESH TOKEN
    // --------------------------------------------------------

    const next = createRefreshToken();

    const expiry = new Date(Date.now() + 7 * 864e5);

    // --------------------------------------------------------
    // ROTATE TOKEN
    // --------------------------------------------------------

    await repo.rotate(
      connection,
      row.id,
      row.session_id,
      hashToken(next),
      row.token_family,
      expiry,
    );

    // --------------------------------------------------------
    // UPDATE SESSION LAST USED TIME
    // --------------------------------------------------------

    await repo.touch(connection, row.session_id);

    return {
      userId: row.user_id,

      sessionId: row.sessionUuid,

      refreshToken: next,
    };
  });
}

// ============================================================
// CHECK INACTIVITY
// ============================================================

async function checkActivity(sessionUuid) {
  return withTransaction(async (connection) => {
    const session = await repo.findSessionByUuid(connection, sessionUuid);

    // Session doesn't exist
    if (!session) {
      return false;
    }

    // Session already revoked
    if (session.revoked_at) {
      return false;
    }
    if (session.revoked_at || new Date(session.expires_at) < new Date()) {
      return false;
    }

    const lastActivity = new Date(session.last_activity_at).getTime();

    const now = Date.now();

    const inactiveFor = now - lastActivity;

    const timeout = Number(process.env.INACTIVITY_TIMEOUT || 300000);

    // ------------------------------------------------------
    // USER INACTIVE FOR 5+ MINUTES
    // ------------------------------------------------------

    if (inactiveFor >= timeout) {
      await repo.revokeSession(connection, session.id);

      return false;
    }

    // ------------------------------------------------------
    // USER IS STILL ACTIVE
    // ------------------------------------------------------

    await repo.updateActivity(connection, session.id);

    return true;
  });
}

// ============================================================
// LOGOUT CURRENT SESSION
// ============================================================

async function logout(raw) {
  return withTransaction(async (connection) => {
    const r = await repo.getToken(connection, hashToken(raw));

    if (r) {
      await repo.revokeSession(connection, r.session_id);

      await repo.revokeFamily(connection, r.token_family);
    }
  });
}

// ============================================================
// LOGOUT ALL SESSIONS
// ============================================================

async function logoutAll(userId) {
  return withTransaction(async (connection) => {
    await repo.revokeAll(connection, userId);
  });
}

module.exports = {
  create,
  rotate,
  checkActivity,
  logout,
  logoutAll,
};
