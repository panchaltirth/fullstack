import Joi from "joi";

const commonFields = {
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string().trim().email().max(255).required(),

  phone: Joi.string().trim().max(30).allow("").default(""),

  role: Joi.string().valid("ADMIN", "USER").required(),

  status: Joi.string().valid("ACTIVE", "INACTIVE").required(),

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
};

export const createUserSchema = Joi.object({
  ...commonFields,

  password: Joi.string().min(8).max(128).required(),
});

export const updateUserSchema = Joi.object({
  ...commonFields,

  version: Joi.number().integer().min(1).required(),
});

export function validateCreateUser(data) {
  const { error, value } = createUserSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  return formatValidationResult(error, value);
}

export function validateUpdateUser(data) {
  const { error, value } = updateUserSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  return formatValidationResult(error, value);
}

function formatValidationResult(error, value) {
  if (!error) {
    return {
      value,
      errors: {},
    };
  }

  const errors = {};

  error.details.forEach((detail) => {
    const field = detail.path[0];

    if (!errors[field]) {
      errors[field] = detail.message;
    }
  });

  return {
    value,
    errors,
  };
}
