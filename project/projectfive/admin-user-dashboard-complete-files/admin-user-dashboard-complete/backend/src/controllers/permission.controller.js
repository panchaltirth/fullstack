const repo=require("../repositories/user.repository");exports.getPermissions=async(_,res,next)=>{try{res.json({success:true,data:await repo.findAllPermissions()})}catch(e){next(e)}};
