const router=require('express').Router(),c=require('../controllers/userController');
const {authenticate,authorize}=require('../middleware/auth');
const {upload}=require('../middleware/upload'),validate=require('../middleware/validate'),Joi=require('joi');
const profileSchema=Joi.object({
 name:Joi.string().trim().min(2).max(120).required(),dateOfBirth:Joi.date().iso().allow('',null),
 gender:Joi.string().valid('male','female','other').allow('',null),about:Joi.string().max(3000).allow('',null),
 countryId:Joi.number().integer().allow('',null),stateId:Joi.number().integer().allow('',null),cityId:Joi.number().integer().allow('',null),
 hobbies:Joi.alternatives().try(Joi.array(),Joi.string()).default('[]'),
 skills:Joi.alternatives().try(Joi.array(),Joi.string()).default('[]'),
 employment:Joi.alternatives().try(Joi.array(),Joi.string()).default('[]')
});
router.use(authenticate,authorize('user'));
router.get('/dashboard',c.dashboard);
router.get('/profile',c.profile);
router.put('/profile',upload.any(),validate(profileSchema),c.update);
module.exports=router;
