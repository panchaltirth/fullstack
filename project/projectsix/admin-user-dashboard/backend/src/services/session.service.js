const crypto = require("crypto");

const pool = require("../config/db");

const sessionRepository = require("../repositories/session.repository");

const {
  generateRandomToken,
  hashToken,
  generateTokenFamily,
} = require("../utils/token");

async function createLoginSession({
  userId,
  deviceName,
  userAgent,
  ipAddress,
}) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const activeSessions = await sessionRepository.countActiveSessions(
      connection,
      userId,
    );

    if (activeSessions >= Number(process.env.MAX_SESSIONS || 4)) {
      const oldestSession = await sessionRepository.findOldestActiveSession(
        connection,
        userId,
      );

      if (oldestSession) {
        await sessionRepository.revokeSession(connection, oldestSession.id);
      }
    }

    const sessionId = crypto.randomUUID();

    const tokenFamily = generateTokenFamily();

    const refreshToken = generateRandomToken();

    const tokenHash = hashToken(refreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const sessionDbId = await sessionRepository.createSession(connection, {
      userId,
      sessionId,
      deviceName,
      userAgent,
      ipAddress,
      expiresAt,
    });

    await sessionRepository.createRefreshToken(connection, {
      sessionId: sessionDbId,
      tokenHash,
      tokenFamily,
      expiresAt,
    });

    await connection.commit();

    return {
      refreshToken,
      sessionId,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  createLoginSession,
};
