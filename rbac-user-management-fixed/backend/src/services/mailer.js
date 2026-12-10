const nodemailer=require('nodemailer');
async function sendOtp(email,code){
 if(!process.env.SMTP_HOST||!process.env.SMTP_USER){
   if(process.env.NODE_ENV!=='production') console.log(`[LOCAL OTP for ${email}] ${code}`);
   return;
 }
 const transporter=nodemailer.createTransport({
   host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),
   secure:process.env.SMTP_SECURE==='true',
   auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}
 });
 await transporter.sendMail({
   from:process.env.SMTP_FROM,to:email,subject:'Password reset verification code',
   text:`Your password reset code is ${code}. It expires in 10 minutes. Do not share it.`
 });
}
module.exports={sendOtp};
