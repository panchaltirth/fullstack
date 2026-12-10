require('dotenv').config();const bcrypt=require('bcryptjs'),pool=require('../config/db');
(async()=>{try{
 const email='admin@example.com';const [r]=await pool.execute('SELECT id FROM users WHERE email=?',[email]);
 if(r.length)console.log('Admin already exists:',email);
 else{const p=await bcrypt.hash('Admin@12345',12);await pool.execute(
  "INSERT INTO users(name,email,password_hash,role,is_active) VALUES(?,?,?,'admin',1)",
  ['System Admin',email,p]);console.log('Created admin:',email,'temporary password: Admin@12345');}
 }catch(e){console.error(e);process.exitCode=1;}finally{await pool.end();}})();
