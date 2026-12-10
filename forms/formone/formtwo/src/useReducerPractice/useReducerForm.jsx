import { useReducer } from "react";

const initialState = {
  employees: [],

  values: {
    name: "",
    email: "",
    age: "",
    password: "",
    confirmPassword: "",

    gender: "",
    department: "",

    bio: "",

    terms: false,

    skills: [
      {
        id: 1,
        value: "",
      },
    ],

    phones: [
      {
        id: 1,
        value: "",
        type: "Personal",
      },
    ],
  },

  errors: {},

  touched: {},

  status: "idle",

  editingId: null,
};

function reducer(state, action) {
  switch (action.type) {
    // ================= CHANGE FIELD =================

    case "CHANGE_FIELD":
      return {
        ...state,

        values: {
          ...state.values,

          [action.payload.name]: action.payload.value,
        },
      };

    // ================= FIELD BLUR =================

    case "FIELD_BLUR":
      return {
        ...state,

        touched: {
          ...state.touched,

          [action.payload]: true,
        },
      };

    // ================= VALIDATION ERROR =================

    case "VALIDATION_ERROR":
      return {
        ...state,

        errors: action.payload,
      };

    // ================= SUBMIT STATUS =================

    case "SUBMIT_START":
      return {
        ...state,
        status: "submitting",
      };

    case "SUBMIT_SUCCESS":
      return {
        ...state,
        status: "success",
      };

    case "SUBMIT_ERROR":
      return {
        ...state,
        status: "error",
      };

    // ================= SKILLS =================

    case "CHANGE_SKILL":
      return {
        ...state,

        values: {
          ...state.values,

          skills: state.values.skills.map((item) => {
            return item.id === action.payload.id
              ? {
                  ...item,
                  value: action.payload.value,
                }
              : item;
          }),
        },
      };

    case "ADD_SKILL":
      return {
        ...state,

        values: {
          ...state.values,

          skills: [
            ...state.values.skills,
            {
              id: Date.now(),
              value: "",
            },
          ],
        },
      };

    case "DELETE_SKILL":
      return {
        ...state,

        values: {
          ...state.values,

          skills: state.values.skills.filter((item) => {
            return item.id !== action.payload.id;
          }),
        },
      };

    // ================= PHONES =================

    case "CHANGE_PHONE":
      return {
        ...state,

        values: {
          ...state.values,

          // FIXED: phones, not phone
          phones: state.values.phones.map((item) => {
            return item.id === action.payload.id
              ? {
                  ...item,
                  [action.payload.name]: action.payload.value,
                }
              : item;
          }),
        },
      };

    case "ADD_PHONE":
      return {
        ...state,

        values: {
          ...state.values,

          phones: [
            ...state.values.phones,
            {
              id: Date.now(),
              value: "",
              type: "Personal",
            },
          ],
        },
      };

    case "DELETE_PHONE":
      return {
        ...state,

        values: {
          ...state.values,

          phones: state.values.phones.filter((item) => {
            return item.id !== action.payload.id;
          }),
        },
      };

    // ================= ADD EMPLOYEE =================

    case "ADD_EMPLOYEE":
      return {
        ...state,

        employees: [...state.employees, action.payload],
      };

    // ================= EDIT EMPLOYEE =================

    case "EDIT_EMPLOYEE":
      return {
        ...state,

        values: {
          ...action.payload.employee,

          skills: action.payload.employee.skills.map((skill) => ({
            ...skill,
          })),

          phones: action.payload.employee.phones.map((phone) => ({
            ...phone,
          })),
        },

        editingId: action.payload.employee.id,

        errors: {},

        touched: {},

        status: "idle",
      };

    // ================= UPDATE EMPLOYEE =================

    case "UPDATE_EMPLOYEE":
      return {
        ...state,

        employees: state.employees.map((employee) => {
          return employee.id === action.payload.id
            ? action.payload.employee
            : employee;
        }),

        editingId: null,

        errors: {},

        touched: {},
      };

    // ================= DELETE EMPLOYEE =================

    case "DELETE_EMPLOYEE":
      return {
        ...state,

        employees: state.employees.filter((employee) => {
          return employee.id !== action.payload;
        }),

        // If deleting the employee currently being edited
        editingId: state.editingId === action.payload ? null : state.editingId,
      };

    // ================= RESET =================

    case "RESET":
      return {
        ...state,

        values: {
          name: "",
          email: "",
          age: "",
          password: "",
          confirmPassword: "",
          gender: "",
          department: "",
          bio: "",
          terms: false,

          skills: [
            {
              id: Date.now(),
              value: "",
            },
          ],

          phones: [
            {
              id: Date.now(),
              value: "",
              type: "Personal",
            },
          ],
        },

        errors: {},

        touched: {},

        status: "idle",

        editingId: null,
      };

    default:
      return state;
  }
}

