const jwt = require("jsonwebtoken");
function generateAccessToken(user, sessionId) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      sessionId,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "10m",
    },
  );
}
function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}
module.exports = { generateAccessToken, verifyAccessToken };
