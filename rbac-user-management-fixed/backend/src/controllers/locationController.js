const pool=require('../config/db');const asyncHandler=require('../utils/asyncHandler');
exports.countries=asyncHandler(async(req,res)=>{const [r]=await pool.execute('SELECT id,name FROM countries ORDER BY name');res.json({data:r});});
exports.states=asyncHandler(async(req,res)=>{const [r]=await pool.execute('SELECT id,name FROM states WHERE country_id=? ORDER BY name',[req.params.countryId]);res.json({data:r});});
exports.cities=asyncHandler(async(req,res)=>{const [r]=await pool.execute('SELECT id,name FROM cities WHERE state_id=? ORDER BY name',[req.params.stateId]);res.json({data:r});});
