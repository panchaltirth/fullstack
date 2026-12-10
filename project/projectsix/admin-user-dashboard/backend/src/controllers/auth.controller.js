const authService = require("../services/auth.service");

const REFRESH_COOKIE_NAME = "refreshToken";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function setRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
  });
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password, deviceName } = req.body;

    const result = await authService.login({
      email,
      password,
      deviceName,
      userAgent: req.get("user-agent"),
      ipAddress: req.ip,
    });

    /**
     * Refresh token NEVER goes into the
     * JSON response.
     *
     * It is stored in an HttpOnly cookie.
     */
    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        accessToken: result.accessToken,

        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/refresh
 */
async function refresh(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    const result = await authService.refresh(refreshToken);

    /**
     * Rotation gives us a NEW refresh token.
     * Replace the old cookie.
     */
    setRefreshCookie(res, result.refreshToken);

    return res.status(200).json({
      success: true,
      message: "Token refreshed",
      data: {
        accessToken: result.accessToken,

        user: result.user,
      },
    });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    await authService.logout(refreshToken);

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
      data: null,
    });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
}

/**
 * POST /api/auth/logout-all
 *
 * Requires access-token authentication.
 */
async function logoutAll(req, res, next) {
  try {
    await authService.logoutAll(req.user.id);

    clearRefreshCookie(res);

    return res.status(200).json({
      success: true,
      message: "Logged out from all devices",
      data: null,
    });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
}

module.exports = {
  login,
  refresh,
  logout,
  logoutAll,
};
