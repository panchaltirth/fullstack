import { useReducer } from "react";

const initialState = {
  step: 1,

  values: {
    name: "",
    age: "",
    email: "",
    password: "",
  },

  errors: {},

  isSubmitting: false,
  isSubmitted: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "FIELD_CHANGE":
      return {
        ...state,

        values: {
          ...state.values,
          [action.payload.field]: action.payload.value,
        },

        errors: {
          ...state.errors,
          [action.payload.field]: "",
        },
      };

    case "NEXT_STEP":
      return {
        ...state,
        step: state.step + 1,
        errors: {},
      };

    case "PREVIOUS_STEP":
      return {
        ...state,
        step: state.step - 1,
        errors: {},
      };

    case "VALIDATION_ERROR":
      return {
        ...state,
        errors: action.payload,
      };

    case "SUBMIT_START":
      return {
        ...state,
        isSubmitting: true,
        isSubmitted: false,
        errors: {},
      };

    case "SUBMIT_SUCCESS":
      return {
        ...state,
        isSubmitting: false,
        isSubmitted: true,
      };

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

function MultiStepRegistration() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const handleChange = (e) => {
    dispatch({
      type: "FIELD_CHANGE",

      payload: {
        field: e.target.name,
        value: e.target.value,
      },
    });
  };

  const validateStepOne = () => {
    const { name, age } = state.values;

    const errors = {};

    if (!name.trim()) {
      errors.name = "Name is required";
    }

    if (!age) {
      errors.age = "Age is required";
    } else if (Number(age) < 18) {
      errors.age = "Age must be 18 or above";
    }

    if (Object.keys(errors).length > 0) {
      dispatch({
        type: "VALIDATION_ERROR",
        payload: errors,
      });

      return false;
    }

    return true;
  };

  const validateStepTwo = () => {
    const { email, password } = state.values;

    const errors = {};

    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!email.includes("@")) {
      errors.email = "Enter a valid email";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(errors).length > 0) {
      dispatch({
        type: "VALIDATION_ERROR",
        payload: errors,
      });

      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (state.step === 1) {
      const isValid = validateStepOne();

      if (!isValid) {
        return;
      }

      dispatch({
        type: "NEXT_STEP",
      });
    }

    if (state.step === 2) {
      const isValid = validateStepTwo();

      if (!isValid) {
        return;
      }

      dispatch({
        type: "NEXT_STEP",
      });
    }
  };

  const handleBack = () => {
    dispatch({
      type: "PREVIOUS_STEP",
    });
  };

  const handleSubmit = () => {
    dispatch({
      type: "SUBMIT_START",
    });

    setTimeout(() => {
      dispatch({
        type: "SUBMIT_SUCCESS",
      });
    }, 1000);
  };

  return (
    <div>
      <h1>Multi-Step Registration</h1>

      {/* STEP 1 */}
      {state.step === 1 && (
        <div>
          <h2>Step 1 - Personal Details</h2>

          <div>
            <label>Name</label>
            <br />

            <input
              type="text"
              name="name"
              value={state.values.name}
              onChange={handleChange}
              placeholder="Enter your name"
            />

            {state.errors.name && <p>{state.errors.name}</p>}
          </div>

          <br />

          <div>
            <label>Age</label>
            <br />

            <input
              type="number"
              name="age"
              value={state.values.age}
              onChange={handleChange}
              placeholder="Enter your age"
            />

            {state.errors.age && <p>{state.errors.age}</p>}
          </div>

          <br />

          <button onClick={handleNext}>Next</button>
        </div>
      )}

      {/* STEP 2 */}
      {state.step === 2 && (
        <div>
          <h2>Step 2 - Account Details</h2>

          <div>
            <label>Email</label>
            <br />

            <input
              type="email"
              name="email"
              value={state.values.email}
              onChange={handleChange}
              placeholder="Enter your email"
            />

            {state.errors.email && <p>{state.errors.email}</p>}
          </div>

          <br />

          <div>
            <label>Password</label>
            <br />

            <input
              type="password"
              name="password"
              value={state.values.password}
              onChange={handleChange}
              placeholder="Enter your password"
            />

            {state.errors.password && <p>{state.errors.password}</p>}
          </div>

          <br />

          <button onClick={handleBack}>Back</button>

          <button onClick={handleNext}>Next</button>
        </div>
      )}

      {/* STEP 3 */}
      {state.step === 3 && (
        <div>
          <h2>Step 3 - Review</h2>

          <p>
            <strong>Name:</strong> {state.values.name}
          </p>

          <p>
            <strong>Age:</strong> {state.values.age}
          </p>

          <p>
            <strong>Email:</strong> {state.values.email}
          </p>

          <p>
            <strong>Password:</strong>{" "}
            {"*".repeat(state.values.password.length)}
          </p>

          <br />

          <button onClick={handleBack} disabled={state.isSubmitting}>
            Back
          </button>

          <button onClick={handleSubmit} disabled={state.isSubmitting}>
            {state.isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      )}

      {/* SUCCESS */}
      {state.isSubmitted && (
        <div>
          <h2>Registration successful!</h2>
        </div>
      )}

      <br />

      <button
        onClick={() =>
          dispatch({
            type: "RESET",
          })
        }
      >
        Reset
      </button>
    </div>
  );
}

export default MultiStepRegistration;
