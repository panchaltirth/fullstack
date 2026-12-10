const pool = require("../config/db");
const repo = require("../repositories/session.repository");
const { randomUUID } = require("crypto");
const {
  createRefreshToken,
  hashToken,
  createTokenFamily,
} = require("../utils/token");
async function create(user, meta) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const max = Number(process.env.MAX_SESSIONS || 4);
    if ((await repo.countActiveSessions(c, user.id)) >= max) {
      const old = await repo.oldest(c, user.id);
      if (old) await repo.revokeSession(c, old.id);
    }
    const sessionId = randomUUID(),
      family = createTokenFamily(),
      raw = createRefreshToken(),
      expiry = new Date(Date.now() + 7 * 864e5);
    await repo.createSession(c, {
      userId: user.id,
      sessionId,
      deviceName: meta.deviceName || "Browser",
      userAgent: meta.userAgent || "",
      ipAddress: meta.ipAddress || "",
      expiresAt: expiry,
    });
    await repo.createRefreshToken(c, {
      sessionId,
      tokenHash: hashToken(raw),
      tokenFamily: family,
      expiresAt: expiry,
    });
    await c.commit();
    return { refreshToken: raw };
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
async function rotate(raw) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const row = await repo.getToken(c, hashToken(raw));
    if (
      !row ||
      row.revoked_at ||
      row.sessionRevoked ||
      new Date(row.expires_at) < new Date()
    ) {
      if (row?.token_family) await repo.revokeFamily(c, row.token_family);
      const e = new Error("Invalid refresh token");
      e.status = 401;
      throw e;
    }
    const next = createRefreshToken(),
      expiry = new Date(Date.now() + 7 * 864e5);
    await repo.rotate(c, row.id, hashToken(next), row.token_family, expiry);
    await repo.touch(c, row.session_id);
    await c.commit();
    return {
      userId: row.user_id,
      sessionId: row.sessionUuid,
      refreshToken: next,
    };
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
async function logout(raw) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const r = await repo.getToken(c, hashToken(raw));
    if (r) {
      await repo.revokeSession(c, r.session_id);
      await repo.revokeFamily(c, r.token_family);
    }
    await c.commit();
  } finally {
    c.release();
  }
}
async function logoutAll(userId) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    await repo.revokeAll(c, userId);
    await c.commit();
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
module.exports = { create, rotate, logout, logoutAll };
