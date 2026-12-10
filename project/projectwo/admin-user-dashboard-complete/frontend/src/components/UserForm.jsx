import { useEffect, useRef, useState } from "react";

import { useFieldArray, useForm, Controller } from "react-hook-form";

import Select from "react-select";

import Joi from "joi";

import {
  createUser,
  updateUser,
  viewUserAvatar,
  viewUserGalleryFile,
  deleteUserAvatar,
  deleteUserGalleryFile,
} from "../services/user.service";

/* -------------------------------------------------------------------------- */

/* OPTIONS                                                                    */

/* -------------------------------------------------------------------------- */

const skillOptions = [
  { value: "React", label: "React" },

  { value: "Node.js", label: "Node.js" },

  { value: "Express", label: "Express" },

  { value: "MySQL", label: "MySQL" },

  { value: "Docker", label: "Docker" },

  { value: "AWS", label: "AWS" },

  { value: "Redis", label: "Redis" },

  { value: "Kafka", label: "Kafka" },
];

const hobbyOptions = [
  "Reading",

  "Gaming",

  "Travelling",

  "Photography",

  "Music",

  "Sports",

  "Cooking",

  "Movies",

  "Coding",

  "Fitness",
];

const emptyPhone = {
  number: "",

  type: "MOBILE",
};

const emptyAddress = {
  street: "",

  city: "",

  state: "",

  pincode: "",
};

const emptyExperience = {
  company: "",

  position: "",

  startDate: "",

  endDate: "",

  technologies: [],
};

const defaultValues = {
  firstName: "",

  lastName: "",

  email: "",

  phone: "",

  department: "",

  password: "",

  role: "USER",

  status: "ACTIVE",

  gender: "",

  dob: "",

  employmentType: "FULL_TIME",

  contractStartDate: "",

  contractEndDate: "",

  skills: [],

  hobbies: [],

  phoneNumbers: [{ ...emptyPhone }],

  addresses: [{ ...emptyAddress }],

  experience: [{ ...emptyExperience }],
};

/* -------------------------------------------------------------------------- */

/* JOI VALIDATION                                                             */

/* -------------------------------------------------------------------------- */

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

const commonSchema = {
  firstName: Joi.string().trim().min(2).max(100).required(),

  lastName: Joi.string().trim().min(2).max(100).required(),

  email: Joi.string()

    .trim()

    .email({ tlds: { allow: false } })

    .max(255)

    .required(),

  phone: Joi.string().trim().max(30).allow("").default(""),

  department: Joi.string().trim().max(100).allow("").default(""),

  dob: Joi.string().allow("").default(""),

  role: Joi.string().valid("ADMIN", "USER").required(),

  status: Joi.string().valid("ACTIVE", "INACTIVE").required(),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER").allow("").default(""),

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

    .max(20)

    .unique()

    .default([]),

  hobbies: Joi.array()

    .items(Joi.string().trim().min(1).max(100))

    .max(30)

    .unique()

    .default([]),

  phoneNumbers: Joi.array().items(phoneNumberSchema).max(20).default([]),

  addresses: Joi.array().items(addressSchema).max(20).default([]),

  experience: Joi.array().items(experienceSchema).max(20).default([]),
};

const createSchema = Joi.object({
  ...commonSchema,

  password: Joi.string().min(8).max(128).required(),
});

const updateSchema = Joi.object({
  ...commonSchema,

  version: Joi.number().integer().min(1).required(),
});

/* -------------------------------------------------------------------------- */

/* FILE VALIDATION                                                            */

/* -------------------------------------------------------------------------- */

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const MAX_GALLERY_FILES = 10;

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function validateImageFile(file) {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Only JPG, JPEG and WEBP images are allowed";
  }

  if (file.size > MAX_FILE_SIZE) {
    return `${file.name} is larger than 5 MB`;
  }

  return null;
}

/* -------------------------------------------------------------------------- */

/* HELPERS                                                                    */

/* -------------------------------------------------------------------------- */

function normalizeDate(value) {
  if (!value) return "";

  return String(value).slice(0, 10);
}

function normalizeArray(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
}

function getFileName(storedPath) {
  if (!storedPath) return "";

  return String(storedPath).split("/").pop();
}

/* -------------------------------------------------------------------------- */

/* COMPONENT                                                                  */

/* -------------------------------------------------------------------------- */

