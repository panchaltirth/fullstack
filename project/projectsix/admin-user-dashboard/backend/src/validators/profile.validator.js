const Joi = require("joi");

const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string().email().required(),

  phone: Joi.string().trim().max(30).allow("", null),

  department: Joi.string().trim().max(100).allow("", null),

  gender: Joi.string().trim().max(50).allow("", null),

  dob: Joi.date().iso().allow("", null),

  employmentType: Joi.string()
    .valid("FULL_TIME", "PART_TIME", "CONTRACT", "INTERN")
    .allow(null),

  contractStartDate: Joi.date().iso().allow("", null),

  contractEndDate: Joi.date().iso().allow("", null),

  version: Joi.number().integer().min(1).required(),
}).unknown(false);

module.exports = {
  updateProfileSchema,
};
