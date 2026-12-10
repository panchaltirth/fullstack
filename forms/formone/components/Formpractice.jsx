import { useEffect, useRef, useState } from "react";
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

const skillOptions = ["React", "Node", "Express", "MongoDB", "SQL"];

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
// INITIAL FORM
// ============================================================

const initialForm = {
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

  experience: [],
  phone: [],
};

// ============================================================
// EXPERIENCE INITIAL OBJECT
// ============================================================

const initialExperience = {
  _id: "",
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
};

// ============================================================
// COMPONENT
// ============================================================

export const FormPractice = () => {
  const [form, setForm] = useState(initialForm);
  const [user, setUser] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const formRef = useRef(null);

  // ============================================================
  // MAIN FORM LOCATION OPTIONS
  // ============================================================

  const stateOptions = form.country
    ? Object.keys(locationData[form.country] || {})
    : [];

  const cityOptions =
    form.country && form.state
      ? locationData[form.country]?.[form.state] || []
      : [];

  // ============================================================
  // MAIN FORM CHANGE HANDLER
  // ============================================================

  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;

    console.log("INPUT EVENT:", {
      name,
      value,
      type,
      checked,
      files,
    });

    // ==========================================================
    // SKILLS
    // ==========================================================

    if (type === "checkbox" && name === "skills") {
      setForm((prev) => {
        return {
          ...prev,
          skills: checked
            ? [...prev.skills, value]
            : prev.skills.filter((item) => item !== value),
        };
      });

      return;
    }

    // ==========================================================
    // HOBBIES
    // ==========================================================

    if (type === "checkbox" && name === "hobbies") {
      setForm((prev) => {
        return {
          ...prev,
          hobbies: checked
            ? [...prev.hobbies, value]
            : prev.hobbies.filter((item) => item !== value),
        };
      });

      return;
    }

    // ==========================================================
    // NORMAL INPUTS
    // ==========================================================

    setForm((prev) => {
      return {
        ...prev,
        [name]: value,
      };
    });

    // ==========================================================
    // PROFILE PICTURE
    // ==========================================================

    if (type === "file") {
      if (name === "profilePicture") {
        setForm((prev) => {
          return {
            ...prev,
            profilePicture: files[0] || null,
          };
        });
      }
    }

    // ==========================================================
    // DOCUMENTS
    // ==========================================================

    if (type === "file") {
      if (name === "documents") {
        console.log("FILES:", files);

        setForm((prev) => {
          return {
            ...prev,
            documents: Array.from(files),
          };
        });
      }
    }

    // ==========================================================
    // COUNTRY
    // ==========================================================

    if (name === "country") {
      setForm((prev) => {
        return {
          ...prev,
          country: value,
          state: "",
          city: "",
        };
      });
    }

    // ==========================================================
    // STATE
    // ==========================================================

    if (name === "state") {
      setForm((prev) => ({
        ...prev,
        state: value,
        city: "",
      }));
    }
  };

  // ============================================================
  // FORM DEBUG
  // ============================================================

  useEffect(() => {
    console.log("FORM:", form);
  }, [form]);

  // ============================================================
  // LANGUAGE CHANGE
  // ============================================================

  const handleLanguageChange = (selectedOptions) => {
    console.log("SELECTED OPTIONS:", selectedOptions);

    const languages = selectedOptions
      ? selectedOptions.map((item) => item.value)
      : [];

    setForm((prev) => {
      return {
        ...prev,
        languages,
      };
    });
  };

  // ============================================================
  // ADD EXPERIENCE
  // ============================================================

  const addExperience = () => {
    setForm((prev) => {
      return {
        ...prev,
        experience: [
          ...prev.experience,
          {
            ...initialExperience,
            _id: Date.now(),
          },
        ],
      };
    });
  };

  // ============================================================
  // REMOVE EXPERIENCE
  // ============================================================

  const removeExperience = (index) => {
    setForm((prev) => {
      return {
        ...prev,
        experience: prev.experience.filter((_, i) => i !== index),
      };
    });
  };

  // ============================================================
  // ADD PHONE
  // ============================================================

  const addPhone = () => {
    setForm((prev) => {
      return {
        ...prev,
        phone: [
          ...prev.phone,
          {
            number: "",
            type: "personal",
          },
        ],
      };
    });
  };

  // ============================================================
  // REMOVE PHONE
  // ============================================================

  const removePhone = (index) => {
    setForm((prev) => ({
      ...prev,
      phone: prev.phone.filter((_, i) => i !== index),
    }));
  };

  // ============================================================
  // PHONE CHANGE
  // ============================================================

  const handlePhoneChange = (index, e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      return {
        ...prev,
        phone: prev.phone.map((item, i) => {
          return i === index
            ? {
                ...item,
                [name]: value,
              }
            : item;
        }),
      };
    });
  };

  const FileAddDetails = (file, remove) => {
    console.log("FILE:", file);
    return (
      <>
        <span>Newly Added File Name: {file.name}</span>
        <button onClick={remove}>Remove File</button>
      </>
    );
  };
  const removeFile = () => {
    setForm((prev) => {
      return {
        ...prev,
        profilePicture: null,
      };
    });
  };
  // ============================================================
  // EXPERIENCE CHANGE HANDLER
  // ============================================================

  const handleExperienceChange = (index, e) => {
    const { name, value, type, checked, files } = e.target;

    console.log("INPUT EVENT:", {
      name,
      value,
      type,
      checked,
      files,
    });

    setForm((prev) => ({
      ...prev,

      experience: prev.experience.map((item, i) => {
        if (i !== index) {
          return item;
        }

        // ======================================================
        // SKILLS
        // ======================================================

        if (name === "skills") {
          return {
            ...item,
            skills: checked
              ? [...item.skills, value]
              : item.skills.filter((skill) => skill !== value),
          };
        }

        // ======================================================
        // HOBBIES
        // ======================================================

        if (name === "hobbies") {
          return {
            ...item,
            hobbies: checked
              ? [...item.hobbies, value]
              : item.hobbies.filter((hobby) => hobby !== value),
          };
        }

        // ======================================================
        // COUNTRY
        // ======================================================

        if (name === "country") {
          return {
            ...item,
            country: value,
            state: "",
            city: "",
          };
        }

        // ======================================================
        // STATE
        // ======================================================

        if (name === "state") {
          return {
            ...item,
            state: value,
            city: "",
          };
        }

        // ======================================================
        // PROFILE PICTURE
        // ======================================================

        if (name === "profilePicture") {
          const file = files?.[0];

          if (!file) {
            return item;
          }

          return {
            ...item,
            profilePicture: file,
          };
        }

        // ======================================================
        // DOCUMENTS
        // ======================================================

        if (name === "documents") {
          const documents = Array.from(files || []);

          return {
            ...item,
            documents: [...item.documents, ...documents],
          };
        }

        // ======================================================
        // NORMAL INPUTS
        // ======================================================

        return {
          ...item,
          [name]: value,
        };
      }),
    }));
  };

  // ============================================================
  // EXPERIENCE LANGUAGE CHANGE
  // ============================================================

  const handleExperienceLanguageChange = (index, selectedOptions) => {
    const languages = selectedOptions
      ? selectedOptions.map((item) => item.value)
      : [];

    setForm((prev) => {
      return {
        ...prev,
        experience: prev.experience.map((item, i) => {
          return i === index
            ? {
                ...item,
                languages,
              }
            : item;
        }),
      };
    });
  };

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("FORM DATA:", form);

    setUser(form);
  };

  // ============================================================
  // JSX
  // ============================================================

  return (
    <>
      <div
        style={{
          padding: "30px",
        }}
      >
        <form ref={formRef} onSubmit={handleSubmit}>
          {/* ==================================================
              BASIC INFORMATION
          ================================================== */}

          <h2>Basic Information</h2>

          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
          />

          <br />
          <br />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />

          <br />
          <br />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />

          <br />
          <br />

          <input
            type="number"
            name="age"
            placeholder="Age"
            value={form.age}
            onChange={handleChange}
          />

          <br />
          <br />

          {/* ==================================================
              GENDER
          ================================================== */}

          <strong>Gender</strong>

          <div>
            <label>
              <input
                type="radio"
                name="gender"
                value="male"
                checked={form.gender === "male"}
                onChange={handleChange}
              />
              Male
            </label>

            <label
              style={{
                marginLeft: "15px",
              }}
            >
              <input
                type="radio"
                name="gender"
                value="female"
                checked={form.gender === "female"}
                onChange={handleChange}
              />
              Female
            </label>
          </div>

          <br />

          {/* ==================================================
              LOCATION
          ================================================== */}

          <h3>Location</h3>

          <select name="country" value={form.country} onChange={handleChange}>
            <option value="">Select Country</option>

            {Object.keys(locationData).map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          <br />
          <br />

          <select
            name="state"
            value={form.state}
            disabled={!form.country}
            onChange={handleChange}
          >
            <option value="">Select State</option>

            {stateOptions.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>

          <br />
          <br />

          <select
            name="city"
            value={form.city}
            disabled={!form.state}
            onChange={handleChange}
          >
            <option value="">Select City</option>

            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          {/* ==================================================
              SKILLS
          ================================================== */}

          <h3>Skills</h3>

          {skillOptions.map((skill) => (
            <label
              key={skill}
              style={{
                marginRight: "10px",
              }}
            >
              <input
                type="checkbox"
                name="skills"
                value={skill}
                checked={form.skills.includes(skill)}
                onChange={handleChange}
              />

              {skill}
            </label>
          ))}

          {/* ==================================================
              HOBBIES
          ================================================== */}

          <h3>Hobbies</h3>

          {hobbyOptions.map((hobby) => (
            <label
              key={hobby.value}
              style={{
                display: "block",
              }}
            >
              <input
                type="checkbox"
                name="hobbies"
                value={hobby.value}
                checked={form.hobbies.includes(hobby.value)}
                onChange={handleChange}
              />

              {hobby.label}
            </label>
          ))}

          {/* ==================================================
              LANGUAGES
          ================================================== */}

          <h3>Languages</h3>

          <Select
            isMulti
            options={languageOptions}
            value={languageOptions.filter((item) =>
              form.languages.includes(item.value),
            )}
            onChange={handleLanguageChange}
          />

          {/* ==================================================
              SPORTS
          ================================================== */}

          <h3>Sports</h3>

          <select name="sports" value={form.sports} onChange={handleChange}>
            <option value="">Select Sport</option>

            {sportsOptions.map((sport) => (
              <option key={sport.value} value={sport.value}>
                {sport.label}
              </option>
            ))}
          </select>

          <br />
          <br />

          {/* ==================================================
              BIO
          ================================================== */}

          <textarea
            name="bio"
            placeholder="Bio"
            value={form.bio}
            onChange={handleChange}
          />

          <br />
          <br />

          {/* ==================================================
              DATE
          ================================================== */}

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
          />

          <br />
          <br />

          {/* ==================================================
              TIME
          ================================================== */}

          <input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
          />

          <br />
          <br />

          {/* ==================================================
              PROFILE PICTURE
          ================================================== */}

          <h3>Profile Picture</h3>

          <input
            type="file"
            name="profilePicture"
            accept="image/*"
            onChange={handleChange}
          />
          {form.profilePicture ? (
            <FileAddDetails file={form.profilePicture} remove={removeFile} />
          ) : null}
          {/* ==================================================
              DOCUMENTS
          ================================================== */}

          <h3>Documents</h3>

          <input
            type="file"
            name="documents"
            multiple
            onChange={handleChange}
          />

          <hr />

          {/* ==================================================
              EXPERIENCE
          ================================================== */}

          <h2>Experience</h2>

          <button type="button" onClick={addExperience}>
            + Add Experience
          </button>

          {/* ==================================================
              EXPERIENCE LIST
          ================================================== */}

          {form.experience.map((experience, index) => {
            const experienceStateOptions = experience.country
              ? Object.keys(locationData[experience.country] || {})
              : [];

            const experienceCityOptions =
              experience.country && experience.state
                ? locationData[experience.country]?.[experience.state] || []
                : [];

            return (
              <div
                key={experience._id || index}
                style={{
                  border: "1px solid #ccc",
                  padding: "20px",
                  marginTop: "20px",
                }}
              >
                <h3>Experience {index + 1}</h3>

                {/* ------------------------------------------
                    EXPERIENCE NAME
                ------------------------------------------ */}

                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={experience.name}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE EMAIL
                ------------------------------------------ */}

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={experience.email}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE PASSWORD
                ------------------------------------------ */}

                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={experience.password}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE AGE
                ------------------------------------------ */}

                <input
                  type="number"
                  name="age"
                  placeholder="Age"
                  value={experience.age}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE GENDER
                ------------------------------------------ */}

                <strong>Gender</strong>

                <div>
                  <label>
                    <input
                      type="radio"
                      name={`gender-${index}`}
                      value="male"
                      checked={experience.gender === "male"}
                      onChange={(e) => handleExperienceChange(index, e)}
                    />
                    Male
                  </label>

                  <label
                    style={{
                      marginLeft: "15px",
                    }}
                  >
                    <input
                      type="radio"
                      name={`gender-${index}`}
                      value="female"
                      checked={experience.gender === "female"}
                      onChange={(e) => handleExperienceChange(index, e)}
                    />
                    Female
                  </label>
                </div>

                <br />

                {/* ------------------------------------------
                    EXPERIENCE COUNTRY
                ------------------------------------------ */}

                <select
                  name="country"
                  value={experience.country}
                  onChange={(e) => handleExperienceChange(index, e)}
                >
                  <option value="">Select Country</option>

                  {Object.keys(locationData).map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE STATE
                ------------------------------------------ */}

                <select
                  name="state"
                  value={experience.state}
                  disabled={!experience.country}
                  onChange={(e) => handleExperienceChange(index, e)}
                >
                  <option value="">Select State</option>

                  {experienceStateOptions.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE CITY
                ------------------------------------------ */}

                <select
                  name="city"
                  value={experience.city}
                  disabled={!experience.state}
                  onChange={(e) => handleExperienceChange(index, e)}
                >
                  <option value="">Select City</option>

                  {experienceCityOptions.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>

                {/* ------------------------------------------
                    EXPERIENCE SKILLS
                ------------------------------------------ */}

                <h4>Skills</h4>

                {skillOptions.map((skill) => (
                  <label
                    key={skill}
                    style={{
                      marginRight: "10px",
                    }}
                  >
                    <input
                      type="checkbox"
                      name="skills"
                      value={skill}
                      checked={experience.skills.includes(skill)}
                      onChange={(e) => handleExperienceChange(index, e)}
                    />

                    {skill}
                  </label>
                ))}

                {/* ------------------------------------------
                    EXPERIENCE HOBBIES
                ------------------------------------------ */}

                <h4>Hobbies</h4>

                {hobbyOptions.map((hobby) => (
                  <label
                    key={hobby.value}
                    style={{
                      display: "block",
                    }}
                  >
                    <input
                      type="checkbox"
                      name="hobbies"
                      value={hobby.value}
                      checked={experience.hobbies.includes(hobby.value)}
                      onChange={(e) => handleExperienceChange(index, e)}
                    />

                    {hobby.label}
                  </label>
                ))}

                {/* ------------------------------------------
                    EXPERIENCE LANGUAGES
                ------------------------------------------ */}

                <h4>Languages</h4>

                <Select
                  isMulti
                  options={languageOptions}
                  value={languageOptions.filter((item) =>
                    experience.languages.includes(item.value),
                  )}
                  onChange={(selectedOptions) =>
                    handleExperienceLanguageChange(index, selectedOptions)
                  }
                />

                {/* ------------------------------------------
                    EXPERIENCE SPORTS
                ------------------------------------------ */}

                <h4>Sports</h4>

                <select
                  name="sports"
                  value={experience.sports}
                  onChange={(e) => handleExperienceChange(index, e)}
                >
                  <option value="">Select Sport</option>

                  {sportsOptions.map((sport) => (
                    <option key={sport.value} value={sport.value}>
                      {sport.label}
                    </option>
                  ))}
                </select>

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE BIO
                ------------------------------------------ */}

                <textarea
                  name="bio"
                  placeholder="Bio"
                  value={experience.bio}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE DATE
                ------------------------------------------ */}

                <input
                  type="date"
                  name="date"
                  value={experience.date}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE TIME
                ------------------------------------------ */}

                <input
                  type="time"
                  name="time"
                  value={experience.time}
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    EXPERIENCE PROFILE PICTURE
                ------------------------------------------ */}

                <h4>Profile Picture</h4>

                <input
                  type="file"
                  name="profilePicture"
                  accept="image/*"
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                {/* ------------------------------------------
                    EXPERIENCE DOCUMENTS
                ------------------------------------------ */}

                <h4>Documents</h4>

                <input
                  type="file"
                  name="documents"
                  multiple
                  onChange={(e) => handleExperienceChange(index, e)}
                />

                <br />
                <br />

                {/* ------------------------------------------
                    REMOVE EXPERIENCE
                ------------------------------------------ */}

                <button type="button" onClick={() => removeExperience(index)}>
                  - Remove Experience
                </button>
              </div>
            );
          })}

          <br />
          <br />

          {/* ====================================================
              PHONE
          ==================================================== */}

          <hr />

          <h2>Phone Numbers</h2>

          <button type="button" onClick={addPhone}>
            + Add Phone
          </button>

          {form.phone.map((phone, index) => (
            <div
              key={index}
              style={{
                border: "1px solid #ccc",
                padding: "15px",
                marginTop: "15px",
              }}
            >
              <h3>Phone {index + 1}</h3>

              <input
                type="tel"
                name="number"
                placeholder="Phone Number"
                value={phone.number}
                onChange={(e) => handlePhoneChange(index, e)}
              />

              <br />
              <br />

              <label>
                <input
                  type="radio"
                  name={`phone-type-${index}`}
                  value="personal"
                  checked={phone.type === "personal"}
                  onChange={(e) => handlePhoneChange(index, e)}
                />
                Personal
              </label>

              <label>
                <input
                  type="radio"
                  name={`phone-type-${index}`}
                  value="professional"
                  checked={phone.type === "professional"}
                  onChange={(e) => handlePhoneChange(index, e)}
                />
                Professional
              </label>

              <br />
              <br />

              <button type="button" onClick={() => removePhone(index)}>
                - Remove Phone
              </button>
            </div>
          ))}

          {/* ==================================================
              SUBMIT
          ================================================== */}

          <button type="submit" disabled={loading}>
            Submit
          </button>
        </form>

        {/* ==================================================
            DEBUG OUTPUT
        ================================================== */}

        <pre>{JSON.stringify(user, null, 2)}</pre>
      </div>
    </>
  );
};
