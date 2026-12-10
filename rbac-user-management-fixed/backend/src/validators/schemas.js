const Joi = require("joi");
const id = Joi.number().integer().positive().allow("", null);
const list = Joi.alternatives()
  .try(Joi.array().items(Joi.string().max(100)), Joi.string())
  .default("[]");
const login = Joi.object({
  email: Joi.string().email().max(190).required(),
  password: Joi.string().min(8).max(100).required(),
});
const user = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().email().max(190).required(),
  password: Joi.string().min(8).max(100).allow("", null),
  dateOfBirth: Joi.date().iso().allow("", null),
  gender: Joi.string().valid("male", "female", "other").allow("", null),
  about: Joi.string().max(3000).allow("", null),
  countryId: id,
  stateId: id,
  cityId: id,
  hobbies: list,
  skills: list,
  employment: Joi.alternatives().try(Joi.array(), Joi.string()).default("[]"),
});
const forgot = Joi.object({ email: Joi.string().email().required() });
const otp = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required(),
});
const reset = otp.keys({
  newPassword: Joi.string().min(8).max(100).required(),
});
const query = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().max(100).allow("").default(""),
  sortBy: Joi.string()
    .valid("name", "dateOfBirth", "email", "gender", "createdAt")
    .default("createdAt"),
  sortOrder: Joi.string().valid("ASC", "DESC", "asc", "desc").default("DESC"),
  gender: Joi.string().valid("male", "female", "other").allow(""),
  countryId: id,
  stateId: id,
  cityId: id,
});
module.exports = { login, user, forgot, otp, reset, query };
