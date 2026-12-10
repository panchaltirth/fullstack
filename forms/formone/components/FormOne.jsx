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

const createExistingFile = (file) => {
  if (!file) return null;

  return {
    kind: "existing",
    id: file.id || file._id || file.fileId,
    name: file.name || file.filename || "Unnamed file",
    url: file.url || file.path || "",
  };
};

const createNewFile = (file) => {
  return {
    kind: "new",
    file,
  };
};

// ============================================================
// EMPTY EXPERIENCE
// ============================================================

const createEmptyExperience = () => ({
  _id: null,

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
// NORMALIZE SERVER FILE
// ============================================================

const normalizeServerFile = (file) => {
  if (!file) return null;

  return {
    kind: "existing",
    id: file.id || file._id || file.fileId,
    name: file.name || file.filename || "Unnamed file",
    url: file.url || file.path || "",
  };
};

// ============================================================
// NORMALIZE SERVER EXPERIENCE
// ============================================================

const normalizeExperience = (experience) => {
  return {
    _id: experience._id || experience.id || null,

    name: experience.name || "",
    email: experience.email || "",
    password: experience.password || "",
    age: experience.age || "",
    gender: experience.gender || "",

    country: experience.country || "",
    state: experience.state || "",
    city: experience.city || "",

    skills: Array.isArray(experience.skills) ? experience.skills : [],

    hobbies: Array.isArray(experience.hobbies) ? experience.hobbies : [],

    languages: Array.isArray(experience.languages) ? experience.languages : [],

    sports: experience.sports || "",

    bio: experience.bio || "",
    date: experience.date || "",
    time: experience.time || "",

    profilePicture: normalizeServerFile(experience.profilePicture),

    documents: Array.isArray(experience.documents)
      ? experience.documents.map(normalizeServerFile).filter(Boolean)
      : [],
  };
};

// ============================================================
// NORMALIZE COMPLETE SERVER USER
// ============================================================

const normalizeUser = (user) => {
  return {
    _id: user._id || user.id,

    name: user.name || "",
    email: user.email || "",
    password: user.password || "",
    age: user.age || "",
    gender: user.gender || "",

    country: user.country || "",
    state: user.state || "",
    city: user.city || "",

    skills: Array.isArray(user.skills) ? user.skills : [],

    hobbies: Array.isArray(user.hobbies) ? user.hobbies : [],

    languages: Array.isArray(user.languages) ? user.languages : [],

    sports: user.sports || "",

    bio: user.bio || "",
    date: user.date || "",
    time: user.time || "",

    profilePicture: normalizeServerFile(user.profilePicture),

    documents: Array.isArray(user.documents)
      ? user.documents.map(normalizeServerFile).filter(Boolean)
      : [],

    experience: Array.isArray(user.experience)
      ? user.experience.map(normalizeExperience)
      : [],

    phone: Array.isArray(user.phone) ? user.phone : [],
  };
};

// ============================================================
// COMPONENT
// ============================================================

export const FormOne = () => {
  const formRef = useRef(null);

  // ==========================================================
  // FORM STATE
  // ==========================================================

  const [form, setForm] = useState(initialForm);

  // ==========================================================
  // USERS ARRAY
  // ==========================================================

  const [users, setUsers] = useState([]);

  // ==========================================================
  // EDITING ID
  //
  // null = CREATE MODE
  // value = EDIT MODE
  // ==========================================================

  const [editingId, setEditingId] = useState(null);

  // ==========================================================
  // FILES REMOVED DURING EDIT
  // ==========================================================

  const [removedFiles, setRemovedFiles] = useState([]);

  // ==========================================================
  // LOADING
  // ==========================================================

  const [loading, setLoading] = useState(false);

  // ==========================================================
  // FETCH USERS
  // ==========================================================

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/users");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users");
      }

      /*
        Depending on your backend response:

        [
          user1,
          user2
        ]

        OR

        {
          data: [...]
        }

        Both are supported.
      */

      const usersFromApi = Array.isArray(data)
        ? data
        : data.data || data.users || [];

      setUsers(usersFromApi.map(normalizeUser));
    } catch (error) {
      console.error("Fetch Users Error:", error);
    }
  };

  // ==========================================================
  // NORMAL FIELD CHANGE
  // ==========================================================

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    // ========================================================
    // RADIO
    // ========================================================

    if (type === "radio") {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));

      return;
    }

    // ========================================================
    // SKILLS CHECKBOX
    // ========================================================

    if (name === "skills") {
      setForm((prev) => ({
        ...prev,

        skills: checked
          ? [...prev.skills, value]
          : prev.skills.filter((item) => item !== value),
      }));

      return;
    }

    // ========================================================
    // HOBBIES CHECKBOX
    // ========================================================

    if (name === "hobbies") {
      setForm((prev) => ({
        ...prev,

        hobbies: checked
          ? [...prev.hobbies, value]
          : prev.hobbies.filter((item) => item !== value),
      }));

      return;
    }

    // ========================================================
    // COUNTRY
    // ========================================================

    if (name === "country") {
      setForm((prev) => ({
        ...prev,
        country: value,
        state: "",
        city: "",
      }));

      return;
    }

    // ========================================================
    // STATE
    // ========================================================

    if (name === "state") {
      setForm((prev) => ({
        ...prev,
        state: value,
        city: "",
      }));

      return;
    }

    // ========================================================
    // MAIN PROFILE PICTURE
    // ========================================================

    if (name === "profilePicture") {
      const file = files?.[0];

      if (!file) return;

      setForm((prev) => ({
        ...prev,

        /*
          Existing file remains untouched.

          New file is stored separately.
        */

        profilePicture: createNewFile(file),
      }));

      return;
    }

    // ========================================================
    // MAIN DOCUMENTS
    // ========================================================

    if (name === "documents") {
      const newFiles = Array.from(files || []);

      setForm((prev) => ({
        ...prev,

        /*
          ADD new files.

          We do NOT replace existing documents.
        */

        documents: [...prev.documents, ...newFiles.map(createNewFile)],
      }));

      return;
    }

    // ========================================================
    // NORMAL INPUT
    // ========================================================

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================================
  // NORMAL LANGUAGE SELECT
  // ==========================================================

  const handleLanguageChange = (selectedOptions) => {
    const values = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];

    setForm((prev) => ({
      ...prev,
      languages: values,
    }));
  };

  // ==========================================================
  // ADD EXPERIENCE
  // ==========================================================

  const addExperience = () => {
    setForm((prev) => ({
      ...prev,

      experience: [...prev.experience, createEmptyExperience()],
    }));
  };

  // ==========================================================
  // REMOVE EXPERIENCE
  // ==========================================================

  const removeExperience = (index) => {
    setForm((prev) => {
      const experience = prev.experience[index];

      /*
        If this experience came from the server,
        its existing files must be marked as deleted.
      */

      if (experience) {
        if (experience.profilePicture?.kind === "existing") {
          setRemovedFiles((files) => [
            ...files,
            {
              scope: "experience",
              experienceIndex: index,
              experienceId: experience._id || null,
              field: "profilePicture",
              fileId: experience.profilePicture.id,
            },
          ]);
        }

        experience.documents
          .filter((file) => file.kind === "existing")
          .forEach((file) => {
            setRemovedFiles((files) => [
              ...files,
              {
                scope: "experience",
                experienceIndex: index,
                experienceId: experience._id || null,
                field: "documents",
                fileId: file.id,
              },
            ]);
          });
      }

      return {
        ...prev,

        experience: prev.experience.filter((_, i) => i !== index),
      };
    });
  };

  // ==========================================================
  // EXPERIENCE FIELD CHANGE
  // ==========================================================

  const handleExperienceChange = (index, e) => {
    const { name, value, type, checked, files } = e.target;

    setForm((prev) => ({
      ...prev,

      experience: prev.experience.map((item, i) => {
        if (i !== index) {
          return item;
        }

        // ==================================================
        // SKILLS
        // ==================================================

        if (name === "skills") {
          return {
            ...item,

            skills: checked
              ? [...item.skills, value]
              : item.skills.filter((skill) => skill !== value),
          };
        }

        // ==================================================
        // HOBBIES
        // ==================================================

        if (name === "hobbies") {
          return {
            ...item,

            hobbies: checked
              ? [...item.hobbies, value]
              : item.hobbies.filter((hobby) => hobby !== value),
          };
        }

        // ==================================================
        // COUNTRY
        // ==================================================

        if (name === "country") {
          return {
            ...item,

            country: value,
            state: "",
            city: "",
          };
        }

        // ==================================================
        // STATE
        // ==================================================

        if (name === "state") {
          return {
            ...item,

            state: value,
            city: "",
          };
        }

        // ==================================================
        // PROFILE PICTURE
        // ==================================================

        if (name === "profilePicture") {
          const file = files?.[0];

          if (!file) {
            return item;
          }

          return {
            ...item,

            /*
                Existing profile picture is NOT
                automatically removed.
              */

            profilePicture: createNewFile(file),
          };
        }

        // ==================================================
        // DOCUMENTS
        // ==================================================

        if (name === "documents") {
          const newFiles = Array.from(files || []);

          return {
            ...item,

            documents: [...item.documents, ...newFiles.map(createNewFile)],
          };
        }

        // ==================================================
        // NORMAL FIELD
        // ==================================================

        return {
          ...item,
          [name]: value,
        };
      }),
    }));
  };

  // ==========================================================
  // EXPERIENCE LANGUAGE
  // ==========================================================

  const handleExperienceLanguageChange = (index, selectedOptions) => {
    const values = selectedOptions
      ? selectedOptions.map((option) => option.value)
      : [];

    setForm((prev) => ({
      ...prev,

      experience: prev.experience.map((item, i) =>
        i === index
          ? {
              ...item,
              languages: values,
            }
          : item,
      ),
    }));
  };

  // ==========================================================
  // PHONE
  // ==========================================================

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

  // ==========================================================
  // REMOVE PHONE
  // ==========================================================

  const removePhone = (index) => {
    setForm((prev) => ({
      ...prev,

      phone: prev.phone.filter((_, i) => i !== index),
    }));
  };

  // ==========================================================
  // PHONE CHANGE
  // ==========================================================

  const handlePhoneChange = (index, e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,

      phone: prev.phone.map((item, i) =>
        i === index
          ? {
              ...item,
              [name]: value,
            }
          : item,
      ),
    }));
  };

  // ==========================================================
  // REMOVE EXISTING / NEW MAIN PROFILE PICTURE
  // ==========================================================

  const removeMainProfilePicture = () => {
    const currentFile = form.profilePicture;

    if (!currentFile) return;

    // Existing server file
    if (currentFile.kind === "existing") {
      setRemovedFiles((prev) => [
        ...prev,
        {
          scope: "main",
          field: "profilePicture",
          fileId: currentFile.id,
        },
      ]);
    }

    // New file does NOT need to be sent
    // to removedFiles because it does not exist
    // on the server yet.

    setForm((prev) => ({
      ...prev,
      profilePicture: null,
    }));
  };

  // ==========================================================
  // REMOVE MAIN DOCUMENT
  // ==========================================================

  const removeMainDocument = (index) => {
    setForm((prev) => {
      const file = prev.documents[index];

      if (!file) return prev;

      // Existing server document
      if (file.kind === "existing") {
        setRemovedFiles((removed) => [
          ...removed,
          {
            scope: "main",
            field: "documents",
            fileId: file.id,
          },
        ]);
      }

      return {
        ...prev,

        documents: prev.documents.filter((_, i) => i !== index),
      };
    });
  };

  // ==========================================================
  // REMOVE EXPERIENCE PROFILE PICTURE
  // ==========================================================

  const removeExperienceProfilePicture = (experienceIndex) => {
    setForm((prev) => ({
      ...prev,

      experience: prev.experience.map((experience, index) => {
        if (index !== experienceIndex) {
          return experience;
        }

        const file = experience.profilePicture;

        if (file?.kind === "existing") {
          setRemovedFiles((removed) => [
            ...removed,
            {
              scope: "experience",
              experienceIndex,
              experienceId: experience._id || null,
              field: "profilePicture",
              fileId: file.id,
            },
          ]);
        }

        return {
          ...experience,
          profilePicture: null,
        };
      }),
    }));
  };

  // ==========================================================
  // REMOVE EXPERIENCE DOCUMENT
  // ==========================================================

  const removeExperienceDocument = (experienceIndex, documentIndex) => {
    setForm((prev) => ({
      ...prev,

      experience: prev.experience.map((experience, index) => {
        if (index !== experienceIndex) {
          return experience;
        }

        const file = experience.documents[documentIndex];

        if (file?.kind === "existing") {
          setRemovedFiles((removed) => [
            ...removed,
            {
              scope: "experience",
              experienceIndex,
              experienceId: experience._id || null,
              field: "documents",
              fileId: file.id,
            },
          ]);
        }

        return {
          ...experience,

          documents: experience.documents.filter((_, i) => i !== documentIndex),
        };
      }),
    }));
  };

  // ==========================================================
  // LOAD USER INTO FORM
  // ==========================================================

  const handleEdit = (user) => {
    console.log("EDIT USER:", user);

    // ========================================================
    // EDITING ID
    // ========================================================

    setEditingId(user._id);

    // ========================================================
    // RESET REMOVED FILES
    // ========================================================

    setRemovedFiles([]);

    // ========================================================
    // POPULATE FORM
    // ========================================================

    setForm({
      name: user.name || "",
      email: user.email || "",
      password: user.password || "",
      age: user.age || "",
      gender: user.gender || "",

      country: user.country || "",
      state: user.state || "",
      city: user.city || "",

      skills: Array.isArray(user.skills) ? user.skills : [],

      hobbies: Array.isArray(user.hobbies) ? user.hobbies : [],

      languages: Array.isArray(user.languages) ? user.languages : [],

      sports: user.sports || "",

      bio: user.bio || "",
      date: user.date || "",
      time: user.time || "",

      profilePicture: user.profilePicture
        ? normalizeServerFile(user.profilePicture)
        : null,

      documents: Array.isArray(user.documents)
        ? user.documents.map(normalizeServerFile).filter(Boolean)
        : [],

      experience: Array.isArray(user.experience)
        ? user.experience.map(normalizeExperience)
        : [],

      phone: Array.isArray(user.phone) ? user.phone : [],
    });

    // ========================================================
    // SCROLL TO FORM
    // ========================================================

    formRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // ==========================================================
  // CANCEL EDIT
  // ==========================================================

  const cancelEdit = () => {
    setEditingId(null);
    setRemovedFiles([]);

    setForm(initialForm);

    formRef.current?.reset();
  };

  // ==========================================================
  // BUILD EXPERIENCE JSON
  // ==========================================================

  const buildExperienceData = () => {
    return form.experience.map((experience) => ({
      _id: experience._id || null,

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

      /*
          Existing files are sent as metadata.

          New files are NOT put into JSON.
        */

      existingProfilePicture:
        experience.profilePicture?.kind === "existing"
          ? {
              id: experience.profilePicture.id,
              name: experience.profilePicture.name,
              url: experience.profilePicture.url,
            }
          : null,

      existingDocuments: experience.documents
        .filter((file) => file.kind === "existing")
        .map((file) => ({
          id: file.id,
          name: file.name,
          url: file.url,
        })),
    }));
  };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    // ============================================================
    // 1. CREATE A LOCAL ID
    // ============================================================

    const localId = crypto.randomUUID();

    // ============================================================
    // 2. CREATE THE USER OBJECT FROM FORM
    //
    // This is what will immediately go into the array.
    // ============================================================

    const localUser = {
      _id: localId,

      name: form.name,
      email: form.email,
      password: form.password,
      age: form.age,
      gender: form.gender,

      country: form.country,
      state: form.state,
      city: form.city,

      skills: [...form.skills],
      hobbies: [...form.hobbies],
      languages: [...form.languages],

      sports: form.sports,

      bio: form.bio,
      date: form.date,
      time: form.time,

      profilePicture: form.profilePicture,

      documents: [...form.documents],

      experience: form.experience.map((experience) => ({
        ...experience,

        skills: [...experience.skills],

        hobbies: [...experience.hobbies],

        languages: [...experience.languages],

        documents: [...experience.documents],
      })),

      phone: form.phone.map((phone) => ({
        ...phone,
      })),
    };

    // ============================================================
    // 3. CREATE MODE
    // ============================================================

    if (!editingId) {
      /*
      IMPORTANT:

      Store in frontend array FIRST.

      Even if API is completely down,
      this user will still appear in the table.
    */

      setUsers((prev) => [...prev, localUser]);

      // ==========================================================
      // 4. TRY API
      // ==========================================================

      try {
        const formData = new FormData();

        // --------------------------------------------------------
        // NORMAL FIELDS
        // --------------------------------------------------------

        formData.append("name", form.name);

        formData.append("email", form.email);

        formData.append("password", form.password);

        formData.append("age", form.age);

        formData.append("gender", form.gender);

        formData.append("country", form.country);

        formData.append("state", form.state);

        formData.append("city", form.city);

        formData.append("skills", JSON.stringify(form.skills));

        formData.append("hobbies", JSON.stringify(form.hobbies));

        formData.append("languages", JSON.stringify(form.languages));

        formData.append("sports", form.sports);

        formData.append("bio", form.bio);

        formData.append("date", form.date);

        formData.append("time", form.time);

        // --------------------------------------------------------
        // PROFILE PICTURE
        // --------------------------------------------------------

        if (form.profilePicture?.kind === "new") {
          formData.append("profilePicture", form.profilePicture.file);
        }

        // --------------------------------------------------------
        // DOCUMENTS
        // --------------------------------------------------------

        form.documents
          .filter((file) => file.kind === "new")
          .forEach((file) => {
            formData.append("documents", file.file);
          });

        // --------------------------------------------------------
        // EXPERIENCE
        // --------------------------------------------------------

        const experienceData = form.experience.map((experience) => ({
          _id: experience._id || null,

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
        }));

        formData.append("experience", JSON.stringify(experienceData));

        // --------------------------------------------------------
        // EXPERIENCE FILES
        // --------------------------------------------------------

        form.experience.forEach((experience, index) => {
          if (experience.profilePicture?.kind === "new") {
            formData.append(
              `experience[${index}][profilePicture]`,
              experience.profilePicture.file,
            );
          }

          experience.documents
            .filter((file) => file.kind === "new")
            .forEach((file) => {
              formData.append(`experience[${index}][documents]`, file.file);
            });
        });

        // --------------------------------------------------------
        // PHONE
        // --------------------------------------------------------

        formData.append("phone", JSON.stringify(form.phone));

        // ========================================================
        // API CALL
        // ========================================================

        const response = await fetch("http://localhost:5000/api/users", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "API error");
        }

        // ========================================================
        // API SUCCESS
        //
        // Replace local object with actual server object.
        // ========================================================

        const serverUser = normalizeUser(data.user || data.data || data);

        setUsers((prev) =>
          prev.map((user) => (user._id === localId ? serverUser : user)),
        );

        console.log("API SUCCESS:", serverUser);
      } catch (error) {
        // ========================================================
        // API FAILED
        //
        // DO NOTHING TO ARRAY.
        //
        // The local object is already there.
        // ========================================================

        console.error("API ERROR:", error);

        console.log("User kept in frontend array.");
      }

      // ==========================================================
      // RESET FORM
      // ==========================================================

      setForm(initialForm);

      formRef.current?.reset();

      setLoading(false);

      return;
    }

    // ============================================================
    // EDIT MODE
    // ============================================================

    /*
    We will handle edit separately.

    The important difference is:

    existing user
         ↓
    update users array locally
         ↓
    try PUT API
         ↓
    success → replace with server response
    error   → KEEP local update
  */

    const editedUser = {
      ...localUser,

      _id: editingId,
    };

    // ============================================================
    // UPDATE ARRAY FIRST
    // ============================================================

    setUsers((prev) =>
      prev.map((user) => (user._id === editingId ? editedUser : user)),
    );

    // ============================================================
    // TRY EDIT API
    // ============================================================

    try {
      const formData = new FormData();

      // ----------------------------------------------------------
      // NORMAL DATA
      // ----------------------------------------------------------

      formData.append("name", form.name);

      formData.append("email", form.email);

      formData.append("password", form.password);

      formData.append("age", form.age);

      formData.append("gender", form.gender);

      formData.append("country", form.country);

      formData.append("state", form.state);

      formData.append("city", form.city);

      formData.append("skills", JSON.stringify(form.skills));

      formData.append("hobbies", JSON.stringify(form.hobbies));

      formData.append("languages", JSON.stringify(form.languages));

      formData.append("sports", form.sports);

      formData.append("bio", form.bio);

      formData.append("date", form.date);

      formData.append("time", form.time);

      // ----------------------------------------------------------
      // REMOVED FILES
      // ----------------------------------------------------------

      formData.append("removedFiles", JSON.stringify(removedFiles));

      // ----------------------------------------------------------
      // EXISTING PROFILE PICTURE
      // ----------------------------------------------------------

      if (form.profilePicture?.kind === "existing") {
        formData.append(
          "existingProfilePicture",
          JSON.stringify({
            id: form.profilePicture.id,
            name: form.profilePicture.name,
            url: form.profilePicture.url,
          }),
        );
      }

      // ----------------------------------------------------------
      // NEW PROFILE PICTURE
      // ----------------------------------------------------------

      if (form.profilePicture?.kind === "new") {
        formData.append("profilePicture", form.profilePicture.file);
      }

      // ----------------------------------------------------------
      // DOCUMENTS
      // ----------------------------------------------------------

      const existingDocuments = form.documents
        .filter((file) => file.kind === "existing")
        .map((file) => ({
          id: file.id,
          name: file.name,
          url: file.url,
        }));

      formData.append("existingDocuments", JSON.stringify(existingDocuments));

      // NEW DOCUMENTS

      form.documents
        .filter((file) => file.kind === "new")
        .forEach((file) => {
          formData.append("documents", file.file);
        });

      // ----------------------------------------------------------
      // EXPERIENCE
      // ----------------------------------------------------------

      formData.append(
        "experience",
        JSON.stringify(
          form.experience.map((experience) => ({
            _id: experience._id || null,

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
          })),
        ),
      );

      // ----------------------------------------------------------
      // EXPERIENCE FILES
      // ----------------------------------------------------------

      form.experience.forEach((experience, index) => {
        if (experience.profilePicture?.kind === "new") {
          formData.append(
            `experience[${index}][profilePicture]`,
            experience.profilePicture.file,
          );
        }

        experience.documents
          .filter((file) => file.kind === "new")
          .forEach((file) => {
            formData.append(`experience[${index}][documents]`, file.file);
          });
      });

      // ----------------------------------------------------------
      // PHONE
      // ----------------------------------------------------------

      formData.append("phone", JSON.stringify(form.phone));

      // ==========================================================
      // PUT API
      // ==========================================================

      const response = await fetch(
        `http://localhost:5000/api/users/${editingId}`,
        {
          method: "PUT",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update API error");
      }

      // ==========================================================
      // API SUCCESS
      //
      // Replace local version with server version.
      // ==========================================================

      const serverUser = normalizeUser(data.user || data.data || data);

      setUsers((prev) =>
        prev.map((user) => (user._id === editingId ? serverUser : user)),
      );

      console.log("UPDATE API SUCCESS:", serverUser);
    } catch (error) {
      // ========================================================
      // API FAILED
      //
      // DO NOT REMOVE THE LOCAL UPDATE.
      // ========================================================

      console.error("UPDATE API ERROR:", error);

      console.log("Updated user remains in frontend array.");
    }

    // ==========================================================
    // RESET
    // ==========================================================

    setForm(initialForm);

    setEditingId(null);

    setRemovedFiles([]);

    formRef.current?.reset();

    setLoading(false);
  };

  // ==========================================================
  // LOCATION OPTIONS
  // ==========================================================

  const stateOptions = form.country
    ? Object.keys(locationData[form.country] || {})
    : [];

  const cityOptions =
    form.country && form.state
      ? locationData[form.country]?.[form.state] || []
      : [];

  // ==========================================================
  // FILE DISPLAY COMPONENT
  // ==========================================================

  const FileItem = ({ file, onRemove }) => {
    const isExisting = file.kind === "existing";

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginTop: "5px",
        }}
      >
        <span>
          {isExisting ? `Existing: ${file.name}` : `New: ${file.file.name}`}
        </span>

        <button type="button" onClick={onRemove}>
          Remove
        </button>
      </div>
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      style={{
        padding: "30px",
      }}
    >
      <form ref={formRef} onSubmit={handleSubmit}>
        <h1>{editingId ? "Edit User" : "Create User"}</h1>

        {/* ====================================================
            NORMAL FIELDS
        ==================================================== */}

        <h2>Normal Form</h2>

        {/* NAME */}

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* EMAIL */}

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* PASSWORD */}

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* AGE */}

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* GENDER */}

        <div>
          <strong>Gender</strong>

          <br />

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

        {/* COUNTRY */}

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

        {/* STATE */}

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

        <br />
        <br />

        {/* CITY */}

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

        {/* ====================================================
            SKILLS
        ==================================================== */}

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

        {/* ====================================================
            HOBBIES
        ==================================================== */}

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

        {/* ====================================================
            LANGUAGES
        ==================================================== */}

        <h3>Languages</h3>

        <Select
          isMulti
          options={languageOptions}
          value={languageOptions.filter((item) =>
            form.languages.includes(item.value),
          )}
          onChange={handleLanguageChange}
        />

        {/* ====================================================
            SPORTS
        ==================================================== */}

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

        {/* BIO */}

        <textarea
          name="bio"
          placeholder="Bio"
          value={form.bio}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* DATE */}

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
        />

        <br />
        <br />

        {/* TIME */}

        <input
          type="time"
          name="time"
          value={form.time}
          onChange={handleChange}
        />

        {/* ====================================================
            MAIN PROFILE PICTURE
        ==================================================== */}

        <h3>Profile Picture</h3>

        <input
          type="file"
          name="profilePicture"
          accept="image/*"
          onChange={handleChange}
        />

        {form.profilePicture && (
          <FileItem
            file={form.profilePicture}
            onRemove={removeMainProfilePicture}
          />
        )}

        {/* ====================================================
            MAIN DOCUMENTS
        ==================================================== */}

        <h3>Documents</h3>

        <input type="file" name="documents" multiple onChange={handleChange} />

        {form.documents.length > 0 && (
          <div>
            {form.documents.map((file, index) => (
              <FileItem
                key={`${file.kind}-${index}`}
                file={file}
                onRemove={() => removeMainDocument(index)}
              />
            ))}
          </div>
        )}

        {/* ====================================================
            EXPERIENCE
        ==================================================== */}

        <hr />

        <h2>Experience</h2>

        <button type="button" onClick={addExperience}>
          + Add Experience
        </button>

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

              {/* NAME */}

              <input
                type="text"
                name="name"
                placeholder="Name"
                value={experience.name}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* EMAIL */}

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={experience.email}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* PASSWORD */}

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={experience.password}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* AGE */}

              <input
                type="number"
                name="age"
                placeholder="Age"
                value={experience.age}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* GENDER */}

              <strong>Gender</strong>

              <div>
                <label>
                  <input
                    type="radio"
                    name={`gender-${index}`}
                    value="male"
                    checked={experience.gender === "male"}
                    onChange={(e) =>
                      handleExperienceChange(index, {
                        target: {
                          name: "gender",
                          value: "male",
                          type: "radio",
                        },
                      })
                    }
                  />
                  Male
                </label>

                <label>
                  <input
                    type="radio"
                    name={`gender-${index}`}
                    value="female"
                    checked={experience.gender === "female"}
                    onChange={(e) =>
                      handleExperienceChange(index, {
                        target: {
                          name: "gender",
                          value: "female",
                          type: "radio",
                        },
                      })
                    }
                  />
                  Female
                </label>
              </div>

              <br />

              {/* COUNTRY */}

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

              {/* STATE */}

              <select
                name="state"
                value={experience.state}
                onChange={(e) => handleExperienceChange(index, e)}
                disabled={!experience.country}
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

              {/* CITY */}

              <select
                name="city"
                value={experience.city}
                onChange={(e) => handleExperienceChange(index, e)}
                disabled={!experience.state}
              >
                <option value="">Select City</option>

                {experienceCityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>

              {/* EXPERIENCE SKILLS */}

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

              {/* EXPERIENCE HOBBIES */}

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

              {/* EXPERIENCE LANGUAGES */}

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

              {/* EXPERIENCE SPORTS */}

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

              {/* BIO */}

              <textarea
                name="bio"
                placeholder="Bio"
                value={experience.bio}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* DATE */}

              <input
                type="date"
                name="date"
                value={experience.date}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              <br />
              <br />

              {/* TIME */}

              <input
                type="time"
                name="time"
                value={experience.time}
                onChange={(e) => handleExperienceChange(index, e)}
              />

              {/* EXPERIENCE PROFILE */}

              <h4>Profile Picture</h4>

              <input
                type="file"
                name="profilePicture"
                accept="image/*"
                onChange={(e) => handleExperienceChange(index, e)}
              />

              {experience.profilePicture && (
                <FileItem
                  file={experience.profilePicture}
                  onRemove={() => removeExperienceProfilePicture(index)}
                />
              )}

              {/* EXPERIENCE DOCUMENTS */}

              <h4>Documents</h4>

              <input
                type="file"
                name="documents"
                multiple
                onChange={(e) => handleExperienceChange(index, e)}
              />

              {experience.documents.length > 0 && (
                <div>
                  {experience.documents.map((file, documentIndex) => (
                    <FileItem
                      key={`${file.kind}-${documentIndex}`}
                      file={file}
                      onRemove={() =>
                        removeExperienceDocument(index, documentIndex)
                      }
                    />
                  ))}
                </div>
              )}

              <br />

              <button type="button" onClick={() => removeExperience(index)}>
                - Remove Experience
              </button>
            </div>
          );
        })}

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

        {/* ====================================================
            SUBMIT
        ==================================================== */}

        <br />
        <br />

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : editingId ? "Update User" : "Create User"}
        </button>

        {/* ====================================================
            CANCEL EDIT
        ==================================================== */}

        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            style={{
              marginLeft: "10px",
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {/* ========================================================
          USERS ARRAY TABLE
      ======================================================== */}

      <hr />

      <h2>Users Array</h2>

      <p>Total Users: {users.length}</p>

      <table
        border="1"
        cellPadding="10"
        cellSpacing="0"
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr>
            <th>Name</th>

            <th>Email</th>

            <th>Age</th>

            <th>Gender</th>

            <th>Country</th>

            <th>Skills</th>

            <th>Hobbies</th>

            <th>Languages</th>

            <th>Sports</th>

            <th>Experience</th>

            <th>Phone</th>

            <th>Profile</th>

            <th>Documents</th>

            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          ```jsx
          {users.map((user) => (
            <tr key={user._id}>
              {/* NAME */}
              <td>{user.name}</td>

              {/* EMAIL */}
              <td>{user.email}</td>

              {/* AGE */}
              <td>{user.age}</td>

              {/* GENDER */}
              <td>{user.gender}</td>

              {/* LOCATION */}
              <td>
                {user.country} / {user.state} / {user.city}
              </td>

              {/* SKILLS */}
              <td>{user.skills?.join(", ")}</td>

              {/* HOBBIES */}
              <td>{user.hobbies?.join(", ")}</td>

              {/* LANGUAGES */}
              <td>{user.languages?.join(", ")}</td>

              {/* SPORTS */}
              <td>{user.sports}</td>

              {/* EXPERIENCE COUNT */}
              <td>{user.experience?.length || 0}</td>

              {/* PHONE */}
              <td>
                {user.phone
                  ?.map((phone) => `${phone.number} (${phone.type})`)
                  .join(", ")}
              </td>

              {/* =========================
        PROFILE PICTURE
    ========================= */}
              <td>
                {user.profilePicture ? (
                  <img
                    src={
                      user.profilePicture.kind === "existing"
                        ? user.profilePicture.url
                        : user.profilePicture.preview
                    }
                    alt="Profile"
                    width="60"
                    height="60"
                    style={{
                      width: "60px",
                      height: "60px",
                      objectFit: "cover",
                      borderRadius: "50%",
                    }}
                  />
                ) : (
                  "No image"
                )}
              </td>

              {/* =========================
        DOCUMENT IMAGES
    ========================= */}
              <td>
                {user.documents?.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {user.documents.map((doc, index) => (
                      <img
                        key={doc.id || index}
                        src={doc.kind === "existing" ? doc.url : doc.preview}
                        alt={doc.name || `Document ${index + 1}`}
                        width="60"
                        height="60"
                        style={{
                          width: "60px",
                          height: "60px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  "No documents"
                )}
              </td>

              {/* =========================
        EDIT
    ========================= */}
              <td>
                <button type="button" onClick={() => handleEdit(user)}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
