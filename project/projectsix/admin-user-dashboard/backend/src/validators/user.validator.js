const Joi = require("joi");

const commonFields = {
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string().trim().email().max(255).required(),

  phone: Joi.string().trim().max(30).allow("").default(""),

  role: Joi.string().valid("ADMIN", "USER").required(),

  status: Joi.string().valid("ACTIVE", "INACTIVE").required(),

  department: Joi.string().trim().max(100).allow("").default(""),

  gender: Joi.string()
    .valid("MALE", "FEMALE", "OTHER")
    .allow("")
    .default(""),

  dob: Joi.date()
    .iso()
    .allow("")
    .default(""),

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
    then: Joi.date()
      .iso()
      .greater(Joi.ref("contractStartDate"))
      .required(),

    otherwise: Joi.date().iso().allow("").default(""),
  }),

  // Dynamic multi-select
  skills: Joi.array()
    .items(
      Joi.string()
        .trim()
        .min(1)
        .max(100)
    )
    .max(20)
    .unique()
    .default([]),

  // Checkbox group
  permissionIds: Joi.array()
    .items(
      Joi.number()
        .integer()
        .positive()
    )
    .max(100)
    .unique()
    .default([]),
};

const createUserSchema = Joi.object({
  ...commonFields,

  password: Joi.string()
    .min(8)
    .max(128)
    .required(),
});

const updateUserSchema = Joi.object({
  ...commonFields,

  version: Joi.number()
    .integer()
    .min(1)
    .required(),
});

const userIdSchema = Joi.object({
  id: Joi.number()
    .integer()
    .positive()
    .required(),
});

const userListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  search: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .default(""),

  role: Joi.string()
    .valid("ADMIN", "USER")
    .allow("")
    .default(""),

  status: Joi.string()
    .valid("ACTIVE", "INACTIVE")
    .allow("")
    .default(""),

  department: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .default(""),

  sortBy: Joi.string()
    .valid(
      "id",
      "firstName",
      "lastName",
      "email",
      "role",
      "status",
      "department",
      "createdAt"
    )
    .default("createdAt"),

  sortOrder: Joi.string()
    .valid("asc", "desc")
    .default("desc"),
});

const bulkDeleteUsersSchema = Joi.object({
  userIds: Joi.array()
    .items(
      Joi.number()
        .integer()
        .positive()
    )
    .min(1)
    .max(100)
    .unique()
    .required(),
});

function validateCreateUser(data) {
  return createUserSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });
}

function validateUpdateUser(data) {
  return updateUserSchema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });
}

module.exports = {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  userListQuerySchema,
  bulkDeleteUsersSchema,
  validateCreateUser,
  validateUpdateUser,
};