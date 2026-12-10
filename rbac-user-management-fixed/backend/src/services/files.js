const pool=require('../config/db');
const fs=require('fs/promises');
const path=require('path');
const {dir}=require('../middleware/upload');

async function saveFile(connection,file,ownerId,purpose){
 if(!file)return null;
 const [r]=await connection.execute(
  'INSERT INTO stored_files(owner_user_id,storage_name,original_name,mime_type,size_bytes,purpose) VALUES(?,?,?,?,?,?)',
  [ownerId,file.filename,path.basename(file.originalname),file.mimetype,file.size,purpose]
 );
 return r.insertId;
}
async function removeTemp(files){
 for(const f of files||[]) await fs.unlink(f.path).catch(()=>{});
}
module.exports={saveFile,removeTemp,dir};
