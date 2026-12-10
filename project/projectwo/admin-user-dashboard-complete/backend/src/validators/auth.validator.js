const Joi = require("joi");
module.exports = {
  loginSchema: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(2).max(128).required(),
  }),
};
