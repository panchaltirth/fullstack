const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const accessToken = user => jwt.sign(
  { sub:String(user.id), role:user.role },
  process.env.JWT_ACCESS_SECRET,
  { expiresIn:`${Number(process.env.ACCESS_TOKEN_MINUTES || 15)}m`, issuer:'rbac-app', audience:'rbac-client' }
);
const refreshToken = user => jwt.sign(
  { sub:String(user.id), type:'refresh', jti:crypto.randomUUID() },
  process.env.JWT_REFRESH_SECRET,
  { expiresIn:`${Number(process.env.REFRESH_TOKEN_DAYS || 7)}d`, issuer:'rbac-app', audience:'rbac-client' }
);
module.exports = { hash, accessToken, refreshToken };
