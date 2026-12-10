const pool=require('../config/db');
const asyncHandler=require('../utils/asyncHandler');
const {details,parse}=require('../services/userData');
const {removeTemp}=require('../services/files');
const bcrypt=require('bcryptjs');

exports.dashboard=asyncHandler(async(req,res)=>res.json({message:`Welcome, ${req.user.name}.`}));
exports.profile=asyncHandler(async(req,res)=>res.json({data:await details(req.user.id)}));
exports.update=asyncHandler(async(req,res)=>{
 const files=req.files||[],body=req.body,conn=await pool.getConnection();
 try{
  await conn.beginTransaction();
  const [photo]=[files.find(f=>f.fieldname==='profilePhoto')];
  let photoId=null;
  if(photo){
   const [r]=await conn.execute('INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
    [req.user.id,photo.filename,photo.originalname,photo.mimetype,photo.size,'profile']);photoId=r.insertId;
  }
  await conn.execute(
   `UPDATE users SET name=?,date_of_birth=?,gender=?,about=?,country_id=?,state_id=?,city_id=?,
    profile_photo_file_id=COALESCE(?,profile_photo_file_id) WHERE id=? AND role='user'`,
   [body.name,body.dateOfBirth||null,body.gender||null,body.about||null,body.countryId||null,body.stateId||null,body.cityId||null,photoId,req.user.id]);
  const hobbies=parse(body.hobbies),skills=parse(body.skills),jobs=parse(body.employment);
  await conn.execute('DELETE FROM user_hobbies WHERE user_id=?',[req.user.id]);
  await conn.execute('DELETE FROM user_skills WHERE user_id=?',[req.user.id]);
  for(const h of hobbies)await conn.execute('INSERT IGNORE INTO user_hobbies(user_id,hobby) VALUES(?,?)',[req.user.id,h]);
  for(const s of skills)await conn.execute('INSERT IGNORE INTO user_skills(user_id,skill) VALUES(?,?)',[req.user.id,s]);
  for(const f of files.filter(x=>x.fieldname==='documents')){
   const [r]=await conn.execute('INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
    [req.user.id,f.filename,f.originalname,f.mimetype,f.size,'document']);
   await conn.execute('INSERT INTO user_documents(user_id,file_id) VALUES(?,?)',[req.user.id,r.insertId]);
  }
  await conn.execute('DELETE FROM employment_details WHERE user_id=?',[req.user.id]);
  for(let i=0;i<jobs.length;i++){
   const j=jobs[i];if(!j.companyName&&!j.jobTitle)continue;
   if(!j.companyName||!j.jobTitle)throw Object.assign(new Error('Every employment entry needs company and job title.'),{status:400});
   const logo=files.find(f=>f.fieldname===`employmentLogo_${i}`);let logoId=null;
   if(logo){const [r]=await conn.execute('INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
    [req.user.id,logo.filename,logo.originalname,logo.mimetype,logo.size,'employment_logo']);logoId=r.insertId;}
   const [r]=await conn.execute(
    `INSERT INTO employment_details(user_id,company_name,job_title,employment_type,currently_working,work_mode,experience_level,description,company_logo_file_id)
     VALUES(?,?,?,?,?,?,?,?,?)`,
    [req.user.id,j.companyName,j.jobTitle,j.employmentType||null,!!j.currentlyWorking,j.workMode||null,j.experienceLevel||null,j.description||null,logoId]);
   for(const s of j.skills||[])await conn.execute('INSERT IGNORE INTO employment_skills(employment_id,skill) VALUES(?,?)',[r.insertId,s]);
   for(const b of j.benefits||[])await conn.execute('INSERT IGNORE INTO employment_benefits(employment_id,benefit) VALUES(?,?)',[r.insertId,b]);
  }
  await conn.commit();res.json({message:'Profile and employment details updated.'});
 }catch(e){await conn.rollback();await removeTemp(files);throw e;}finally{conn.release();}
});
