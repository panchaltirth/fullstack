const bcrypt=require('bcryptjs');
const crypto=require('crypto');
const jwt=require('jsonwebtoken');
const pool=require('../config/db');
const asyncHandler=require('../utils/asyncHandler');
const {hash,accessToken,refreshToken}=require('../utils/security');
const {sendOtp}=require('../services/mailer');

const cookieOpts=()=>({httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',path:'/api/auth'});
const setRefresh=(res,token)=>res.cookie('refreshToken',token,{...cookieOpts(),maxAge:Number(process.env.REFRESH_TOKEN_DAYS||7)*86400000});

exports.login=asyncHandler(async(req,res)=>{
 const [r]=await pool.execute('SELECT id,name,email,password_hash,role,is_active FROM users WHERE email=? LIMIT 1',[req.body.email]);
 const u=r[0];
 if(!u||!u.is_active||!(await bcrypt.compare(req.body.password,u.password_hash)))return res.status(401).json({message:'Invalid email or password.'});
 const rt=refreshToken(u),p=jwt.decode(rt);
 await pool.execute('INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES(?,?,FROM_UNIXTIME(?))',[u.id,hash(rt),p.exp]);
 setRefresh(res,rt);
 res.json({accessToken:accessToken(u),user:{id:u.id,name:u.name,email:u.email,role:u.role}});
});

exports.refresh=asyncHandler(async(req,res)=>{
 const old=req.cookies.refreshToken;
 if(!old)return res.status(401).json({message:'Refresh session missing.'});
 let p;try{p=jwt.verify(old,process.env.JWT_REFRESH_SECRET,{issuer:'rbac-app',audience:'rbac-client'});}catch{
  res.clearCookie('refreshToken',cookieOpts());return res.status(401).json({message:'Refresh session expired.'});
 }
 if(p.type!=='refresh')return res.status(401).json({message:'Invalid refresh token.'});
 const conn=await pool.getConnection();
 try{
  await conn.beginTransaction();
  const [tokens]=await conn.execute('SELECT id,user_id,revoked_at,expires_at FROM refresh_tokens WHERE token_hash=? FOR UPDATE',[hash(old)]);
  if(!tokens.length){
   await conn.execute('UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=? AND revoked_at IS NULL',[p.sub]);
   await conn.commit();res.clearCookie('refreshToken',cookieOpts());
   return res.status(401).json({message:'Refresh token reuse detected. All sessions were revoked.'});
  }
  const row=tokens[0];
  if(row.revoked_at||new Date(row.expires_at)<=new Date()){
   await conn.execute('UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=? AND revoked_at IS NULL',[row.user_id]);
   await conn.commit();res.clearCookie('refreshToken',cookieOpts());
   return res.status(401).json({message:'Refresh token already used or expired. Please log in again.'});
  }
  const [users]=await conn.execute('SELECT id,name,email,role,is_active FROM users WHERE id=? FOR UPDATE',[row.user_id]);
  if(!users.length||!users[0].is_active)throw Object.assign(new Error('Account unavailable.'),{status:401});
  const u=users[0],next=refreshToken(u),np=jwt.decode(next);
  await conn.execute('UPDATE refresh_tokens SET revoked_at=NOW() WHERE id=?',[row.id]);
  await conn.execute('INSERT INTO refresh_tokens(user_id,token_hash,expires_at) VALUES(?,?,FROM_UNIXTIME(?))',[u.id,hash(next),np.exp]);
  await conn.commit();setRefresh(res,next);
  res.json({accessToken:accessToken(u),user:{id:u.id,name:u.name,email:u.email,role:u.role}});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
});

exports.logout=asyncHandler(async(req,res)=>{
 const token=req.cookies.refreshToken;
 if(token)await pool.execute('UPDATE refresh_tokens SET revoked_at=NOW() WHERE token_hash=? AND revoked_at IS NULL',[hash(token)]);
 res.clearCookie('refreshToken',cookieOpts());res.json({message:'Logged out.'});
});
exports.me=asyncHandler(async(req,res)=>res.json({user:req.user}));

exports.forgot=asyncHandler(async(req,res)=>{
 const email=req.body.email.toLowerCase();
 const [users]=await pool.execute('SELECT id,email FROM users WHERE email=? AND is_active=1',[email]);
 // Same response whether the account exists or not, preventing account enumeration.
 if(users.length){
  const u=users[0];
  const [recent]=await pool.execute(
   'SELECT id FROM password_otps WHERE user_id=? AND created_at>DATE_SUB(NOW(),INTERVAL 60 SECOND) ORDER BY id DESC LIMIT 1',
   [u.id]
  );
  // Per-account cooldown avoids repeated email sends even from different IP addresses.
  if(!recent.length){
   const code=String(crypto.randomInt(100000,1000000));
   await pool.execute('UPDATE password_otps SET used_at=NOW() WHERE user_id=? AND used_at IS NULL',[u.id]);
   await pool.execute('INSERT INTO password_otps(user_id,otp_hash,expires_at) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 10 MINUTE))',[u.id,hash(code)]);
   await sendOtp(u.email,code);
  }
 }
 res.json({message:'If this email belongs to an active account, a reset code has been sent.'});
});

async function validOtp(conn,email,code,increment=true){
 const [users]=await conn.execute('SELECT id FROM users WHERE email=? AND is_active=1',[email]);
 if(!users.length)return null;
 const [rows]=await conn.execute(
  `SELECT id,otp_hash,attempts FROM password_otps
   WHERE user_id=? AND used_at IS NULL AND expires_at>NOW()
   ORDER BY id DESC LIMIT 1 FOR UPDATE`,[users[0].id]);
 if(!rows.length)return null;
 const o=rows[0];
 if(o.attempts>=5)return null;
 if(o.otp_hash!==hash(code)){
  if(increment)await conn.execute('UPDATE password_otps SET attempts=attempts+1 WHERE id=?',[o.id]);
  return null;
 }
 return {userId:users[0].id,otpId:o.id};
}
exports.verifyOtp=asyncHandler(async(req,res)=>{
 const conn=await pool.getConnection();
 try{
  await conn.beginTransaction();const ok=await validOtp(conn,req.body.email,req.body.otp,true);
  await conn.commit();
  if(!ok)return res.status(400).json({message:'Invalid, expired, or already-used code.'});
  res.json({verified:true,message:'Code verified. Submit your new password to complete the reset.'});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
});
exports.reset=asyncHandler(async(req,res)=>{
 const conn=await pool.getConnection();
 try{
  await conn.beginTransaction();
  const ok=await validOtp(conn,req.body.email,req.body.otp,true);
  if(!ok){await conn.commit();return res.status(400).json({message:'Invalid, expired, or already-used code.'});}
  const pass=await bcrypt.hash(req.body.newPassword,12);
  await conn.execute('UPDATE users SET password_hash=? WHERE id=?',[pass,ok.userId]);
  await conn.execute('UPDATE password_otps SET used_at=NOW() WHERE id=?',[ok.otpId]);
  await conn.execute('UPDATE refresh_tokens SET revoked_at=NOW() WHERE user_id=? AND revoked_at IS NULL',[ok.userId]);
  await conn.commit();res.json({message:'Password reset successfully. Log in again.'});
 }catch(e){await conn.rollback();throw e;}finally{conn.release();}
});
