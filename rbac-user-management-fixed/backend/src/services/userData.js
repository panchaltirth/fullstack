const pool=require('../config/db');

const parse=(v,fallback=[])=>{
 if(Array.isArray(v))return v;
 if(!v)return fallback;
 try{return JSON.parse(v)}catch{return fallback}
};

async function replaceRelations(conn,userId,body,files,ownerId){
 const hobbies=parse(body.hobbies), skills=parse(body.skills), jobs=parse(body.employment);
 await conn.execute('DELETE FROM user_hobbies WHERE user_id=?',[userId]);
 await conn.execute('DELETE FROM user_skills WHERE user_id=?',[userId]);
 for(const h of hobbies) await conn.execute('INSERT IGNORE INTO user_hobbies(user_id,hobby) VALUES(?,?)',[userId,h]);
 for(const s of skills) await conn.execute('INSERT IGNORE INTO user_skills(user_id,skill) VALUES(?,?)',[userId,s]);

 // Uploaded user documents are appended; old documents are not silently removed.
 for(const file of files.filter(f=>f.fieldname==='documents')){
   const [fr]=await conn.execute(
    'INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
    [ownerId,file.filename,file.originalname,file.mimetype,file.size,'document']
   );
   await conn.execute('INSERT INTO user_documents(user_id,file_id) VALUES(?,?)',[userId,fr.insertId]);
 }
 await conn.execute('DELETE FROM employment_details WHERE user_id=?',[userId]);
 for(let i=0;i<jobs.length;i++){
   const j=jobs[i];
   if(!j.companyName&&!j.jobTitle)continue;
   if(!j.companyName||!j.jobTitle)throw Object.assign(new Error('Every employment entry needs company name and job title.'),{status:400});
   const logo=files.find(f=>f.fieldname===`employmentLogo_${i}`);
   let logoId=null;
   if(logo){
    const [fr]=await conn.execute(
     'INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
     [ownerId,logo.filename,logo.originalname,logo.mimetype,logo.size,'employment_logo']
    );logoId=fr.insertId;
   }
   const [jr]=await conn.execute(
    `INSERT INTO employment_details(user_id,company_name,job_title,employment_type,currently_working,work_mode,experience_level,description,company_logo_file_id)
     VALUES(?,?,?,?,?,?,?,?,?)`,
    [userId,j.companyName,j.jobTitle,j.employmentType||null,!!j.currentlyWorking,j.workMode||null,j.experienceLevel||null,j.description||null,logoId]
   );
   for(const s of j.skills||[])await conn.execute('INSERT IGNORE INTO employment_skills(employment_id,skill) VALUES(?,?)',[jr.insertId,s]);
   for(const b of j.benefits||[])await conn.execute('INSERT IGNORE INTO employment_benefits(employment_id,benefit) VALUES(?,?)',[jr.insertId,b]);
 }
}

async function details(userId){
 const [rows]=await pool.execute(
 `SELECT u.id,u.name,u.date_of_birth,u.email,u.role,u.gender,u.about,u.is_active,
  u.country_id,u.state_id,u.city_id,c.name country,s.name state,ci.name city,
  pf.id profileFileId,pf.original_name profileOriginalName
  FROM users u LEFT JOIN countries c ON c.id=u.country_id
  LEFT JOIN states s ON s.id=u.state_id LEFT JOIN cities ci ON ci.id=u.city_id
  LEFT JOIN stored_files pf ON pf.id=u.profile_photo_file_id WHERE u.id=?`,[userId]);
 if(!rows.length)return null;
 const u=rows[0];
 if(u.profileFileId)u.profilePhotoUrl=`/api/files/${u.profileFileId}`;
 const [h]=await pool.execute('SELECT hobby FROM user_hobbies WHERE user_id=?',[userId]);
 const [s]=await pool.execute('SELECT skill FROM user_skills WHERE user_id=?',[userId]);
 const [d]=await pool.execute(
  `SELECT f.id,f.original_name,f.mime_type FROM user_documents ud JOIN stored_files f ON f.id=ud.file_id WHERE ud.user_id=?`,[userId]);
 const [jobs]=await pool.execute(
  `SELECT e.*,f.id logoFileId FROM employment_details e LEFT JOIN stored_files f ON f.id=e.company_logo_file_id WHERE e.user_id=? ORDER BY e.id`,[userId]);
 for(const j of jobs){
  const [js]=await pool.execute('SELECT skill FROM employment_skills WHERE employment_id=?',[j.id]);
  const [jb]=await pool.execute('SELECT benefit FROM employment_benefits WHERE employment_id=?',[j.id]);
  j.skills=js.map(x=>x.skill);j.benefits=jb.map(x=>x.benefit);
  if(j.logoFileId)j.companyLogoUrl=`/api/files/${j.logoFileId}`;
 }
 u.hobbies=h.map(x=>x.hobby);u.skills=s.map(x=>x.skill);u.documents=d.map(x=>({...x,url:`/api/files/${x.id}`}));u.employment=jobs;
 return u;
}
module.exports={parse,replaceRelations,details};
