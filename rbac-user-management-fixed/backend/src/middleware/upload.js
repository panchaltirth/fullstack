const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dir = path.join(__dirname,'../../private_uploads');
fs.mkdirSync(dir,{recursive:true});

const allowed = new Set([
 'image/jpeg','image/png','image/webp','application/pdf',
 'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);
const storage = multer.diskStorage({
 destination:(req,file,cb)=>cb(null,dir),
 filename:(req,file,cb)=>cb(null,crypto.randomBytes(24).toString('hex'))
});
const upload = multer({
 storage, limits:{fileSize:5*1024*1024,files:12,fields:50},
 fileFilter:(req,file,cb)=>{
   if(!allowed.has(file.mimetype)) return cb(new Error('Only JPG, PNG, WEBP, PDF, DOC and DOCX files are accepted.'));
   if(file.fieldname==='profilePhoto' && !file.mimetype.startsWith('image/')) return cb(new Error('Profile photo must be an image.'));
   if(file.fieldname.startsWith('employmentLogo_') && !file.mimetype.startsWith('image/')) return cb(new Error('Company logo must be an image.'));
   cb(null,true);
 }
});
module.exports = {upload,dir};
