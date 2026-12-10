import { useEffect, useRef, useState } from "react";



import { useForm, useFieldArray, Controller } from "react-hook-form";



import Select from "react-select";



import Joi from "joi";



import {

  createUser,

  updateUser,

  getPermissions,
deleteUserFile,

  viewUserFile,

} from "../services/user.service";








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

  dob: "",

  role: "USER",

  status: "ACTIVE",

  gender: "MALE",

  employmentType: "FULL_TIME",

  contractStartDate: "",

  contractEndDate: "",



  skills: [],

  hobbies: [],

  permissionIds: [],



  phoneNumbers: [{ ...emptyPhone }],

  addresses: [{ ...emptyAddress }],

  experience: [{ ...emptyExperience }],



  password: "",

};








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

    .max(20)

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



const createSchema = Joi.object({

  ...commonSchema,



  password: Joi.string().min(8).max(128).required(),

});



const updateSchema = Joi.object({

  ...commonSchema,



  version: Joi.number().integer().min(1).required(),

});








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








export default function UserForm({

  mode = "create",

  initial,

  onSuccess,

  onCancel,

}) {

  const [permissions, setPermissions] = useState([]);



  const [error, setError] = useState("");




  const [avatarFile, setAvatarFile] = useState(null);

  const [galleryFiles, setGalleryFiles] = useState([]);




  const [existingFiles, setExistingFiles] = useState([]);



  const [busy, setBusy] = useState(false);

  const [filesLoading, setFilesLoading] = useState(false);



  const avatarInputRef = useRef(null);

  const galleryInputRef = useRef(null);



  const { register, control, handleSubmit, watch, reset, setValue } = useForm({

    defaultValues,

  });








  const {

    fields: phoneFields,

    append: appendPhone,

    remove: removePhone,

  } = useFieldArray({

    control,

    name: "phoneNumbers",

  });



  const {

    fields: addressFields,

    append: appendAddress,

    remove: removeAddress,

  } = useFieldArray({

    control,

    name: "addresses",

  });



  const {

    fields: experienceFields,

    append: appendExperience,

    remove: removeExperience,

  } = useFieldArray({

    control,

    name: "experience",

  });



  const role = watch("role");

  const employmentType = watch("employmentType");








  useEffect(() => {

    getPermissions()

      .then((response) => {

        setPermissions(response.data.data || []);

      })

      .catch((requestError) => {

        console.error("Failed to load permissions:", requestError);

      });

  }, []);








  useEffect(() => {

    if (!initial) {

      reset({

        ...defaultValues,



        phoneNumbers: [{ ...emptyPhone }],



        addresses: [{ ...emptyAddress }],



        experience: [{ ...emptyExperience }],

      });



      setExistingFiles([]);



      return;

    }



    reset({

      ...defaultValues,



      ...initial,



      password: "",



      skills: initial.skills || [],








      hobbies: initial.hobbies || [],



      permissionIds: (initial.permissions || []).map(

        (permission) => permission.id,

      ),



      phoneNumbers: initial.phoneNumbers?.length

        ? initial.phoneNumbers

        : [{ ...emptyPhone }],



      addresses: initial.addresses?.length

        ? initial.addresses

        : [{ ...emptyAddress }],



      experience: initial.experience?.length

        ? initial.experience

        : [{ ...emptyExperience }],

    });



    setAvatarFile(null);

    setGalleryFiles([]);



    if (avatarInputRef.current) {

      avatarInputRef.current.value = "";

    }



    if (galleryInputRef.current) {

      galleryInputRef.current.value = "";

    }




    setFilesLoading(true);
    const avatar = initial.avatar
      ? [{
          id: "avatar",
          type: "avatar",
          index: null,
          fileType: "AVATAR",
          originalName: String(initial.avatar).split("/").pop(),
          path: initial.avatar,
        }]
      : [];

    const gallery = Array.isArray(initial.gallery)
      ? initial.gallery
      : typeof initial.gallery === "string"
        ? (() => {
            try {
              const parsed = JSON.parse(initial.gallery);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          })()
        : [];

    const galleryFiles = gallery.map((filePath, index) => ({
      id: `gallery-${index}`,
      type: "gallery",
      index,
      fileType: "GALLERY",
      originalName: String(filePath).split("/").pop(),
      path: filePath,
    }));

    setExistingFiles([...avatar, ...galleryFiles]);
    setFilesLoading(false);
  }, [initial, reset]);








  useEffect(() => {

    if (employmentType !== "CONTRACT") {

      setValue("contractStartDate", "");

      setValue("contractEndDate", "");

    }

  }, [employmentType, setValue]);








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







    event.target.value = "";

  }








  function clearAvatarSelection() {

    setAvatarFile(null);



    if (avatarInputRef.current) {

      avatarInputRef.current.value = "";

    }

  }








  function clearGallerySelection() {

    setGalleryFiles([]);



    if (galleryInputRef.current) {

      galleryInputRef.current.value = "";

    }

  }








  function clearAllSelectedFiles() {

    clearAvatarSelection();

    clearGallerySelection();

  }








  function removeSelectedGalleryFile(index) {

    setGalleryFiles((current) =>

      current.filter((_, fileIndex) => fileIndex !== index),

    );

  }








  async function openExistingFile(file) {
    const popup = window.open("about:blank", "_blank");

    try {
      const response = await viewUserFile(initial.id, file.type, file.index);
      const url = URL.createObjectURL(response.data);

      if (popup) popup.location.href = url;
      else window.open(url, "_blank");

      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (requestError) {
      if (popup) popup.close();
      setError(requestError.response?.data?.message || "Failed to open file");
    }
  }

  async function removeExistingFile(file) {
    const confirmed = window.confirm(`Remove "${file.originalName}"?`);
    if (!confirmed) return;

    try {
      await deleteUserFile(initial.id, file.type, file.index);
      setExistingFiles((current) => {
        const remaining = current.filter((item) => item.id !== file.id);
        let galleryIndex = 0;

        return remaining.map((item) => {
          if (item.type !== "gallery") return item;

          return { ...item, index: galleryIndex++ };
        });
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to remove file");
    }
  }

  function handleCancel() {







    clearAvatarSelection();

    clearGallerySelection();



    onCancel?.();

  }








  async function submit(data) {
    setError("");

    const cleanedData = {
      ...data,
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
        technologies: item.technologies || [],
      })),
      skills: data.skills || [],
      hobbies: data.hobbies || [],
      permissionIds: data.permissionIds || [],
    };

    if (cleanedData.employmentType !== "CONTRACT") {
      cleanedData.contractStartDate = "";
      cleanedData.contractEndDate = "";
    }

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
      const formData = new FormData();

      Object.entries(cleanedData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value ?? "");
        }
      });

      if (mode === "edit") {
        formData.set("version", String(initial.version));
      }

      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      galleryFiles.forEach((file) => {
        formData.append("gallery", file);
      });

      const response =
        mode === "create"
          ? await createUser(formData)
          : await updateUser(initial.id, formData);

      const savedUser = response.data.data;

      clearAvatarSelection();
      clearGallerySelection();
      onSuccess?.(savedUser);
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Save failed",
      );
    } finally {
      setBusy(false);
    }
  }

  return (

    <form className="card form" onSubmit={handleSubmit(submit)}>

      <h1>{mode === "create" ? "Create user" : "Edit user"}</h1>



      {error && <p className="error">{error}</p>}








      <h2>Basic Information</h2>



      <label>

        First name

        <input {...register("firstName")} />

      </label>



      <label>

        Last name

        <input {...register("lastName")} />

      </label>



      <label>

        Email

        <input type="email" {...register("email")} />

      </label>



      <label>

        Primary phone

        <input {...register("phone")} />

      </label>



      <label>

        Department

        <input {...register("department")} />

      </label>



      <label>

        Date of birth

        <input type="date" {...register("dob")} />

      </label>



      {mode === "create" && (

        <label>

          Password

          <input type="password" {...register("password")} />

        </label>

      )}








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








      <fieldset>

        <legend>Gender</legend>



        {["MALE", "FEMALE", "OTHER"].map((gender) => (

          <label key={gender}>

            <input type="radio" value={gender} {...register("gender")} />



            {gender}

          </label>

        ))}

      </fieldset>








      <label>

        Employment type

        <select {...register("employmentType")}>

          <option value="FULL_TIME">Full time</option>



          <option value="PART_TIME">Part time</option>



          <option value="CONTRACT">Contract</option>



          <option value="INTERN">Intern</option>

        </select>

      </label>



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

                field.value?.includes(option.value),

              )}

              onChange={(selected) =>

                field.onChange(selected.map((option) => option.value))

              }

              placeholder="Select skills..."

            />

          )}

        />

      </section>








      <section>

        <h2>Hobbies</h2>



        <div

          style={{

            display: "grid",

            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",

            gap: "10px",

            marginTop: "10px",

          }}

        >

          {hobbyOptions.map((hobby) => {

            const selectedHobbies = watch("hobbies") || [];



            const checked = selectedHobbies.includes(hobby);



            return (

              <label

                key={hobby}

                style={{

                  display: "flex",

                  alignItems: "center",

                  gap: "8px",

                  cursor: "pointer",

                }}

              >

                <input

                  type="checkbox"

                  checked={checked}

                  onChange={(event) => {

                    const current = watch("hobbies") || [];



                    if (event.target.checked) {

                      setValue("hobbies", [...current, hobby]);

                    } else {

                      setValue(

                        "hobbies",

                        current.filter((item) => item !== hobby),

                      );

                    }

                  }}

                />



                {hobby}

              </label>

            );

          })}

        </div>

      </section>








      {role === "ADMIN" && (

        <fieldset>

          <legend>Permissions</legend>



          {permissions.map((permission) => {

            const selected = (watch("permissionIds") || []).includes(

              permission.id,

            );



            return (

              <label key={permission.id}>

                <input

                  type="checkbox"

                  checked={selected}

                  onChange={(event) => {

                    const current = watch("permissionIds") || [];



                    if (event.target.checked) {

                      setValue("permissionIds", [...current, permission.id]);

                    } else {

                      setValue(

                        "permissionIds",

                        current.filter((id) => id !== permission.id),

                      );

                    }

                  }}

                />



                {permission.name}

              </label>

            );

          })}

        </fieldset>

      )}








      <section>

        <h2>Phone Numbers</h2>



        {phoneFields.map((field, index) => (

          <div key={field.id} className="dynamic-card">

            <h3>Phone #{index + 1}</h3>



            <label>

              Number

              <input {...register(`phoneNumbers.${index}.number`)} />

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








      <section>

        <h2>Addresses</h2>



        {addressFields.map((field, index) => (

          <div key={field.id} className="dynamic-card">

            <h3>Address #{index + 1}</h3>



            <label>

              Street

              <input {...register(`addresses.${index}.street`)} />

            </label>



            <label>

              City

              <input {...register(`addresses.${index}.city`)} />

            </label>



            <label>

              State

              <input {...register(`addresses.${index}.state`)} />

            </label>



            <label>

              PIN

              <input {...register(`addresses.${index}.pincode`)} />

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








      <section>

        <h2>Experience</h2>



        {experienceFields.map((field, index) => (

          <div key={field.id} className="dynamic-card">

            <h3>Experience #{index + 1}</h3>



            <label>

              Company

              <input {...register(`experience.${index}.company`)} />

            </label>



            <label>

              Position

              <input {...register(`experience.${index}.position`)} />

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

                    field.value?.includes(option.value),

                  )}

                  onChange={(selected) =>

                    field.onChange(selected.map((option) => option.value))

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








      <section>

        <h2>Files</h2>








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

              style={{

                marginLeft: 8,

              }}

            >

              Clear

            </button>

          </div>

        )}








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



        <small>

          Select multiple images. Maximum 10 images, 5 MB per image.

        </small>



        {galleryFiles.length > 0 && (

          <div className="dynamic-card">

            <h3>New gallery files ({galleryFiles.length})</h3>



            {galleryFiles.map((file, index) => (

              <div key={`${file.name}-${file.size}-${index}`}>

                <span>{file.name}</span>



                <button

                  type="button"

                  onClick={() => removeSelectedGalleryFile(index)}

                  style={{

                    marginLeft: 8,

                  }}

                >

                  Remove

                </button>

              </div>

            ))}



            <button

              type="button"

              onClick={clearGallerySelection}

              style={{

                marginTop: 8,

              }}

            >

              Clear all selected gallery files

            </button>

          </div>

        )}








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








        {mode === "edit" && (

          <div className="dynamic-card">

            <h3>Uploaded files</h3>



            {filesLoading ? (

              <p>Loading uploaded files...</p>

            ) : existingFiles.length === 0 ? (

              <p>No files uploaded.</p>

            ) : (

              existingFiles.map((file) => (

                <div

                  key={file.id}

                  style={{

                    display: "flex",

                    alignItems: "center",

                    gap: 8,

                    marginBottom: 8,

                    flexWrap: "wrap",

                  }}

                >

                  <span>

                    <strong>

                      {file.fileType === "AVATAR" ? "Avatar" : "Gallery"}:

                    </strong>{" "}

                    {file.originalName}

                  </span>



                  <button type="button" onClick={() => openExistingFile(file)}>

                    Open

                  </button>



                  <button

                    type="button"

                    onClick={() => removeExistingFile(file)}

                  >

                    Remove

                  </button>

                </div>

              ))

            )}

          </div>

        )}

      </section>








      <div className="actions">

        <button type="button" onClick={handleCancel} disabled={busy}>

          Cancel

        </button>



        <button type="submit" disabled={busy}>

          {busy ? "Saving..." : "Save"}

        </button>

      </div>

    </form>

  );

}
