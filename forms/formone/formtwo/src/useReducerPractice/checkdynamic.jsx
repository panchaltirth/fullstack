import { useReducer } from "react";

const initialState = {
  fields: [
    {
      id: 1,
      value: "",
    },
  ],

  errors: {},

  isSubmitted: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "ADD_FIELD":
      return {
        ...state,

        fields: [
          ...state.fields,
          {
            id: Date.now(),
            value: "",
          },
        ],

        isSubmitted: false,
      };

    case "FIELD_CHANGE":
      return {
        ...state,

        fields: state.fields.map((field) =>
          field.id === action.payload.id
            ? {
                ...field,
                value: action.payload.value,
              }
            : field,
        ),

        errors: {
          ...state.errors,
          [action.payload.id]: "",
        },

        isSubmitted: false,
      };

    case "REMOVE_FIELD":
      if (state.fields.length === 1) {
        return state;
      }

      return {
        ...state,

        fields: state.fields.filter((field) => field.id !== action.payload.id),

        errors: Object.fromEntries(
          Object.entries(state.errors).filter(
            ([id]) => Number(id) !== action.payload.id,
          ),
        ),

        isSubmitted: false,
      };

    case "VALIDATION_ERROR":
      return {
        ...state,
        errors: action.payload,
        isSubmitted: false,
      };

    case "SUBMIT_SUCCESS":
      return {
        ...state,
        errors: {},
        isSubmitted: true,
      };

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

function DynamicFormFields() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const handleChange = (id, value) => {
    dispatch({
      type: "FIELD_CHANGE",

      payload: {
        id,
        value,
      },
    });
  };

  const handleRemove = (id) => {
    dispatch({
      type: "REMOVE_FIELD",

      payload: {
        id,
      },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const errors = {};

    state.fields.forEach((field) => {
      if (!field.value.trim()) {
        errors[field.id] = "Skill is required";
      }
    });

    if (Object.keys(errors).length > 0) {
      dispatch({
        type: "VALIDATION_ERROR",
        payload: errors,
      });

      return;
    }

    dispatch({
      type: "SUBMIT_SUCCESS",
    });
  };

  return (
    <div>
      <h1>Skills Form</h1>

      <form onSubmit={handleSubmit}>
        {state.fields.map((field, index) => (
          <div key={field.id}>
            <label>Skill {index + 1}</label>

            <br />

            <input
              type="text"
              value={field.value}
              onChange={(e) => handleChange(field.id, e.target.value)}
              placeholder="Enter skill"
            />

            <button
              type="button"
              onClick={() => handleRemove(field.id)}
              disabled={state.fields.length === 1}
            >
              Remove
            </button>

            {state.errors[field.id] && <p>{state.errors[field.id]}</p>}

            <br />
            <br />
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "ADD_FIELD",
            })
          }
        >
          + Add Skill
        </button>

        <br />
        <br />

        <button type="submit">Submit</button>

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: "RESET",
            })
          }
        >
          Reset
        </button>
      </form>

      {state.isSubmitted && <h3>Form submitted successfully!</h3>}
    </div>
  );
}

export default DynamicFormFields;
