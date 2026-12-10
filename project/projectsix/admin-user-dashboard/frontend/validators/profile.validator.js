import Joi from "joi";

const profileSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string().trim().email().max(255).required(),

  phone: Joi.string().trim().max(30).allow("").default(""),

  department: Joi.string().trim().max(100).allow("").default(""),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER").allow("").default(""),

  dob: Joi.date().iso().allow("").default(""),

  employmentType: Joi.string()
    .valid("FULL_TIME", "PART_TIME", "CONTRACT", "INTERN")
    .required(),

  contractStartDate: Joi.when("employmentType", {
    is: "CONTRACT",

    then: Joi.date().iso().required(),

    otherwise: Joi.date().iso().allow("").default(""),
  }),

  contractEndDate: Joi.when("employmentType", {
    is: "CONTRACT",

    then: Joi.date().iso().greater(Joi.ref("contractStartDate")).required(),

    otherwise: Joi.date().iso().allow("").default(""),
  }),

  version: Joi.number().integer().min(1).required(),
}).unknown(false);

export function validateUpdateProfile(data) {
  return profileSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });
}

export default profileSchema;
