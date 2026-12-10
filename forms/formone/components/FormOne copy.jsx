import { useEffect, useRef, useState } from "react";
import Select from "react-select";

export const FormOne = () => {
  // =====================================================
  // INITIAL FORM STATE
  // =====================================================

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
  };

  const [form, setForm] = useState(initialForm);

  // Used for resetting native inputs,
  // especially file inputs
  const formRef = useRef(null);

  // =====================================================
  // HOBBY OPTIONS
  // =====================================================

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

  // =====================================================
  // SPORTS OPTIONS
  // =====================================================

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
    { value: "boxing", label: "Boxing" },
    { value: "wrestling", label: "Wrestling" },
    { value: "athletics", label: "Athletics" },
    { value: "cycling", label: "Cycling" },
    { value: "table-tennis", label: "Table Tennis" },
  ];

  // =====================================================
  // LOCATION DATA
  // =====================================================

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

  // =====================================================
  // STATE OPTIONS
  // =====================================================

  const stateOptions = form.country
    ? Object.keys(locationData[form.country] || {})
    : [];

  // =====================================================
  // CITY OPTIONS
  // =====================================================

  const cityOptions =
    form.country && form.state
      ? locationData[form.country]?.[form.state] || []
      : [];

  // =====================================================
  // LANGUAGE OPTIONS
  // =====================================================

  const languageOptions = [
    {
      value: "javascript",
      label: "JavaScript",
    },
    {
      value: "typescript",
      label: "TypeScript",
    },
    {
      value: "python",
      label: "Python",
    },
    {
      value: "java",
      label: "Java",
    },
    {
      value: "go",
      label: "Go",
    },
  ];

  // =====================================================
  // HANDLE ALL NORMAL INPUTS
  // =====================================================

  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;

    console.log("INPUT EVENT:", {
      name,
      value,
      type,
      checked,
      files,
    });

    // ===================================================
    // RADIO
    // ===================================================

    if (type === "radio") {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));

      return;
    }

    // ===================================================
    // CHECKBOX - SKILLS
    // ===================================================

    if (type === "checkbox" && name === "skills") {
      setForm((prev) => ({
        ...prev,

        skills: checked
          ? [...prev.skills, value]
          : prev.skills.filter((skill) => skill !== value),
      }));

      return;
    }

    // ===================================================
    // CHECKBOX - HOBBIES
    // ===================================================

    if (type === "checkbox" && name === "hobbies") {
      setForm((prev) => ({
        ...prev,

        hobbies: checked
          ? [...prev.hobbies, value]
          : prev.hobbies.filter((hobby) => hobby !== value),
      }));

      return;
    }

    // ===================================================
    // COUNTRY
    // ===================================================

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

    // ===================================================
    // STATE
    // ===================================================

    if (name === "state") {
      setForm((prev) => ({
        ...prev,

        state: value,

        // Reset dependent city
        city: "",
      }));

      return;
    }

    // ===================================================
    // SINGLE FILE - PROFILE PICTURE
    // ===================================================

    if (type === "file" && name === "profilePicture") {
      setForm((prev) => ({
        ...prev,

        profilePicture: files?.[0] || null,
      }));

      return;
    }

    // ===================================================
    // MULTIPLE FILES - DOCUMENTS
    // ===================================================

    if (type === "file" && name === "documents") {
      setForm((prev) => ({
        ...prev,

        documents: Array.from(files || []),
      }));

      return;
    }

    // ===================================================
    // NORMAL INPUT
    // ===================================================

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // REACT SELECT - LANGUAGES
  // =====================================================

  const handleLanguageChange = (selectedOptions) => {
    const values = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];

    setForm((prev) => ({
      ...prev,
      languages: values,
    }));
  };

  // =====================================================
  // RESET FORM
  // =====================================================

  const resetForm = () => {
    // Reset native HTML inputs
    // This clears file inputs too
    formRef.current?.reset();

    // Reset React state
    setForm(initialForm);
  };

  // =====================================================
  // HANDLE SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ===================================================
    // CREATE FORMDATA
    // ===================================================

    const formData = new FormData();

    // ===================================================
    // NORMAL TEXT FIELDS
    // ===================================================

    formData.append("name", form.name);

    formData.append("email", form.email);

    formData.append("password", form.password);

    formData.append("age", form.age);

    formData.append("gender", form.gender);

    // ===================================================
    // LOCATION
    // ===================================================

    formData.append("country", form.country);

    formData.append("state", form.state);

    formData.append("city", form.city);

    // ===================================================
    // SPORTS
    // ===================================================

    formData.append("sports", form.sports);

    // ===================================================
    // BIO / DATE / TIME
    // ===================================================

    formData.append("bio", form.bio);

    formData.append("date", form.date);

    formData.append("time", form.time);

    // ===================================================
    // ARRAY FIELDS
    // ===================================================
    //
    // Convert arrays into JSON strings because
    // FormData itself doesn't send JS arrays directly.
    //
    // Backend:
    // JSON.parse(req.body.skills)
    // JSON.parse(req.body.hobbies)
    // JSON.parse(req.body.languages)
    //
    // ===================================================

    formData.append("skills", JSON.stringify(form.skills));

    formData.append("hobbies", JSON.stringify(form.hobbies));

    formData.append("languages", JSON.stringify(form.languages));

    // ===================================================
    // PROFILE PICTURE - SINGLE FILE
    // ===================================================

    if (form.profilePicture) {
      formData.append("profilePicture", form.profilePicture);
    }

    // ===================================================
    // DOCUMENTS - MULTIPLE FILES
    // ===================================================

    form.documents.forEach((file) => {
      formData.append("documents", file);
    });

    // ===================================================
    // DEBUG FORMDATA
    // =====================================================

    console.log("========== FORMDATA ==========");

    for (const [key, value] of formData.entries()) {
      console.log(key, value);
    }

    console.log("==============================");

    // ===================================================
    // SEND TO BACKEND
    // ===================================================

    try {
      const response = await fetch("http://localhost:5000/api/users", {
        method: "POST",

        // IMPORTANT:
        // Do NOT manually set Content-Type.
        // Browser automatically creates:
        // multipart/form-data; boundary=...
        body: formData,
      });

      const data = await response.json();

      console.log("Backend response:", data);

      // =================================================
      // HANDLE HTTP ERROR
      // =================================================

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      // =================================================
      // SUCCESS
      // =================================================

      alert("Form submitted successfully!");

      // =================================================
      // RESET EVERYTHING
      // =================================================

      resetForm();
    } catch (error) {
      console.error("Submit error:", error);

      alert(error.message || "Something went wrong");
    }
  };

  // =====================================================
  // WATCH FORM STATE
  // =====================================================

  useEffect(() => {
    console.log("UPDATED FORM:", form);
  }, [form]);

  // =====================================================
  // JSX
  // =====================================================

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "40px auto",
        padding: "30px",
        fontFamily: "Arial",
      }}
    >
      <h1>React Form Lab</h1>

      <form ref={formRef} onSubmit={handleSubmit}>
        {/* =================================================
            NAME
        ================================================= */}

        <div>
          <label>Name</label>
          <br />

          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            EMAIL
        ================================================= */}

        <div>
          <label>Email</label>
          <br />

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            PASSWORD
        ================================================= */}

        <div>
          <label>Password</label>
          <br />

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            AGE
        ================================================= */}

        <div>
          <label>Age</label>
          <br />

          <input
            type="number"
            name="age"
            value={form.age}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            GENDER
        ================================================= */}

        <div>
          <p>Gender</p>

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

          <br />

          <label>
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

        {/* =================================================
            SKILLS
        ================================================= */}

        <div>
          <p>Skills</p>

          <label>
            <input
              type="checkbox"
              name="skills"
              value="react"
              checked={form.skills.includes("react")}
              onChange={handleChange}
            />
            React
          </label>

          <br />

          <label>
            <input
              type="checkbox"
              name="skills"
              value="node"
              checked={form.skills.includes("node")}
              onChange={handleChange}
            />
            Node
          </label>

          <br />

          <label>
            <input
              type="checkbox"
              name="skills"
              value="mongodb"
              checked={form.skills.includes("mongodb")}
              onChange={handleChange}
            />
            MongoDB
          </label>

          <br />

          <label>
            <input
              type="checkbox"
              name="skills"
              value="docker"
              checked={form.skills.includes("docker")}
              onChange={handleChange}
            />
            Docker
          </label>
        </div>

        <br />

        {/* =================================================
            HOBBIES
        ================================================= */}

        <div>
          <p>Hobbies</p>

          {hobbyOptions.map((hobby) => (
            <div key={hobby.value}>
              <label>
                <input
                  type="checkbox"
                  name="hobbies"
                  value={hobby.value}
                  checked={form.hobbies.includes(hobby.value)}
                  onChange={handleChange}
                />

                {hobby.label}
              </label>
            </div>
          ))}
        </div>

        <br />

        {/* =================================================
            SPORTS
        ================================================= */}

        <div>
          <label>Sports</label>
          <br />

          <select name="sports" value={form.sports} onChange={handleChange}>
            <option value="">Select Sport</option>

            {sportsOptions.map((sport) => (
              <option key={sport.value} value={sport.value}>
                {sport.label}
              </option>
            ))}
          </select>
        </div>

        <br />

        {/* =================================================
            COUNTRY
        ================================================= */}

        <div>
          <label>Country</label>
          <br />

          <select name="country" value={form.country} onChange={handleChange}>
            <option value="">Select Country</option>

            <option value="india">India</option>

            <option value="usa">USA</option>

            <option value="uk">UK</option>

            <option value="canada">Canada</option>
          </select>
        </div>

        <br />

        {/* =================================================
            STATE
        ================================================= */}

        <div>
          <label>State</label>
          <br />

          <select
            name="state"
            value={form.state}
            onChange={handleChange}
            disabled={!form.country}
          >
            <option value="">Select State</option>

            {stateOptions.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <br />

        {/* =================================================
            CITY
        ================================================= */}

        <div>
          <label>City</label>
          <br />

          <select
            name="city"
            value={form.city}
            onChange={handleChange}
            disabled={!form.state}
          >
            <option value="">Select City</option>

            {cityOptions.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <br />

        {/* =================================================
            LANGUAGES
        ================================================= */}

        <div>
          <label>Programming Languages</label>

          <br />

          <Select
            isMulti
            options={languageOptions}
            value={languageOptions.filter((item) =>
              form.languages.includes(item.value),
            )}
            onChange={handleLanguageChange}
            placeholder="Select languages..."
          />
        </div>

        <br />

        {/* =================================================
            BIO
        ================================================= */}

        <div>
          <label>Bio</label>
          <br />

          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            placeholder="Tell us about yourself"
            rows={5}
          />
        </div>

        <br />

        {/* =================================================
            DATE
        ================================================= */}

        <div>
          <label>Date</label>
          <br />

          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            TIME
        ================================================= */}

        <div>
          <label>Time</label>
          <br />

          <input
            type="time"
            name="time"
            value={form.time}
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            PROFILE PICTURE
        ================================================= */}

        <div>
          <label>Profile Picture</label>

          <br />

          <input
            type="file"
            name="profilePicture"
            accept="image/*"
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            DOCUMENTS
        ================================================= */}

        <div>
          <label>Documents</label>

          <br />

          <input
            type="file"
            name="documents"
            multiple
            onChange={handleChange}
          />
        </div>

        <br />

        {/* =================================================
            SUBMIT
        ================================================= */}

        <button type="submit">Submit Form</button>
      </form>

      {/* =================================================
          DEBUG
      ================================================= */}

      <hr />

      <h2>Current Form State</h2>

      <pre>
        {JSON.stringify(
          {
            ...form,

            profilePicture: form.profilePicture?.name || null,

            documents: form.documents?.map((doc) => doc.name) || [],
          },
          null,
          2,
        )}
      </pre>
    </div>
  );
};
