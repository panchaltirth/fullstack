const Joi = require("joi");

const phoneNumberSchema = Joi.object({
  number: Joi.string().trim().max(30).allow("").required(),

  type: Joi.string().valid("MOBILE", "HOME", "WORK").required(),
});

const addressSchema = Joi.object({
  street: Joi.string().trim().max(255).allow("").default(""),

  city: Joi.string().trim().max(100).allow("").default(""),

  state: Joi.string().trim().max(100).allow("").default(""),

  pincode: Joi.string().trim().max(20).allow("").default(""),
});

const experienceSchema = Joi.object({
  company: Joi.string().trim().max(150).allow("").default(""),

  position: Joi.string().trim().max(150).allow("").default(""),

  startDate: Joi.string().allow("").default(""),

  endDate: Joi.string().allow("").default(""),

  technologies: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(30)
    .unique()
    .default([]),
});

const common = {
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string()
    .trim()
    .email({
      tlds: {
        allow: false,
      },
    })
    .max(255)
    .required(),

  phone: Joi.string().trim().max(30).allow("").default(""),

  department: Joi.string().trim().max(100).allow("").default(""),

  role: Joi.string().valid("ADMIN", "USER").required(),

  status: Joi.string().valid("ACTIVE", "INACTIVE").required(),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER").allow("").default(""),

  dob: Joi.string().allow("").default(""),

  employmentType: Joi.string()
    .valid("FULL_TIME", "PART_TIME", "CONTRACT", "INTERN")
    .required(),

  contractStartDate: Joi.when("employmentType", {
    is: "CONTRACT",

    then: Joi.string().required(),

    otherwise: Joi.string().allow("").default(""),
  }),

  contractEndDate: Joi.when("employmentType", {
    is: "CONTRACT",

    then: Joi.string().required(),

    otherwise: Joi.string().allow("").default(""),
  }),

  skills: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(30)
    .unique()
    .default([]),

  hobbies: Joi.array()
    .items(Joi.string().trim().min(1).max(100))
    .max(30)
    .unique()
    .default([]),

  permissionIds: Joi.array()
    .items(Joi.number().integer().positive())
    .max(100)
    .unique()
    .default([]),

  phoneNumbers: Joi.array().items(phoneNumberSchema).max(20).default([]),

  addresses: Joi.array().items(addressSchema).max(20).default([]),

  experience: Joi.array().items(experienceSchema).max(20).default([]),
};

const createUserSchema = Joi.object({
  ...common,

  password: Joi.string().min(8).max(128).required(),
});

const updateUserSchema = Joi.object({
  ...common,

  version: Joi.number().integer().min(1).required(),
});

const userIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const userFileParamsSchema = Joi.object({
  id: Joi.number().integer().positive().required(),

  type: Joi.string().valid("avatar", "gallery").required(),

  index: Joi.when("type", {
    is: "gallery",

    then: Joi.number().integer().min(0).required(),

    otherwise: Joi.any().strip(),
  }),
});

const userListQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(100).default(10),

  search: Joi.string().trim().allow("").default(""),

  role: Joi.string().valid("ADMIN", "USER").allow("").default(""),

  status: Joi.string().valid("ACTIVE", "INACTIVE").allow("").default(""),

  department: Joi.string().trim().allow("").default(""),

  sortBy: Joi.string()
    .valid(
      "id",
      "firstName",
      "lastName",
      "email",
      "role",
      "status",
      "department",
      "createdAt",
    )
    .default("createdAt"),

  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
});

const bulkDeleteUsersSchema = Joi.object({
  userIds: Joi.array()
    .items(Joi.number().integer().positive())
    .min(1)
    .max(100)
    .unique()
    .required(),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  userFileParamsSchema,
  userListQuerySchema,
  bulkDeleteUsersSchema,
};
