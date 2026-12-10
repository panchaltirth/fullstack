const pool=require('../config/db');const fs=require('fs');const path=require('path');
const asyncHandler=require('../utils/asyncHandler');const {dir}=require('../middleware/upload');
exports.download=asyncHandler(async(req,res)=>{
 const [rows]=await pool.execute(
  `SELECT id,owner_user_id,storage_name,original_name,mime_type FROM stored_files WHERE id=?`,[req.params.id]);
 const f=rows[0];if(!f)return res.status(404).json({message:'File not found.'});
 if(req.user.role!=='admin'&&String(req.user.id)!==String(f.owner_user_id))return res.status(403).json({message:'You cannot access this file.'});
 const filePath=path.join(dir,f.storage_name);
 if(!fs.existsSync(filePath))return res.status(404).json({message:'Stored file is missing.'});
 res.setHeader('Content-Type',f.mime_type);
 res.setHeader('Content-Disposition',`inline; filename*=UTF-8''${encodeURIComponent(path.basename(f.original_name))}`);
 res.sendFile(filePath);
});
