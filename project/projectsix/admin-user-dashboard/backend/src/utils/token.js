const crypto = require("crypto");

function generateRandomToken(bytes = 64) {
  return crypto.randomBytes(bytes).toString("hex");
}

function hashToken(token) {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
}

function generateTokenFamily() {
  return crypto.randomUUID();
}

module.exports = {
  generateRandomToken,
  hashToken,
  generateTokenFamily
};