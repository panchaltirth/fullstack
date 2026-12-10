import { useState, useRef } from "react";
import Select from "react-select";


// ============================================================
// OPTIONS
// ============================================================

const hobbyOptions = [
  { value: "reading", label: "Reading" },
  { value: "traveling", label: "Traveling" },
  { value: "photography", label: "Photography" },
  { value: "gaming", label: "Gaming" },
  { value: "music", label: "Music" },
  { value: "cooking", label: "Cooking" },
  { value: "sports", label: "Sports" },
  { value: "fitness", label: "Fitness" },
  { value: "painting", label: "Painting" },
  { value: "dancing", label: "Dancing" },
  { value: "writing", label: "Writing" },
  { value: "coding", label: "Coding" },
  { value: "movies", label: "Watching Movies" },
];

const languageOptions = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "go", label: "Go" },
];

const sportsOptions = [
  { value: "football", label: "Football" },
  { value: "cricket", label: "Cricket" },
  { value: "basketball", label: "Basketball" },
  { value: "tennis", label: "Tennis" },
  { value: "badminton", label: "Badminton" },
  { value: "volleyball", label: "Volleyball" },
  { value: "hockey", label: "Hockey" },
  { value: "baseball", label: "Baseball" },
  { value: "golf", label: "Golf" },
  { value: "swimming", label: "Swimming" },
];

const locationData = {
  india: {
    gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
    maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik"],
    rajasthan: ["Jaipur", "Udaipur", "Jodhpur", "Kota"],
  },

  usa: {
    california: ["Los Angeles", "San Francisco", "San Diego"],
    texas: ["Houston", "Dallas", "Austin"],
    florida: ["Miami", "Orlando", "Tampa"],
  },

  uk: {
    england: ["London", "Manchester", "Liverpool"],
    scotland: ["Edinburgh", "Glasgow", "Aberdeen"],
  },

  canada: {
    ontario: ["Toronto", "Ottawa", "Hamilton"],
    quebec: ["Montreal", "Quebec City", "Laval"],
    alberta: ["Calgary", "Edmonton", "Red Deer"],
  },
};


// ============================================================
// EMPTY EXPERIENCE OBJECT
// ============================================================

const createEmptyExperience = () => ({
  name: "",
  email: "",
  password: "",
  age: "",
  gender: "",

  country: "",
  state: "",
  city: "",

  skills: [],
  hobbies: [],
  languages: [],

  sports: "",

  bio: "",
  date: "",
  time: "",

  profilePicture: null,
  documents: [],
});


// ============================================================
// INITIAL FORM
// ============================================================

const initialForm = {
  // -------------------------
  // NORMAL FIELDS
  // -------------------------

  name: "",
  email: "",
  password: "",
  age: "",
  gender: "",

  country: "",
  state: "",
  city: "",

  skills: [],
  hobbies: [],
  languages: [],

  sports: "",

  bio: "",
  date: "",
  time: "",

  profilePicture: null,
  documents: [],


  // -------------------------
  // DYNAMIC EXPERIENCE
  // -------------------------

  experience: [],


  // -------------------------
  // DYNAMIC PHONE
  // -------------------------

  phone: [],
};


