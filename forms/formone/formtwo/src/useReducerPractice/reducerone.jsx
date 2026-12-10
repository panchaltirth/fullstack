//actions
// SELECT_USER
// CHANGE_NAME
// CHANGE_EMAIL
// INCREASE_AGE
// DECREASE_AGE
// CHANGE_CITY
// CHANGE_PINCODE
// TOGGLE_USER_ACTIVE
// ADD_USER
// DELETE_USER
// ADD_HOBBY
// DELETE_HOBBY
// TOGGLE_HOBBY
// CHANGE_HOBBY_NAME

function reducer(state, action) {
  switch (action.type) {
    case Select_user:
      return {
        ...state,
        selectedUserId: action.payload,
      };

    case CHANGE_NAME:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.id
            ? {
                ...item,
                profile: { ...item.profile, name: action.payload.name },
              }
            : item;
        }),
      };

    case CHANGE_EMAIL:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.id
            ? {
                ...item,
                profile: { ...item.profile, email: action.payload.email },
              }
            : item;
        }),
      };

    case INCREASE_AGE:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.id
            ? {
                ...item,
                profile: { ...item.profile, age: item.profile.age + 1 },
              }
            : item;
        }),
      };

    case DECREASE_AGE:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.id
            ? {
                ...item,
                profile: { ...item.profile, age: item.profile.age - 1 },
              }
            : item;
        }),
      };
    case CHANGE_CITY:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.id
            ? {
                ...item,
                address: { ...item.address, city: action.payload.city },
              }
            : item;
        }),
      };

    case CHANGE_PINCODE:
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.userId
            ? {
                ...item,
                address: { ...item.address, pincode: action.payload.pincode },
              }
            : item;
        }),
      };

      TOGGLE_USER_ACTIVE: return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.userid
            ? {
                ...item,
                active: !item.active,
              }
            : item;
        }),
      };
    case "ADD_USER":
      return {
        ...state,
        users: [
          ...state.users,
          {
            id: Date.now(),
            profile: {
              name: action.payload.name,
              email: action.payload.email,
              age: action.payload.age,
            },
            address: {
              city: action.payload.city,
              pincode: action.payload.pincode,
            },
            active: true,
            hobbies: [],
          },
        ],
      };
    case "DELETE_USER":
      return {
        ...state,
        users: state.users.filter((item) => {
          return item.id !== action.payload.id;
        }),
      };

    case "ADD_HOBBY":
      return {
        ...state,
        users: state.users.map((item) => {
          return item.id == action.payload.userid
            ? {
                ...item,
                hobbies: [
                  ...item.hobbies,
                  { id: Date.now(), name: action.payload.name, active: false },
                ],
              }
            : item;
        }),
      };

    case "Delete_HOBBY":
      return {
        ...state,
        users: state.users.map((item) => {
          if (item.id != action.payload.userid) {
            return item;
          }

          return {
            ...item,
            hobbies: item.hobbies.filter((item) => {
              return item.id !== action.payload.hobbyid;
            }),
          };
        }),
      };
    default:
      return state;
  }
}
export const Reducerone = () => {
  const initialState = {
    users: [
      {
        id: 1,
        profile: {
          name: "Peter Parker",
          email: "peter@gmail.com",
          age: 25,
        },
        address: {
          city: "New York",
          pincode: "10001",
        },
        active: true,
        hobbies: [
          {
            id: 1,
            name: "Photography",
            active: true,
          },
          {
            id: 2,
            name: "Coding",
            active: false,
          },
        ],
      },

      {
        id: 2,
        profile: {
          name: "Tony Stark",
          email: "tony@gmail.com",
          age: 40,
        },
        address: {
          city: "Los Angeles",
          pincode: "90001",
        },
        active: true,
        hobbies: [
          {
            id: 1,
            name: "Engineering",
            active: true,
          },
          {
            id: 2,
            name: "Business",
            active: true,
          },
        ],
      },

      {
        id: 3,
        profile: {
          name: "Bruce Wayne",
          email: "bruce@gmail.com",
          age: 35,
        },
        address: {
          city: "Gotham",
          pincode: "10001",
        },
        active: false,
        hobbies: [
          {
            id: 1,
            name: "Martial Arts",
            active: true,
          },
          {
            id: 2,
            name: "Technology",
            active: true,
          },
        ],
      },
    ],
    selectedUserId: null,
    loading: false,
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const selectedUsers = state.users.find((user) => {
    return user.id === state.selectedUserId;
  });
  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    city: "",
    pincode: "",
  });

  const handleChange = (e) => {
    setForm((prev) => {
      return {
        ...prev,
        [e.target.name]: e.target.value,
      };
    });
  };
  const [hobby, setHobby] = useState("");
  return (
    <>
      <div>
        {state.users.map((item) => {
          return (
            <>
              <div key={item.id}>
                <h1>{item.profile.name}</h1>
                <button
                  onClick={() =>
                    dispatch({
                      type: "CHANGE_NAME",
                      payload: {
                        userId: item.id,
                        name: "Miles Morales",
                      },
                    })
                  }
                >
                  Change Name
                </button>
                <h1>{item.profile.email}</h1>
                <button
                  onClick={() =>
                    dispatch({
                      type: "CHANGE_EMAIL",
                      payload: {
                        userId: item.id,
                        name: "newemail@gmail.com",
                      },
                    })
                  }
                >
                  Change Name
                </button>
                <h1>{item.profile.age}</h1>
                <button
                  onClick={() =>
                    dispatch({ type: "Select_user", payload: item.id })
                  }
                ></button>
                <button
                  onClick={() =>
                    dispatch({ type: "DELETE_USER", payload: { id: item.id } })
                  }
                ></button>
                <button
                  onClick={() =>
                    dispatch({
                      type: "ADD_HOBBY",
                      payload: { userId: item.id, hobby },
                    })
                  }
                >
                  Add Hobby
                </button>
              </div>
            </>
          );
        })}
        <h1>Display selected user</h1>
        <h1>{selectedUsers.profile.name}</h1>
        <h1>{selectedUsers.profile.email}</h1>
        <h1>{selectedUsers.profile.age}</h1>

        <h3>input form adduser</h3>
        <form onSubmit={() => dispatch({ type: "ADD_USER", payload: form })}>
          <input
            type="text"
            onChange={(e) => handleChange(e)}
            placeholder="Name"
          />

          <input
            type="email"
            onChange={(e) => handleChange(e)}
            placeholder="Email"
          />

          <input
            type="number"
            onChange={(e) => handleChange(e)}
            placeholder="Age"
          />

          <input
            type="text"
            onChange={(e) => handleChange(e)}
            placeholder="City"
          />

          <input
            type="text"
            onChange={(e) => handleChange(e)}
            placeholder="Pincode"
          />

          <button type="submit">Add User</button>
        </form>

        <input
          type="text"
          placeholder="Hobby name"
          onChange={(e) => setHobby(e.target.value)}
        />
      </div>
    </>
  );
};