export const EmployeeManagement = () => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ================= CHANGE HANDLER =================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    dispatch({
      type: "CHANGE_FIELD",

      payload: {
        name,

        value: type === "checkbox" ? checked : value,
      },
    });
  };

  // ================= BLUR HANDLER =================

  const handleBlur = (e) => {
    dispatch({
      type: "FIELD_BLUR",

      payload: e.target.name,
    });
  };

  // ================= SKILL HANDLERS =================

  const handleSkillChange = (e, id) => {
    dispatch({
      type: "CHANGE_SKILL",

      payload: {
        id,
        value: e.target.value,
      },
    });
  };

  const handleAddSkill = () => {
    dispatch({
      type: "ADD_SKILL",
    });
  };

  const handleDeleteSkill = (id) => {
    dispatch({
      type: "DELETE_SKILL",

      payload: {
        id,
      },
    });
  };

  // ================= PHONE HANDLERS =================

  const handlePhoneChange = (e, id) => {
    dispatch({
      type: "CHANGE_PHONE",

      payload: {
        id,
        name: e.target.name,
        value: e.target.value,
      },
    });
  };

  const handleAddPhone = () => {
    dispatch({
      type: "ADD_PHONE",
    });
  };

  const handleDeletePhone = (id) => {
    dispatch({
      type: "DELETE_PHONE",

      payload: {
        id,
      },
    });
  };

  // ================= EDIT EMPLOYEE =================

  const handleEditEmployee = (employee) => {
    dispatch({
      type: "EDIT_EMPLOYEE",

      payload: {
        employee,
      },
    });
  };

  // ================= DELETE EMPLOYEE =================

  const handleDeleteEmployee = (id) => {
    dispatch({
      type: "DELETE_EMPLOYEE",

      payload: id,
    });
  };

  // ================= VALIDATION =================

  const validate = () => {
    const errors = {};

    if (!state.values.name.trim()) {
      errors.name = "Name is required";
    }

    if (!state.values.email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(state.values.email)) {
      errors.email = "Enter a valid email";
    }

    if (!state.values.age) {
      errors.age = "Age is required";
    } else if (Number(state.values.age) < 18) {
      errors.age = "Age must be at least 18";
    }

    if (!state.values.password) {
      errors.password = "Password is required";
    } else if (state.values.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (!state.values.confirmPassword) {
      errors.confirmPassword = "Confirm password is required";
    } else if (state.values.password !== state.values.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (!state.values.gender) {
      errors.gender = "Gender is required";
    }

    if (!state.values.department) {
      errors.department = "Department is required";
    }

    if (!state.values.bio.trim()) {
      errors.bio = "Bio is required";
    }

    if (!state.values.terms) {
      errors.terms = "You must accept the terms and conditions";
    }

    return errors;
  };

  // ================= SUBMIT =================

  const handleSubmit = (e) => {
    e.preventDefault();

    const errors = validate();

    if (Object.keys(errors).length > 0) {
      dispatch({
        type: "VALIDATION_ERROR",

        payload: errors,
      });

      return;
    }

    dispatch({
      type: "SUBMIT_START",
    });

    // ================= UPDATE =================

    if (state.editingId !== null) {
      dispatch({
        type: "UPDATE_EMPLOYEE",

        payload: {
          id: state.editingId,

          employee: {
            id: state.editingId,
            ...state.values,
          },
        },
      });

      dispatch({
        type: "SUBMIT_SUCCESS",
      });

      return;
    }

    // ================= ADD =================

    dispatch({
      type: "ADD_EMPLOYEE",

      payload: {
        id: Date.now(),
        ...state.values,
      },
    });

    dispatch({
      type: "SUBMIT_SUCCESS",
    });
  };

  // ================= RESET =================

  const handleReset = () => {
    dispatch({
      type: "RESET",
    });
  };

  return (
    <div>
      <h1>Employee Management</h1>

      <form onSubmit={handleSubmit}>
        {/* ================= BASIC INFORMATION ================= */}

        <h2>Basic Information</h2>

        {/* NAME */}

        <div>
          <label>Name</label>
          <br />

          <input
            type="text"
            name="name"
            value={state.values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter name"
          />

          {state.touched.name && state.errors.name && (
            <p>{state.errors.name}</p>
          )}
        </div>

        <br />

        {/* EMAIL */}

        <div>
          <label>Email</label>
          <br />

          <input
            type="email"
            name="email"
            value={state.values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter email"
          />

          {state.touched.email && state.errors.email && (
            <p>{state.errors.email}</p>
          )}
        </div>

        <br />

        {/* AGE */}

        <div>
          <label>Age</label>
          <br />

          <input
            type="number"
            name="age"
            value={state.values.age}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter age"
          />

          {state.touched.age && state.errors.age && <p>{state.errors.age}</p>}
        </div>

        <br />

        {/* PASSWORD */}

        <div>
          <label>Password</label>
          <br />

          <input
            type="password"
            name="password"
            value={state.values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Enter password"
          />

          {state.touched.password && state.errors.password && (
            <p>{state.errors.password}</p>
          )}
        </div>

        <br />

        {/* CONFIRM PASSWORD */}

        <div>
          <label>Confirm Password</label>
          <br />

          <input
            type="password"
            name="confirmPassword"
            value={state.values.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Confirm password"
          />

          {state.touched.confirmPassword && state.errors.confirmPassword && (
            <p>{state.errors.confirmPassword}</p>
          )}
        </div>

        <br />

        {/* ================= GENDER ================= */}

        <div>
          <label>Gender</label>
          <br />

          <label>
            <input
              type="radio"
              name="gender"
              value="male"
              checked={state.values.gender === "male"}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            Male
          </label>

          <label>
            <input
              type="radio"
              name="gender"
              value="female"
              checked={state.values.gender === "female"}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            Female
          </label>

          <label>
            <input
              type="radio"
              name="gender"
              value="other"
              checked={state.values.gender === "other"}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            Other
          </label>

          {state.touched.gender && state.errors.gender && (
            <p>{state.errors.gender}</p>
          )}
        </div>

        <br />

        {/* ================= DEPARTMENT ================= */}

        <div>
          <label>Department</label>
          <br />

          <select
            name="department"
            value={state.values.department}
            onChange={handleChange}
            onBlur={handleBlur}
          >
            <option value="">Select Department</option>

            <option value="IT">IT</option>
            <option value="HR">HR</option>
            <option value="Finance">Finance</option>
            <option value="Marketing">Marketing</option>
            <option value="Management">Management</option>
          </select>

          {state.touched.department && state.errors.department && (
            <p>{state.errors.department}</p>
          )}
        </div>

        <br />

        {/* ================= BIO ================= */}

        <div>
          <label>Bio</label>
          <br />

          <textarea
            name="bio"
            rows="5"
            value={state.values.bio}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Tell us about yourself"
          />

          {state.touched.bio && state.errors.bio && <p>{state.errors.bio}</p>}
        </div>

        <br />

        {/* ================= TERMS ================= */}

        <div>
          <label>
            <input
              type="checkbox"
              name="terms"
              checked={state.values.terms}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            I agree to the terms and conditions
          </label>

          {state.touched.terms && state.errors.terms && (
            <p>{state.errors.terms}</p>
          )}
        </div>

        <hr />

        {/* ================= SKILLS ================= */}

        <h2>Skills</h2>

        {state.values.skills.map((skill, index) => (
          <div key={skill.id}>
            <label>Skill {index + 1}</label>

            <br />

            <input
              type="text"
              value={skill.value}
              onChange={(e) => handleSkillChange(e, skill.id)}
              placeholder="Enter skill"
            />

            <button type="button" onClick={() => handleDeleteSkill(skill.id)}>
              Remove
            </button>

            <br />
            <br />
          </div>
        ))}

        <button type="button" onClick={handleAddSkill}>
          + Add Skill
        </button>

        <hr />

        {/* ================= PHONE NUMBERS ================= */}

        <h2>Phone Numbers</h2>

        {state.values.phones.map((phone, index) => (
          <div key={phone.id}>
            <label>Phone {index + 1}</label>

            <br />

            <input
              type="text"
              name="value"
              value={phone.value}
              onChange={(e) => handlePhoneChange(e, phone.id)}
              placeholder="Enter phone number"
            />

            <select
              name="type"
              value={phone.type}
              onChange={(e) => handlePhoneChange(e, phone.id)}
            >
              <option value="mobile">Mobile</option>

              <option value="home">Home</option>

              <option value="work">Work</option>
            </select>

            <button type="button" onClick={() => handleDeletePhone(phone.id)}>
              Remove
            </button>

            <br />
            <br />
          </div>
        ))}

        <button type="button" onClick={handleAddPhone}>
          + Add Phone
        </button>

        <hr />

        {/* ================= FORM ACTION ================= */}

        <button type="submit">
          {state.editingId !== null ? "Update Employee" : "Add Employee"}
        </button>

        <button type="button" onClick={handleReset}>
          Reset
        </button>
      </form>

      <hr />

      {/* ================= FORM STATUS ================= */}

      <h2>Form Status</h2>

      <p>Status: {state.status}</p>

      {state.status === "success" && <h3>Employee saved successfully!</h3>}

      {state.status === "error" && (
        <div>
          <p>Failed to save employee.</p>

          <button type="button">Try Again</button>
        </div>
      )}

      <hr />

      {/* ================= EMPLOYEE LIST ================= */}

      <h2>Employees</h2>

      {state.employees.length === 0 ? (
        <p>No employees added yet.</p>
      ) : (
        state.employees.map((employee) => (
          <div key={employee.id}>
            <h3>{employee.name}</h3>

            <p>Email: {employee.email}</p>

            <p>Age: {employee.age}</p>

            <p>Gender: {employee.gender}</p>

            <p>Department: {employee.department}</p>

            <p>Bio: {employee.bio}</p>

            <h4>Skills</h4>

            {employee.skills.map((skill) => (
              <p key={skill.id}>{skill.value}</p>
            ))}

            <h4>Phone Numbers</h4>

            {employee.phones.map((phone) => (
              <p key={phone.id}>
                {phone.value} ({phone.type})
              </p>
            ))}

            {/* EDIT */}

            <button type="button" onClick={() => handleEditEmployee(employee)}>
              Edit
            </button>

            {/* DELETE */}

            <button
              type="button"
              onClick={() => handleDeleteEmployee(employee.id)}
            >
              Delete
            </button>

            <hr />
          </div>
        ))
      )}
    </div>
  );
};
