const crypto = require("crypto");
const { randomUUID } = crypto;
function createRefreshToken() {
  return randomUUID() + "." + crypto.randomBytes(32).toString("hex");
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function createTokenFamily() {
  return randomUUID();
}
module.exports = { createRefreshToken, hashToken, createTokenFamily };
