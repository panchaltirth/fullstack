import Joi from 'joi';

export const userSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({ 'string.empty': 'Name is required' }),
  email: Joi.string().email({ tlds: false }).required().messages({ 'string.email': 'Enter a valid email' }),
  password: Joi.string().min(6).allow(''),
  age: Joi.number().integer().min(1).max(120).required(),
  gender: Joi.string().valid('male','female','other').required(),
  country: Joi.string().required(),
  skills: Joi.array().items(Joi.string()).default([]),
  languages: Joi.array().items(Joi.string()).default([]),
  bio: Joi.string().allow(''), date: Joi.string().allow(''), employmentStatus: Joi.string().valid('student','employed','freelancer','unemployed').required(), companyName: Joi.string().allow(''),
  experiences: Joi.array().items(Joi.object({
    name: Joi.string().trim().required(), gender: Joi.string().valid('male','female','other').required(),
    languages: Joi.array().items(Joi.string()), skills: Joi.array().items(Joi.string()), date: Joi.string().allow('')
  }))
});
