const service = require("../services/auth.service");

const sessions = require("../services/session.service");

const { generateAccessToken } = require("../utils/jwt");

const userRepository = require("../repositories/user.repository");

// ============================================================
// COOKIE HELPER
// ============================================================

function cookie(res, token) {
  res.cookie("refreshToken", token, {
    httpOnly: true,

    secure: process.env.NODE_ENV === "production",

    sameSite: "lax",

    path: "/api/auth",

    maxAge: 7 * 864e5,
  });
}

// ============================================================
// LOGIN
// ============================================================

exports.login = async (req, res, next) => {
  try {
    console.log("login controller called");

    console.log("req.body:", req.body);

    const data = await service.login(req.body, {
      userAgent: req.get("user-agent"),

      ipAddress: req.ip,
    });

    // Put refresh token in HttpOnly cookie
    cookie(res, data.refreshToken);

    // Don't send refresh token
    // in JSON response
    delete data.refreshToken;

    res.json({
      success: true,
      data,
    });
  } catch (e) {
    console.log("login controller error:", e);
    next(e);
  }
};

// ============================================================
// REFRESH
// ============================================================

exports.refresh = async (req, res, next) => {
  try {
    const old = req.cookies.refreshToken;

    if (!old) {
      return res.status(401).json({
        success: false,
        message: "Refresh token required",
      });
    }

    const r = await sessions.rotate(old);

    const u = await userRepository.findUserById(r.userId);

    // Set new refresh token
    cookie(res, r.refreshToken);

    res.json({
      success: true,

      data: {
        accessToken: generateAccessToken(u, r.sessionId),

        user: {
          id: u.id,

          firstName: u.firstName,

          lastName: u.lastName,

          email: u.email,

          role: u.role,

          status: u.status,
        },
      },
    });
  } catch (e) {
    next(e);
  }
};

// ============================================================
// ACTIVITY
// ============================================================

exports.activity = async (req, res, next) => {
  try {
    const sessionId = req.user.sessionId;

    if (!sessionId) {
      return res.status(401).json({
        success: false,
        message: "Session ID missing",
      });
    }

    const active = await sessions.checkActivity(sessionId);

    if (!active) {
      return res.status(401).json({
        success: false,
        message: "Session expired due to inactivity",
      });
    }

    res.json({
      success: true,
    });
  } catch (e) {
    next(e);
  }
};

// ============================================================
// LOGOUT
// ============================================================

exports.logout = async (req, res, next) => {
  try {
    if (req.cookies.refreshToken) {
      await sessions.logout(req.cookies.refreshToken);
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "lax",
      path: "/api/auth",
    });

    res.json({
      success: true,
      message: "Logged out",
    });
  } catch (e) {
    next(e);
  }
};

// ============================================================
// LOGOUT ALL
// ============================================================

exports.logoutAll = async (req, res, next) => {
  try {
    await sessions.logoutAll(req.user.id);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "lax",
      path: "/api/auth",
    });

    res.json({
      success: true,
      message: "All sessions revoked",
    });
  } catch (e) {
    next(e);
  }
};
