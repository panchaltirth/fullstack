function notFound(req,res){res.status(404).json({message:'API route not found.'});}
function errorHandler(err,req,res,next) {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({message:'Each file must be 5 MB or smaller.'});
  if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({message:'Too many uploaded files.'});
  if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({message:'Unexpected file field.'});
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({message:'Email or unique value already exists.'});
  if (err.isJoi) return res.status(400).json({message:err.details.map(x=>x.message).join(', ')});
  const status = err.status || 500;
  res.status(status).json({message:status===500?'Internal server error.':err.message});
}
module.exports = {notFound,errorHandler};
