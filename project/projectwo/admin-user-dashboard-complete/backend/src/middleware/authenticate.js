const { verifyAccessToken } = require("../utils/jwt");

module.exports = (req, res, next) => {
  try {
    const h = req.headers.authorization;

    if (!h || !h.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        code: "UNAUTHORIZED",
      });
    }

    const token = h.slice(7);

    const decoded = verifyAccessToken(token);

    req.user = {
      id: Number(decoded.sub),
      role: decoded.role,
      sessionId: decoded.sessionId,
    };

    next();
  } catch (e) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
      code: "UNAUTHORIZED",
    });
  }
};