function FormOne() {

  const formRef = useRef(null);

  const [form, setForm] = useState(initialForm);


  // ============================================================
  // NORMAL FIELD CHANGE
  // ============================================================

  const handleChange = (e) => {

    const { name, value, type, checked, files } = e.target;


    // -------------------------
    // RADIO
    // -------------------------

    if (type === "radio") {

      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));

      return;
    }


    // -------------------------
    // SKILLS CHECKBOX
    // -------------------------

    if (name === "skills") {

      setForm((prev) => ({
        ...prev,

        skills: checked
          ? [...prev.skills, value]
          : prev.skills.filter((item) => item !== value),
      }));

      return;
    }


    // -------------------------
    // HOBBIES CHECKBOX
    // -------------------------

    if (name === "hobbies") {

      setForm((prev) => ({
        ...prev,

        hobbies: checked
          ? [...prev.hobbies, value]
          : prev.hobbies.filter((item) => item !== value),
      }));

      return;
    }


    // -------------------------
    // COUNTRY
    // -------------------------

    if (name === "country") {

      setForm((prev) => ({
        ...prev,

        country: value,

        // Reset dependent fields
        state: "",
        city: "",
      }));

      return;
    }


    // -------------------------
    // STATE
    // -------------------------

    if (name === "state") {

      setForm((prev) => ({
        ...prev,

        state: value,

        // Reset city
        city: "",
      }));

      return;
    }


    // -------------------------
    // PROFILE PICTURE
    // -------------------------

    if (name === "profilePicture") {

      setForm((prev) => ({
        ...prev,

        profilePicture: files?.[0] || null,
      }));

      return;
    }


    // -------------------------
    // DOCUMENTS
    // -------------------------

    if (name === "documents") {

      setForm((prev) => ({
        ...prev,

        documents: Array.from(files || []),
      }));

      return;
    }


    // -------------------------
    // NORMAL INPUT
    // -------------------------

    setForm((prev) => ({
      ...prev,

      [name]: value,
    }));
  };


  // ============================================================
  // NORMAL LANGUAGE SELECT
  // ============================================================

  const handleLanguageChange = (selectedOptions) => {

    const values = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];

    setForm((prev) => ({
      ...prev,
      languages: values,
    }));
  };


  // ============================================================
  // ADD EXPERIENCE
  // ============================================================

  const addExperience = () => {

    setForm((prev) => ({
      ...prev,

      experience: [
        ...prev.experience,

        createEmptyExperience(),
      ],
    }));
  };


  // ============================================================
  // REMOVE EXPERIENCE
  // ============================================================

  const removeExperience = (index) => {

    setForm((prev) => ({
      ...prev,

      experience: prev.experience.filter(
        (_, i) => i !== index
      ),
    }));
  };


  // ============================================================
  // EXPERIENCE NORMAL INPUT
  // ============================================================

  const handleExperienceChange = (
    index,
    e
  ) => {

    const {
      name,
      value,
      type,
      checked,
      files,
    } = e.target;


    setForm((prev) => {

      const updatedExperience =
        [...prev.experience];

      const current =
        updatedExperience[index];


      // -------------------------
      // RADIO
      // -------------------------

      if (type === "radio") {

        updatedExperience[index] = {
          ...current,
          [name]: value,
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // SKILLS
      // -------------------------

      if (name === "skills") {

        updatedExperience[index] = {
          ...current,

          skills: checked
            ? [...current.skills, value]
            : current.skills.filter(
                (item) => item !== value
              ),
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // HOBBIES
      // -------------------------

      if (name === "hobbies") {

        updatedExperience[index] = {
          ...current,

          hobbies: checked
            ? [...current.hobbies, value]
            : current.hobbies.filter(
                (item) => item !== value
              ),
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // COUNTRY
      // -------------------------

      if (name === "country") {

        updatedExperience[index] = {
          ...current,

          country: value,
          state: "",
          city: "",
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // STATE
      // -------------------------

      if (name === "state") {

        updatedExperience[index] = {
          ...current,

          state: value,
          city: "",
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // PROFILE PICTURE
      // -------------------------

      if (name === "profilePicture") {

        updatedExperience[index] = {
          ...current,

          profilePicture:
            files?.[0] || null,
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // DOCUMENTS
      // -------------------------

      if (name === "documents") {

        updatedExperience[index] = {
          ...current,

          documents:
            Array.from(files || []),
        };

        return {
          ...prev,
          experience: updatedExperience,
        };
      }


      // -------------------------
      // NORMAL FIELD
      // -------------------------

      updatedExperience[index] = {
        ...current,
        [name]: value,
      };


      return {
        ...prev,
        experience: updatedExperience,
      };
    });
  };


  // ============================================================
  // EXPERIENCE LANGUAGE SELECT
  // ============================================================

  const handleExperienceLanguageChange = (
    index,
    selectedOptions
  ) => {

    const values = selectedOptions
      ? selectedOptions.map(
          (option) => option.value
        )
      : [];


    setForm((prev) => {

      const updatedExperience =
        [...prev.experience];

      updatedExperience[index] = {
        ...updatedExperience[index],

        languages: values,
      };


      return {
        ...prev,
        experience: updatedExperience,
      };
    });
  };


  // ============================================================
  // PHONE
  // ============================================================

  const addPhone = () => {

    setForm((prev) => ({
      ...prev,

      phone: [
        ...prev.phone,

        {
          number: "",
          type: "personal",
        },
      ],
    }));
  };


  // ============================================================
  // REMOVE PHONE
  // ============================================================

  const removePhone = (index) => {

    setForm((prev) => ({
      ...prev,

      phone: prev.phone.filter(
        (_, i) => i !== index
      ),
    }));
  };


  // ============================================================
  // PHONE CHANGE
  // ============================================================

  const handlePhoneChange = (
    index,
    e
  ) => {

    const {
      name,
      value,
    } = e.target;


    setForm((prev) => {

      const updatedPhone =
        [...prev.phone];


      updatedPhone[index] = {
        ...updatedPhone[index],

        [name]: value,
      };


      return {
        ...prev,
        phone: updatedPhone,
      };
    });
  };


  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = async (e) => {

    e.preventDefault();


    try {

      const formData = new FormData();


      // ========================================================
      // NORMAL FIELDS
      // ========================================================

      formData.append(
        "name",
        form.name
      );

      formData.append(
        "email",
        form.email
      );

      formData.append(
        "password",
        form.password
      );

      formData.append(
        "age",
        form.age
      );

      formData.append(
        "gender",
        form.gender
      );

      formData.append(
        "country",
        form.country
      );

      formData.append(
        "state",
        form.state
      );

      formData.append(
        "city",
        form.city
      );

      formData.append(
        "skills",
        JSON.stringify(form.skills)
      );

      formData.append(
        "hobbies",
        JSON.stringify(form.hobbies)
      );

      formData.append(
        "languages",
        JSON.stringify(form.languages)
      );

      formData.append(
        "sports",
        form.sports
      );

      formData.append(
        "bio",
        form.bio
      );

      formData.append(
        "date",
        form.date
      );

      formData.append(
        "time",
        form.time
      );


      // ========================================================
      // NORMAL PROFILE PICTURE
      // ========================================================

      if (form.profilePicture) {

        formData.append(
          "profilePicture",
          form.profilePicture
        );
      }


      // ========================================================
      // NORMAL DOCUMENTS
      // ========================================================

      form.documents.forEach((file) => {

        formData.append(
          "documents",
          file
        );
      });


      // ========================================================
      // EXPERIENCE
      //
      // All experience TEXT data is stored as JSON.
      //
      // Files are appended separately because File objects
      // should NOT be JSON.stringify()'d.
      // ========================================================

      const experienceData =
        form.experience.map(
          (experience) => ({
            name: experience.name,
            email: experience.email,
            password: experience.password,
            age: experience.age,
            gender: experience.gender,

            country: experience.country,
            state: experience.state,
            city: experience.city,

            skills: experience.skills,
            hobbies: experience.hobbies,
            languages: experience.languages,

            sports: experience.sports,

            bio: experience.bio,
            date: experience.date,
            time: experience.time,
          })
        );


      formData.append(
        "experience",
        JSON.stringify(experienceData)
      );


      // ========================================================
      // EXPERIENCE PROFILE PICTURES
      // ========================================================

      form.experience.forEach(
        (experience, index) => {

          if (experience.profilePicture) {

            formData.append(
              `experience[${index}][profilePicture]`,
              experience.profilePicture
            );
          }
        }
      );


      // ========================================================
      // EXPERIENCE DOCUMENTS
      // ========================================================

      form.experience.forEach(
        (experience, index) => {

          experience.documents.forEach(
            (file) => {

              formData.append(
                `experience[${index}][documents]`,
                file
              );
            }
          );
        }
      );


      // ========================================================
      // PHONE
      // ========================================================

      formData.append(
        "phone",
        JSON.stringify(form.phone)
      );


      // ========================================================
      // DEBUG FORMDATA
      // ========================================================

      for (
        const [key, value]
        of formData.entries()
      ) {

        console.log(
          key,
          value
        );
      }


      // ========================================================
      // API REQUEST
      // ========================================================

      const response =
        await fetch(
          "http://localhost:5000/api/users",
          {
            method: "POST",

            body: formData,
          }
        );


      const data =
        await response.json();


      if (!response.ok) {

        throw new Error(
          data.message ||
          "Something went wrong"
        );
      }


      console.log(
        "Success:",
        data
      );


      // ========================================================
      // RESET
      // ========================================================

      formRef.current?.reset();

      setForm(initialForm);


    } catch (error) {

      console.error(
        "Submit Error:",
        error
      );
    }
  };


  // ============================================================
  // DERIVED LOCATION OPTIONS — NORMAL FORM
  // ============================================================

  const stateOptions =
    form.country
      ? Object.keys(
          locationData[
            form.country
          ] || {}
        )
      : [];


  const cityOptions =
    form.country &&
    form.state
      ? locationData[
          form.country
        ]?.[form.state] || []
      : [];


  // ============================================================
  // RENDER
  // ============================================================

  return (

    <form
      ref={formRef}
      onSubmit={handleSubmit}
    >

      <h1>
        User Form
      </h1>


      {/* ======================================================
          NORMAL FIELDS
      ====================================================== */}

      <h2>
        Normal Form
      </h2>


      {/* NAME */}

      <input
        type="text"
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={handleChange}
      />


      {/* EMAIL */}

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
      />


      {/* PASSWORD */}

      <input
        type="password"
        name="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
      />


      {/* AGE */}

      <input
        type="number"
        name="age"
        placeholder="Age"
        value={form.age}
        onChange={handleChange}
      />


      {/* GENDER */}

      <div>

        <label>
          <input
            type="radio"
            name="gender"
            value="male"
            checked={
              form.gender === "male"
            }
            onChange={handleChange}
          />

          Male
        </label>


        <label>
          <input
            type="radio"
            name="gender"
            value="female"
            checked={
              form.gender === "female"
            }
            onChange={handleChange}
          />

          Female
        </label>

      </div>


      {/* COUNTRY */}

      <select
        name="country"
        value={form.country}
        onChange={handleChange}
      >

        <option value="">
          Select Country
        </option>

        {Object.keys(
          locationData
        ).map((country) => (

          <option
            key={country}
            value={country}
          >
            {country}
          </option>

        ))}

      </select>


      {/* STATE */}

      <select
        name="state"
        value={form.state}
        onChange={handleChange}
        disabled={!form.country}
      >

        <option value="">
          Select State
        </option>

        {stateOptions.map(
          (state) => (

            <option
              key={state}
              value={state}
            >
              {state}
            </option>

          )
        )}

      </select>


      {/* CITY */}

      <select
        name="city"
        value={form.city}
        onChange={handleChange}
        disabled={!form.state}
      >

        <option value="">
          Select City
        </option>

        {cityOptions.map(
          (city) => (

            <option
              key={city}
              value={city}
            >
              {city}
            </option>

          )
        )}

      </select>


      {/* SKILLS */}

      <h3>
        Skills
      </h3>

      {[
        "React",
        "Node",
        "Express",
        "MongoDB",
        "SQL",
      ].map((skill) => (

        <label key={skill}>

          <input
            type="checkbox"
            name="skills"
            value={skill}
            checked={
              form.skills.includes(
                skill
              )
            }
            onChange={handleChange}
          />

          {skill}

        </label>

      ))}


      {/* HOBBIES */}

      <h3>
        Hobbies
      </h3>

      {hobbyOptions.map(
        (hobby) => (

          <label
            key={hobby.value}
          >

            <input
              type="checkbox"
              name="hobbies"
              value={hobby.value}
              checked={
                form.hobbies.includes(
                  hobby.value
                )
              }
              onChange={handleChange}
            />

            {hobby.label}

          </label>

        )
      )}


      {/* LANGUAGES */}

      <h3>
        Languages
      </h3>

      <Select
        isMulti
        options={languageOptions}
        value={languageOptions.filter(
          (item) =>
            form.languages.includes(
              item.value
            )
        )}
        onChange={
          handleLanguageChange
        }
      />


      {/* SPORTS */}

      <h3>
        Sports
      </h3>

      <select
        name="sports"
        value={form.sports}
        onChange={handleChange}
      >

        <option value="">
          Select Sport
        </option>

        {sportsOptions.map(
          (sport) => (

            <option
              key={sport.value}
              value={sport.value}
            >
              {sport.label}
            </option>

          )
        )}

      </select>


      {/* BIO */}

      <textarea
        name="bio"
        placeholder="Bio"
        value={form.bio}
        onChange={handleChange}
      />


      {/* DATE */}

      <input
        type="date"
        name="date"
        value={form.date}
        onChange={handleChange}
      />


      {/* TIME */}

      <input
        type="time"
        name="time"
        value={form.time}
        onChange={handleChange}
      />


      {/* PROFILE PICTURE */}

      <input
        type="file"
        name="profilePicture"
        accept="image/*"
        onChange={handleChange}
      />


      {/* DOCUMENTS */}

      <input
        type="file"
        name="documents"
        multiple
        onChange={handleChange}
      />

{/* =============================================================================================== */}
      {/* ======================================================
          EXPERIENCE
      ====================================================== */}

      <hr />

      <h2>
        Experience
      </h2>


      <button
        type="button"
        onClick={addExperience}
      >
        + Add Experience
      </button>


      {form.experience.map(
        (experience, index) => {

          const experienceStateOptions =
            experience.country
              ? Object.keys(
                  locationData[
                    experience.country
                  ] || {}
                )
              : [];


          const experienceCityOptions =
            experience.country &&
            experience.state
              ? locationData[
                  experience.country
                ]?.[
                  experience.state
                ] || []
              : [];


          return (

            <div
              key={index}
              style={{
                border:
                  "1px solid #ccc",
                padding: "20px",
                marginTop: "20px",
              }}
            >

              <h3>
                Experience {index + 1}
              </h3>


              {/* NAME */}

              <input
                type="text"
                name="name"
                placeholder="Name"
                value={
                  experience.name
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* EMAIL */}

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={
                  experience.email
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* PASSWORD */}

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={
                  experience.password
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* AGE */}

              <input
                type="number"
                name="age"
                placeholder="Age"
                value={
                  experience.age
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* GENDER */}

              <div>

                <label>

                  <input
                    type="radio"
                    name={`gender-${index}`}
                    value="male"
                    checked={
                      experience.gender ===
                      "male"
                    }
                    onChange={(e) =>
                      handleExperienceChange(
                        index,
                        {
                          target: {
                            name:
                              "gender",
                            value:
                              "male",
                            type:
                              "radio",
                          },
                        }
                      )
                    }
                  />

                  Male

                </label>


                <label>

                  <input
                    type="radio"
                    name={`gender-${index}`}
                    value="female"
                    checked={
                      experience.gender ===
                      "female"
                    }
                    onChange={(e) =>
                      handleExperienceChange(
                        index,
                        {
                          target: {
                            name:
                              "gender",
                            value:
                              "female",
                            type:
                              "radio",
                          },
                        }
                      )
                    }
                  />

                  Female

                </label>

              </div>


              {/* COUNTRY */}

              <select
                name="country"
                value={
                  experience.country
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              >

                <option value="">
                  Select Country
                </option>

                {Object.keys(
                  locationData
                ).map(
                  (country) => (

                    <option
                      key={country}
                      value={country}
                    >
                      {country}
                    </option>

                  )
                )}

              </select>


              {/* STATE */}

              <select
                name="state"
                value={
                  experience.state
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
                disabled={
                  !experience.country
                }
              >

                <option value="">
                  Select State
                </option>

                {experienceStateOptions.map(
                  (state) => (

                    <option
                      key={state}
                      value={state}
                    >
                      {state}
                    </option>

                  )
                )}

              </select>


              {/* CITY */}

              <select
                name="city"
                value={
                  experience.city
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
                disabled={
                  !experience.state
                }
              >

                <option value="">
                  Select City
                </option>

                {experienceCityOptions.map(
                  (city) => (

                    <option
                      key={city}
                      value={city}
                    >
                      {city}
                    </option>

                  )
                )}

              </select>


              {/* SKILLS */}

              <h4>
                Skills
              </h4>

              {[
                "React",
                "Node",
                "Express",
                "MongoDB",
                "SQL",
              ].map((skill) => (

                <label key={skill}>

                  <input
                    type="checkbox"
                    name="skills"
                    value={skill}
                    checked={
                      experience.skills.includes(
                        skill
                      )
                    }
                    onChange={(e) =>
                      handleExperienceChange(
                        index,
                        e
                      )
                    }
                  />

                  {skill}

                </label>

              ))}


              {/* HOBBIES */}

              <h4>
                Hobbies
              </h4>

              {hobbyOptions.map(
                (hobby) => (

                  <label
                    key={
                      hobby.value
                    }
                  >

                    <input
                      type="checkbox"
                      name="hobbies"
                      value={
                        hobby.value
                      }
                      checked={
                        experience.hobbies.includes(
                          hobby.value
                        )
                      }
                      onChange={(e) =>
                        handleExperienceChange(
                          index,
                          e
                        )
                      }
                    />

                    {hobby.label}

                  </label>

                )
              )}


              {/* LANGUAGES */}

              <h4>
                Languages
              </h4>

              <Select
                isMulti
                options={
                  languageOptions
                }
                value={
                  languageOptions.filter(
                    (item) =>
                      experience.languages.includes(
                        item.value
                      )
                  )
                }
                onChange={(
                  selectedOptions
                ) =>
                  handleExperienceLanguageChange(
                    index,
                    selectedOptions
                  )
                }
              />


              {/* SPORTS */}

              <h4>
                Sports
              </h4>

              <select
                name="sports"
                value={
                  experience.sports
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              >

                <option value="">
                  Select Sport
                </option>

                {sportsOptions.map(
                  (sport) => (

                    <option
                      key={
                        sport.value
                      }
                      value={
                        sport.value
                      }
                    >
                      {sport.label}
                    </option>

                  )
                )}

              </select>


              {/* BIO */}

              <textarea
                name="bio"
                placeholder="Bio"
                value={
                  experience.bio
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* DATE */}

              <input
                type="date"
                name="date"
                value={
                  experience.date
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* TIME */}

              <input
                type="time"
                name="time"
                value={
                  experience.time
                }
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* PROFILE PICTURE */}

              <input
                type="file"
                name="profilePicture"
                accept="image/*"
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* DOCUMENTS */}

              <input
                type="file"
                name="documents"
                multiple
                onChange={(e) =>
                  handleExperienceChange(
                    index,
                    e
                  )
                }
              />


              {/* REMOVE EXPERIENCE */}

              <br />

              <button
                type="button"
                onClick={() =>
                  removeExperience(
                    index
                  )
                }
              >
                - Remove Experience
              </button>

            </div>

          );
        }
      )}


      {/* ======================================================
          PHONE
      ====================================================== */}

      <hr />

      <h2>
        Phone Numbers
      </h2>


      <button
        type="button"
        onClick={addPhone}
      >
        + Add Phone
      </button>


      {form.phone.map(
        (phone, index) => (

          <div
            key={index}
            style={{
              border:
                "1px solid #ccc",
              padding: "15px",
              marginTop: "15px",
            }}
          >

            <h3>
              Phone {index + 1}
            </h3>


            {/* PHONE NUMBER */}

            <input
              type="tel"
              name="number"
              placeholder="Phone Number"
              value={
                phone.number
              }
              onChange={(e) =>
                handlePhoneChange(
                  index,
                  e
                )
              }
            />


            {/* PHONE TYPE */}

            <div>

              <label>

                <input
                  type="radio"
                  name={`phone-type-${index}`}
                  value="personal"
                  checked={
                    phone.type ===
                    "personal"
                  }
                  onChange={(e) =>
                    handlePhoneChange(
                      index,
                      e
                    )
                  }
                />

                Personal

              </label>


              <label>

                <input
                  type="radio"
                  name={`phone-type-${index}`}
                  value="professional"
                  checked={
                    phone.type ===
                    "professional"
                  }
                  onChange={(e) =>
                    handlePhoneChange(
                      index,
                      e
                    )
                  }
                />

                Professional

              </label>

            </div>


            {/* REMOVE PHONE */}

            <button
              type="button"
              onClick={() =>
                removePhone(index)
              }
            >
              - Remove Phone
            </button>

          </div>

        )
      )}


      {/* ======================================================
          SUBMIT
      ====================================================== */}

      <br />

      <button type="submit">
        Submit
      </button>

    </form>
  );
}


export default FormOne;