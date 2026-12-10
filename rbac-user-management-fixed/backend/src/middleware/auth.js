const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function authenticate(req,res,next) {
  try {
    const raw = req.headers.authorization || '';
    if (!raw.startsWith('Bearer ')) return res.status(401).json({message:'Authentication required.'});
    const payload = jwt.verify(raw.slice(7), process.env.JWT_ACCESS_SECRET, {issuer:'rbac-app',audience:'rbac-client'});
    const [rows] = await pool.execute(
      'SELECT id,name,email,role,is_active FROM users WHERE id=? LIMIT 1',[payload.sub]
    );
    if (!rows.length || !rows[0].is_active) return res.status(401).json({message:'Account unavailable.'});
    req.user = rows[0];
    next();
  } catch {
    return res.status(401).json({message:'Invalid or expired access token.'});
  }
}
const authorize = (...roles) => (req,res,next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({message:'Forbidden: insufficient role.'});
  next();
};
module.exports = {authenticate,authorize};