export default function UserForm({
  mode = "create",

  initial,

  onSuccess,

  onCancel,
}) {
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [currentVersion, setCurrentVersion] = useState(
    initial?.version ?? null,
  );

  const [avatarFile, setAvatarFile] = useState(null);

  const [galleryFiles, setGalleryFiles] = useState([]);

  /**

*&#xA0;  \* Existing files are stored directly in users table:*

*&#xA0;  \**

*&#xA0;  \* avatar  -> string*

*&#xA0;  \* gallery -> JSON array*

*&#xA0;  */

  const [existingAvatar, setExistingAvatar] = useState(null);

  const [existingGallery, setExistingGallery] = useState([]);

  const avatarInputRef = useRef(null);

  const galleryInputRef = useRef(null);

  const { register, control, handleSubmit, watch, reset, setValue } = useForm({
    defaultValues,
  });

  /* ------------------------------------------------------------------------ */

  /* DYNAMIC PHONE NUMBERS                                                    */

  /* ------------------------------------------------------------------------ */

  const {
    fields: phoneFields,

    append: appendPhone,

    remove: removePhone,

    replace: replacePhones,
  } = useFieldArray({
    control,

    name: "phoneNumbers",
  });

  /* ------------------------------------------------------------------------ */

  /* DYNAMIC ADDRESSES                                                        */

  /* ------------------------------------------------------------------------ */

  const {
    fields: addressFields,

    append: appendAddress,

    remove: removeAddress,

    replace: replaceAddresses,
  } = useFieldArray({
    control,

    name: "addresses",
  });

  /* ------------------------------------------------------------------------ */

  /* DYNAMIC EXPERIENCE                                                       */

  /* ------------------------------------------------------------------------ */

  const {
    fields: experienceFields,

    append: appendExperience,

    remove: removeExperience,

    replace: replaceExperience,
  } = useFieldArray({
    control,

    name: "experience",
  });

  /* ------------------------------------------------------------------------ */

  /* WATCH                                                                    */

  /* ------------------------------------------------------------------------ */

  const employmentType = watch("employmentType");

  const selectedHobbies = watch("hobbies") || [];

  /* ------------------------------------------------------------------------ */

  /* LOAD EDIT DATA                                                           */

  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (!initial) {
      const createValues = {
        ...defaultValues,

        phoneNumbers: [
          {
            ...emptyPhone,
          },
        ],

        addresses: [
          {
            ...emptyAddress,
          },
        ],

        experience: [
          {
            ...emptyExperience,
          },
        ],

        hobbies: [],
      };

      reset(createValues);

      replacePhones(createValues.phoneNumbers);

      replaceAddresses(createValues.addresses);

      replaceExperience(createValues.experience);

      setExistingAvatar(null);

      setExistingGallery([]);
      setCurrentVersion(null);

      setAvatarFile(null);

      setGalleryFiles([]);

      return;
    }

    /**

*&#xA0;    \* IMPORTANT:*

*&#xA0;    \**

*&#xA0;    \* Backend sends:*

*&#xA0;    \**

*&#xA0;    \* firstName*

*&#xA0;    \* lastName*

*&#xA0;    \* email*

*&#xA0;    \* phone*

*&#xA0;    \* department*

*&#xA0;    \* role*

*&#xA0;    \* status*

*&#xA0;    \* gender*

*&#xA0;    \* dob*

*&#xA0;    \* employmentType*

*&#xA0;    \* contractStartDate*

*&#xA0;    \* contractEndDate*

*&#xA0;    \* skills*

*&#xA0;    \* hobbies*

*&#xA0;    \* phoneNumbers*

*&#xA0;    \* addresses*

*&#xA0;    \* experience*

*&#xA0;    \* version*

*&#xA0;    \* avatar*

*&#xA0;    \* gallery*

*&#xA0;    */

    const phones = normalizeArray(initial.phoneNumbers);

    const addresses = normalizeArray(initial.addresses);

    const experiences = normalizeArray(initial.experience);

    const skills = normalizeArray(initial.skills);

    const hobbies = normalizeArray(initial.hobbies);

    const gallery = normalizeArray(initial.gallery);

    const editValues = {
      firstName: initial.firstName || "",

      lastName: initial.lastName || "",

      email: initial.email || "",

      phone: initial.phone || "",

      /**

*&#xA0;      \* THIS fixes Department.*

*&#xA0;      */

      department: initial.department || "",

      password: "",

      role: initial.role || "USER",

      status: initial.status || "ACTIVE",

      gender: initial.gender || "",

      dob: normalizeDate(initial.dob),

      employmentType: initial.employmentType || "FULL_TIME",

      contractStartDate: normalizeDate(initial.contractStartDate),

      contractEndDate: normalizeDate(initial.contractEndDate),

      skills,

      hobbies,

      phoneNumbers:
        phones.length > 0
          ? phones.map((item) => ({
              number: item.number || "",

              type: item.type || "MOBILE",
            }))
          : [{ ...emptyPhone }],

      addresses:
        addresses.length > 0
          ? addresses.map((item) => ({
              street: item.street || "",

              city: item.city || "",

              state: item.state || "",

              pincode: item.pincode || "",
            }))
          : [{ ...emptyAddress }],

      experience:
        experiences.length > 0
          ? experiences.map((item) => ({
              company: item.company || "",

              position: item.position || "",

              startDate: normalizeDate(item.startDate),

              endDate: normalizeDate(item.endDate),

              technologies: normalizeArray(item.technologies),
            }))
          : [{ ...emptyExperience }],
    };

    /**

*&#xA0;    \* Reset normal fields.*

*&#xA0;    */

    reset(editValues);

    /**

*&#xA0;    \* Explicitly replace Field Arrays.*

*&#xA0;    \**

*&#xA0;    \* This guarantees that dynamic fields are*

*&#xA0;    \* rendered with existing values in edit mode.*

*&#xA0;    */

    replacePhones(editValues.phoneNumbers);

    replaceAddresses(editValues.addresses);

    replaceExperience(editValues.experience);

    /**

*&#xA0;    \* Existing files.*

*&#xA0;    */

    setExistingAvatar(initial.avatar || null);

    setExistingGallery(gallery);
    setCurrentVersion(initial.version ?? null);

    /**

*&#xA0;    \* Clear newly selected browser files*

*&#xA0;    \* whenever another user is loaded.*

*&#xA0;    */

    setAvatarFile(null);

    setGalleryFiles([]);

    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }, [initial, reset, replacePhones, replaceAddresses, replaceExperience]);

  /* ------------------------------------------------------------------------ */

  /* CONTRACT DATES                                                           */

  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    /**

*&#xA0;    \* If user changes CONTRACT -> FULL_TIME etc.,*

*&#xA0;    \* contract dates should be cleared.*

*&#xA0;    */

    if (employmentType !== "CONTRACT") {
      setValue("contractStartDate", "");

      setValue("contractEndDate", "");
    }
  }, [employmentType, setValue]);

  /* ------------------------------------------------------------------------ */

  /* HOBBIES                                                                  */

  /* ------------------------------------------------------------------------ */

  function toggleHobby(hobby) {
    const current = watch("hobbies") || [];

    if (current.includes(hobby)) {
      setValue(
        "hobbies",

        current.filter((item) => item !== hobby),

        {
          shouldDirty: true,
        },
      );

      return;
    }

    setValue("hobbies", [...current, hobby], {
      shouldDirty: true,
    });
  }

  /* ------------------------------------------------------------------------ */

  /* AVATAR CHANGE                                                            */

  /* ------------------------------------------------------------------------ */

  function handleAvatarChange(event) {
    const file = event.target.files?.[0] || null;

    if (!file) {
      setAvatarFile(null);

      return;
    }

    const fileError = validateImageFile(file);

    if (fileError) {
      setError(fileError);

      event.target.value = "";

      setAvatarFile(null);

      return;
    }

    setError("");

    setAvatarFile(file);
  }

  /* ------------------------------------------------------------------------ */

  /* GALLERY CHANGE                                                           */

  /* ------------------------------------------------------------------------ */

  function handleGalleryChange(event) {
    const selected = Array.from(event.target.files || []);

    if (!selected.length) {
      return;
    }

    for (const file of selected) {
      const fileError = validateImageFile(file);

      if (fileError) {
        setError(fileError);

        event.target.value = "";

        return;
      }
    }

    const combined = [...galleryFiles, ...selected];

    const uniqueFiles = combined.filter(
      (file, index, files) =>
        files.findIndex(
          (candidate) =>
            candidate.name === file.name &&
            candidate.size === file.size &&
            candidate.lastModified === file.lastModified,
        ) === index,
    );

    if (uniqueFiles.length > MAX_GALLERY_FILES) {
      setError(
        `You can select a maximum of ${MAX_GALLERY_FILES} gallery images`,
      );

      event.target.value = "";

      return;
    }

    setError("");

    setGalleryFiles(uniqueFiles);

    /**

*&#xA0;    \* Allows selecting same file again later.*

*&#xA0;    */

    event.target.value = "";
  }

  /* ------------------------------------------------------------------------ */

  /* CLEAR NEW AVATAR                                                         */

  /* ------------------------------------------------------------------------ */

  function clearAvatarSelection() {
    setAvatarFile(null);

    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  }

  /* ------------------------------------------------------------------------ */

  /* CLEAR NEW GALLERY                                                        */

  /* ------------------------------------------------------------------------ */

  function clearGallerySelection() {
    setGalleryFiles([]);

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  /* ------------------------------------------------------------------------ */

  /* CLEAR ALL NEW FILES                                                      */

  /* ------------------------------------------------------------------------ */

  function clearAllSelectedFiles() {
    clearAvatarSelection();

    clearGallerySelection();
  }

  /* ------------------------------------------------------------------------ */

  /* REMOVE SELECTED NEW GALLERY FILE                                        */

  /* ------------------------------------------------------------------------ */

  function removeSelectedGalleryFile(index) {
    setGalleryFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index),
    );
  }

  /* ------------------------------------------------------------------------ */

  /* OPEN EXISTING AVATAR                                                     */

  /* ------------------------------------------------------------------------ */

  async function openExistingAvatar() {
    if (!initial?.id || !existingAvatar) {
      return;
    }

    const popup = window.open("about:blank", "_blank");

    try {
      const response = await viewUserAvatar(initial.id);

      const url = URL.createObjectURL(response.data);

      if (popup) {
        popup.location.href = url;
      } else {
        window.open(url, "_blank");
      }

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 60_000);
    } catch (requestError) {
      if (popup) {
        popup.close();
      }

      setError(requestError.response?.data?.message || "Failed to open avatar");
    }
  }

  /* ------------------------------------------------------------------------ */

  /* OPEN EXISTING GALLERY                                                    */

  /* ------------------------------------------------------------------------ */

  async function openExistingGallery(index) {
    if (!initial?.id) {
      return;
    }

    const popup = window.open("about:blank", "_blank");

    try {
      const response = await viewUserGalleryFile(initial.id, index);

      const url = URL.createObjectURL(response.data);

      if (popup) {
        popup.location.href = url;
      } else {
        window.open(url, "_blank");
      }

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 60_000);
    } catch (requestError) {
      if (popup) {
        popup.close();
      }

      setError(
        requestError.response?.data?.message || "Failed to open gallery image",
      );
    }
  }

  /* ------------------------------------------------------------------------ */

  /* REMOVE EXISTING AVATAR                                                   */

  /* ------------------------------------------------------------------------ */

  async function removeExistingAvatar() {
    if (!initial?.id || !existingAvatar) {
      return;
    }

    const confirmed = window.confirm("Remove the existing avatar?");

    if (!confirmed) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await deleteUserAvatar(initial.id);

      setExistingAvatar(null);

      // DELETE increments DB version, so keep frontend version in sync.
      setCurrentVersion((version) => version + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Failed to remove avatar",
      );
    } finally {
      setBusy(false);
    }
  }

  /* ------------------------------------------------------------------------ */

  /* REMOVE EXISTING GALLERY                                                  */

  /* ------------------------------------------------------------------------ */

  async function removeExistingGallery(index) {
    if (!initial?.id) {
      return;
    }

    const confirmed = window.confirm("Remove this existing gallery image?");

    if (!confirmed) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await deleteUserGalleryFile(initial.id, index);

      setExistingGallery((current) =>
        current.filter((_, itemIndex) => itemIndex !== index),
      );

      // DELETE increments DB version, so keep frontend version in sync.
      setCurrentVersion((version) => version + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Failed to remove gallery image",
      );
    } finally {
      setBusy(false);
    }
  }

  /* ------------------------------------------------------------------------ */

  /* REMOVE ALL EXISTING FILES                                                */

  /* ------------------------------------------------------------------------ */

  async function removeAllExistingFiles() {
    if (!initial?.id) {
      return;
    }

    if (!existingAvatar && existingGallery.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      "Remove ALL existing avatar and gallery files? This cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      let deletedCount = 0;

      if (existingAvatar) {
        await deleteUserAvatar(initial.id);
        deletedCount += 1;
      }

      // Delete gallery from the last index because indexes shift.
      for (let index = existingGallery.length - 1; index >= 0; index--) {
        await deleteUserGalleryFile(initial.id, index);
        deletedCount += 1;
      }

      setExistingAvatar(null);
      setExistingGallery([]);

      // Every DELETE increments DB version.
      setCurrentVersion((version) => version + deletedCount);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Failed to remove all existing files",
      );
    } finally {
      setBusy(false);
    }
  }

  /* ------------------------------------------------------------------------ */

  /* BUILD FORM DATA                                                          */

  /* ------------------------------------------------------------------------ */

  function buildFormData(cleanedData) {
    const formData = new FormData();

    /**

*&#xA0;    \* Basic fields*

*&#xA0;    */

    formData.append("firstName", cleanedData.firstName);

    formData.append("lastName", cleanedData.lastName);

    formData.append("email", cleanedData.email);

    formData.append("phone", cleanedData.phone || "");

    /**

*&#xA0;    \* IMPORTANT:*

*&#xA0;    \* Department is explicitly appended.*

*&#xA0;    */

    formData.append("department", cleanedData.department || "");

    formData.append("dob", cleanedData.dob || "");

    formData.append("role", cleanedData.role);

    formData.append("status", cleanedData.status);

    formData.append("gender", cleanedData.gender || "");

    formData.append("employmentType", cleanedData.employmentType);

    formData.append("contractStartDate", cleanedData.contractStartDate || "");

    formData.append("contractEndDate", cleanedData.contractEndDate || "");

    /**

*&#xA0;    \* Multi-select*

*&#xA0;    */

    formData.append("skills", JSON.stringify(cleanedData.skills || []));

    /**

*&#xA0;    \* Hobbies checkbox array*

*&#xA0;    */

    formData.append("hobbies", JSON.stringify(cleanedData.hobbies || []));

    /**

*&#xA0;    \* Dynamic phone numbers*

*&#xA0;    */

    formData.append(
      "phoneNumbers",

      JSON.stringify(cleanedData.phoneNumbers || []),
    );

    /**

*&#xA0;    \* Dynamic addresses*

*&#xA0;    */

    formData.append("addresses", JSON.stringify(cleanedData.addresses || []));

    /**

*&#xA0;    \* Dynamic experience*

*&#xA0;    */

    formData.append("experience", JSON.stringify(cleanedData.experience || []));

    /**

*&#xA0;    \* Create only*

*&#xA0;    */

    if (mode === "create") {
      formData.append("password", cleanedData.password);
    }

    /**

*&#xA0;    \* Edit only*

*&#xA0;    \**

*&#xA0;    \* IMPORTANT:*

*&#xA0;    \* version must be sent.*

*&#xA0;    */

    if (mode === "edit") {
      formData.append("version", String(currentVersion));
    }

    /**

*&#xA0;    \* New avatar*

*&#xA0;    */

    if (avatarFile) {
      formData.append("avatar", avatarFile);
    }

    /**

*&#xA0;    \* New gallery*

*&#xA0;    */

    galleryFiles.forEach((file) => {
      formData.append("gallery", file);
    });

    return formData;
  }

  /* ------------------------------------------------------------------------ */

  /* SUBMIT                                                                   */

  /* ------------------------------------------------------------------------ */

  async function submit(data) {
    setError("");

    /**

*&#xA0;    \* Clean all fields explicitly.*

*&#xA0;    \**

*&#xA0;    \* Nothing should accidentally be omitted.*

*&#xA0;    */

    const cleanedData = {
      firstName: data.firstName?.trim() || "",

      lastName: data.lastName?.trim() || "",

      email: data.email?.trim() || "",

      phone: data.phone?.trim() || "",

      department: data.department?.trim() || "",

      dob: data.dob || "",

      role: data.role,

      status: data.status,

      gender: data.gender || "",

      employmentType: data.employmentType,

      contractStartDate: data.contractStartDate || "",

      contractEndDate: data.contractEndDate || "",

      skills: Array.isArray(data.skills) ? data.skills : [],

      hobbies: Array.isArray(data.hobbies) ? data.hobbies : [],

      phoneNumbers: (data.phoneNumbers || [])

        .filter((item) => item.number?.trim() || item.type)

        .map((item) => ({
          number: item.number?.trim() || "",

          type: item.type || "MOBILE",
        })),

      addresses: (data.addresses || []).map((item) => ({
        street: item.street?.trim() || "",

        city: item.city?.trim() || "",

        state: item.state?.trim() || "",

        pincode: item.pincode?.trim() || "",
      })),

      experience: (data.experience || []).map((item) => ({
        company: item.company?.trim() || "",

        position: item.position?.trim() || "",

        startDate: item.startDate || "",

        endDate: item.endDate || "",

        technologies: Array.isArray(item.technologies) ? item.technologies : [],
      })),
    };

    /**

*&#xA0;    \* CREATE password*

*&#xA0;    */

    if (mode === "create") {
      cleanedData.password = data.password || "";
    }

    /**

*&#xA0;    \* EDIT VERSION*

*&#xA0;    \**

*&#xA0;    \* THIS WAS ONE OF THE IMPORTANT BUGS*

*&#xA0;    \* IN YOUR OLD CODE.*

*&#xA0;    */

    if (mode === "edit") {
      cleanedData.version = currentVersion;
    }

    /**

*&#xA0;    \* Contract dates only apply to CONTRACT.*

*&#xA0;    */

    if (cleanedData.employmentType !== "CONTRACT") {
      cleanedData.contractStartDate = "";

      cleanedData.contractEndDate = "";
    }

    /* ---------------------------------------------------------------------- */

    /* VALIDATION                                                             */

    /* ---------------------------------------------------------------------- */

    const validationSchema = mode === "create" ? createSchema : updateSchema;

    const validation = validationSchema.validate(cleanedData, {
      abortEarly: false,
    });

    if (validation.error) {
      setError(validation.error.details.map((item) => item.message).join("; "));

      return;
    }

    setBusy(true);

    try {
      /**

*&#xA0;      \* Convert EVERYTHING to FormData.*

*&#xA0;      \**

*&#xA0;      \* This is important because the request contains*

*&#xA0;      \* both normal fields and uploaded files.*

*&#xA0;      */

      const formData = buildFormData(cleanedData);

      let response;

      if (mode === "create") {
        response = await createUser(formData);
      } else {
        response = await updateUser(initial.id, formData);
      }

      const savedUser = response.data.data;

      /**

*&#xA0;      \* Clear newly selected files*

*&#xA0;      \* after successful save.*

*&#xA0;      */

      clearAllSelectedFiles();

      /**

*&#xA0;      \* Return saved user to parent.*

*&#xA0;      */

      onSuccess?.(savedUser);
    } catch (requestError) {
      console.error("User save failed:", requestError);

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Save failed",
      );
    } finally {
      setBusy(false);
    }
  }

  /* ------------------------------------------------------------------------ */

  /* CANCEL                                                                   */

  /* ------------------------------------------------------------------------ */

  function handleCancel() {
    clearAllSelectedFiles();

    onCancel?.();
  }

  /* ------------------------------------------------------------------------ */

  /* UI                                                                       */

  /* ------------------------------------------------------------------------ */

  return (
    <form className="card form" onSubmit={handleSubmit(submit)}>
      <h1>{mode === "create" ? "Create User" : "Edit User"}</h1>

      {error && <p className="error">{error}</p>}

      {/* ------------------------------------------------------------------ */}

      {/* BASIC INFORMATION                                                  */}

      {/* ------------------------------------------------------------------ */}

      <h2>Basic Information</h2>

      <label>
        First name
        <input type="text" {...register("firstName")} />
      </label>

      <label>
        Last name
        <input type="text" {...register("lastName")} />
      </label>

      <label>
        Email
        <input type="email" {...register("email")} />
      </label>

      <label>
        Primary phone
        <input type="text" {...register("phone")} />
      </label>

      {/* ------------------------------------------------------------------ */}

      {/* DEPARTMENT                                                         */}

      {/* ------------------------------------------------------------------ */}

      <label>
        Department
        <input
          type="text"
          {...register("department")}
          placeholder="Engineering"
        />
      </label>

      {/* ------------------------------------------------------------------ */}

      {/* DOB                                                                */}

      {/* ------------------------------------------------------------------ */}

      <label>
        Date of birth
        <input type="date" {...register("dob")} />
      </label>

      {/* ------------------------------------------------------------------ */}

      {/* PASSWORD                                                           */}

      {/* ------------------------------------------------------------------ */}

      {mode === "create" && (
        <label>
          Password
          <input type="password" {...register("password")} />
        </label>
      )}

      {/* ------------------------------------------------------------------ */}

      {/* ROLE                                                               */}

      {/* ------------------------------------------------------------------ */}

      <fieldset>
        <legend>Role</legend>

        <label>
          <input type="radio" value="USER" {...register("role")} />
          USER
        </label>

        <label>
          <input type="radio" value="ADMIN" {...register("role")} />
          ADMIN
        </label>
      </fieldset>

      {/* ------------------------------------------------------------------ */}

      {/* STATUS                                                             */}

      {/* ------------------------------------------------------------------ */}

      <fieldset>
        <legend>Status</legend>

        <label>
          <input type="radio" value="ACTIVE" {...register("status")} />
          ACTIVE
        </label>

        <label>
          <input type="radio" value="INACTIVE" {...register("status")} />
          INACTIVE
        </label>
      </fieldset>

      {/* ------------------------------------------------------------------ */}

      {/* GENDER                                                             */}

      {/* ------------------------------------------------------------------ */}

      <fieldset>
        <legend>Gender</legend>

        {["MALE", "FEMALE", "OTHER"].map((gender) => (
          <label key={gender}>
            <input type="radio" value={gender} {...register("gender")} />

            {gender}
          </label>
        ))}
      </fieldset>

      {/* ------------------------------------------------------------------ */}

      {/* EMPLOYMENT TYPE                                                    */}

      {/* ------------------------------------------------------------------ */}

      <label>
        Employment type
        <select {...register("employmentType")}>
          <option value="FULL_TIME">Full time</option>

          <option value="PART_TIME">Part time</option>

          <option value="CONTRACT">Contract</option>

          <option value="INTERN">Intern</option>
        </select>
      </label>

      {/* ------------------------------------------------------------------ */}

      {/* CONTRACT DATES                                                     */}

      {/* ------------------------------------------------------------------ */}

      {employmentType === "CONTRACT" && (
        <>
          <label>
            Contract start date
            <input type="date" {...register("contractStartDate")} />
          </label>

          <label>
            Contract end date
            <input type="date" {...register("contractEndDate")} />
          </label>
        </>
      )}

      {/* ------------------------------------------------------------------ */}

      {/* SKILLS                                                             */}

      {/* ------------------------------------------------------------------ */}

      <section>
        <h2>Skills</h2>

        <Controller
          name="skills"
          control={control}
          render={({ field }) => (
            <Select
              isMulti
              closeMenuOnSelect={false}
              options={skillOptions}
              value={skillOptions.filter((option) =>
                (field.value || []).includes(option.value),
              )}
              onChange={(selected) =>
                field.onChange((selected || []).map((option) => option.value))
              }
              placeholder="Select skills..."
            />
          )}
        />
      </section>

      {/* ------------------------------------------------------------------ */}

      {/* HOBBIES                                                            */}

      {/* ------------------------------------------------------------------ */}

      <fieldset>
        <legend>Hobbies</legend>

        {hobbyOptions.map((hobby) => (
          <label key={hobby}>
            <input
              type="checkbox"
              checked={selectedHobbies.includes(hobby)}
              onChange={() => toggleHobby(hobby)}
            />

            {hobby}
          </label>
        ))}
      </fieldset>

      {/* ------------------------------------------------------------------ */}

      {/* PHONE NUMBERS                                                      */}

      {/* ------------------------------------------------------------------ */}

      <section>
        <h2>Phone Numbers</h2>

        {phoneFields.map((field, index) => (
          <div key={field.id} className="dynamic-card">
            <h3>Phone #{index + 1}</h3>

            <label>
              Number
              <input
                type="text"
                {...register(`phoneNumbers.${index}.number`)}
              />
            </label>

            <fieldset>
              <legend>Type</legend>

              {[
                ["MOBILE", "Mobile"],

                ["HOME", "Home"],

                ["WORK", "Work"],
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    value={value}
                    {...register(`phoneNumbers.${index}.type`)}
                  />

                  {label}
                </label>
              ))}
            </fieldset>

            <button type="button" onClick={() => removePhone(index)}>
              − Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            appendPhone({
              ...emptyPhone,
            })
          }
        >
          + Add phone
        </button>
      </section>

      {/* ------------------------------------------------------------------ */}

      {/* ADDRESSES                                                          */}

      {/* ------------------------------------------------------------------ */}

      <section>
        <h2>Addresses</h2>

        {addressFields.map((field, index) => (
          <div key={field.id} className="dynamic-card">
            <h3>Address #{index + 1}</h3>

            <label>
              Street
              <input type="text" {...register(`addresses.${index}.street`)} />
            </label>

            <label>
              City
              <input type="text" {...register(`addresses.${index}.city`)} />
            </label>

            <label>
              State
              <input type="text" {...register(`addresses.${index}.state`)} />
            </label>

            <label>
              PIN
              <input type="text" {...register(`addresses.${index}.pincode`)} />
            </label>

            <button type="button" onClick={() => removeAddress(index)}>
              − Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            appendAddress({
              ...emptyAddress,
            })
          }
        >
          + Add address
        </button>
      </section>

      {/* ------------------------------------------------------------------ */}

      {/* EXPERIENCE                                                         */}

      {/* ------------------------------------------------------------------ */}

      <section>
        <h2>Experience</h2>

        {experienceFields.map((field, index) => (
          <div key={field.id} className="dynamic-card">
            <h3>Experience #{index + 1}</h3>

            <label>
              Company
              <input type="text" {...register(`experience.${index}.company`)} />
            </label>

            <label>
              Position
              <input
                type="text"
                {...register(`experience.${index}.position`)}
              />
            </label>

            <label>
              Start date
              <input
                type="date"
                {...register(`experience.${index}.startDate`)}
              />
            </label>

            <label>
              End date
              <input type="date" {...register(`experience.${index}.endDate`)} />
            </label>

            <label>Technologies</label>

            <Controller
              name={`experience.${index}.technologies`}
              control={control}
              render={({ field }) => (
                <Select
                  isMulti
                  closeMenuOnSelect={false}
                  options={skillOptions}
                  value={skillOptions.filter((option) =>
                    (field.value || []).includes(option.value),
                  )}
                  onChange={(selected) =>
                    field.onChange(
                      (selected || []).map((option) => option.value),
                    )
                  }
                  placeholder="Select technologies..."
                />
              )}
            />

            <button type="button" onClick={() => removeExperience(index)}>
              − Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            appendExperience({
              ...emptyExperience,
            })
          }
        >
          + Add experience
        </button>
      </section>

      {/* ------------------------------------------------------------------ */}

      {/* FILES                                                              */}

      {/* ------------------------------------------------------------------ */}

      <section>
        <h2>Files</h2>

        {/* ================================================================ */}

        {/* EXISTING AVATAR                                                  */}

        {/* ================================================================ */}

        {mode === "edit" && existingAvatar && (
          <div className="dynamic-card">
            <h3>Existing Avatar</h3>

            <p>{getFileName(existingAvatar)}</p>

            <button type="button" onClick={openExistingAvatar} disabled={busy}>
              Open
            </button>

            <button
              type="button"
              onClick={removeExistingAvatar}
              disabled={busy}
              style={{
                marginLeft: 8,
              }}
            >
              Remove
            </button>
          </div>
        )}

        {/* ================================================================ */}

        {/* NEW AVATAR                                                       */}

        {/* ================================================================ */}

        <label>
          Avatar
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
          />
        </label>

        {avatarFile && (
          <div className="dynamic-card">
            <strong>New avatar:</strong> {avatarFile.name}
            <button
              type="button"
              onClick={clearAvatarSelection}
              disabled={busy}
              style={{
                marginLeft: 8,
              }}
            >
              Clear
            </button>
          </div>
        )}

        {/* ================================================================ */}

        {/* EXISTING GALLERY                                                 */}

        {/* ================================================================ */}

        {mode === "edit" && (
          <div className="dynamic-card">
            <h3>Existing Gallery</h3>

            {existingGallery.length === 0 ? (
              <p>No existing gallery images.</p>
            ) : (
              existingGallery.map((filePath, index) => (
                <div
                  key={`${filePath}-${index}`}
                  style={{
                    display: "flex",

                    alignItems: "center",

                    gap: 8,

                    marginBottom: 8,

                    flexWrap: "wrap",
                  }}
                >
                  <span>
                    <strong>Gallery #{index + 1}:</strong>{" "}
                    {getFileName(filePath)}
                  </span>

                  <button
                    type="button"
                    onClick={() => openExistingGallery(index)}
                    disabled={busy}
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => removeExistingGallery(index)}
                    disabled={busy}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}

            {(existingAvatar || existingGallery.length > 0) && (
              <button
                type="button"
                onClick={removeAllExistingFiles}
                disabled={busy}
                style={{
                  marginTop: 10,
                }}
              >
                Remove All Existing Files
              </button>
            )}
          </div>
        )}

        {/* ================================================================ */}

        {/* NEW GALLERY                                                      */}

        {/* ================================================================ */}

        <label>
          Gallery photos
          <input
            ref={galleryInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={handleGalleryChange}
          />
        </label>

        <small>Maximum 10 new gallery images. Maximum 5 MB per image.</small>

        {galleryFiles.length > 0 && (
          <div className="dynamic-card">
            <h3>New Gallery Files ({galleryFiles.length})</h3>

            {galleryFiles.map((file, index) => (
              <div
                key={`${file.name}-${file.size}-${file.lastModified}`}
                style={{
                  display: "flex",

                  alignItems: "center",

                  gap: 8,

                  marginBottom: 8,
                }}
              >
                <span>{file.name}</span>

                <button
                  type="button"
                  onClick={() => removeSelectedGalleryFile(index)}
                  disabled={busy}
                >
                  Remove
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={clearGallerySelection}
              disabled={busy}
              style={{
                marginTop: 8,
              }}
            >
              Clear All New Gallery Files
            </button>
          </div>
        )}

        {/* ================================================================ */}

        {/* CLEAR ALL NEW FILES                                              */}

        {/* ================================================================ */}

        {(avatarFile || galleryFiles.length > 0) && (
          <button
            type="button"
            onClick={clearAllSelectedFiles}
            disabled={busy}
            style={{
              marginTop: 8,
            }}
          >
            Clear All New Files
          </button>
        )}

        {/* ================================================================ */}

        {/* IMPORTANT BROWSER LIMITATION                                     */}

        {/* ================================================================ */}

        {mode === "edit" && (existingAvatar || existingGallery.length > 0) && (
          <small
            style={{
              display: "block",

              marginTop: 10,
            }}
          >
            Existing server files are shown above. Browser security does not
            allow an existing server file to be inserted into a file input
            automatically. You can open/remove them or select a new file.
          </small>
        )}
      </section>

      {/* ------------------------------------------------------------------ */}

      {/* ACTIONS                                                            */}

      {/* ------------------------------------------------------------------ */}

      <div className="actions">
        <button type="button" onClick={handleCancel} disabled={busy}>
          Cancel
        </button>

        <button type="submit" disabled={busy}>
          {busy
            ? "Saving..."
            : mode === "create"
              ? "Create User"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
