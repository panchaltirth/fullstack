import { useReducer } from "react";

const initialState = {
  users: [],
  loading: false,
  error: null,
  selectedUserId: null,
};

function reducer(state, action) {
  switch (action.type) {
    // ================= FETCH START =================

    case "FETCH_START":
      return {
        ...state,
        loading: true,
        error: null,
      };

    // ================= FETCH SUCCESS =================

    case "FETCH_SUCCESS":
      return {
        ...state,
        loading: false,
        users: action.payload,
        error: null,
      };

    // ================= FETCH ERROR =================

    case "FETCH_ERROR":
      return {
        ...state,
        loading: false,
        users: [],
        error: action.payload,
        selectedUserId: null,
      };

    // ================= SELECT USER =================

    case "SELECT_USER":
      return {
        ...state,
        selectedUserId: action.payload,
      };

    // ================= DELETE USER =================

    case "DELETE_USER":
      return {
        ...state,

        users: state.users.filter((user) => user.id !== action.payload),

        selectedUserId:
          state.selectedUserId === action.payload ? null : state.selectedUserId,
      };

    // ================= RESET =================

    case "RESET":
      return initialState;

    // ================= DEFAULT =================

    default:
      return state;
  }
}

function UserManager() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ================= FETCH USERS =================

  const fetchUsers = async () => {
    dispatch({
      type: "FETCH_START",
    });

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/users",
      );

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();

      dispatch({
        type: "FETCH_SUCCESS",
        payload: data,
      });
    } catch (error) {
      dispatch({
        type: "FETCH_ERROR",
        payload: error.message,
      });
    }
  };

  // ================= SELECT USER =================

  const handleSelectUser = (id) => {
    dispatch({
      type: "SELECT_USER",
      payload: id,
    });
  };

  // ================= DELETE USER =================

  const handleDeleteUser = (id) => {
    dispatch({
      type: "DELETE_USER",
      payload: id,
    });
  };

  // ================= RESET =================

  const handleReset = () => {
    dispatch({
      type: "RESET",
    });
  };

  // ================= DERIVED SELECTED USER =================

  const selectedUser = state.users.find(
    (user) => user.id === state.selectedUserId,
  );

  return (
    <div>
      <h1>User Management</h1>

      {/* ================= FETCH / RETRY / RELOAD ================= */}

      <button type="button" onClick={fetchUsers} disabled={state.loading}>
        {state.loading
          ? "Loading..."
          : state.error
            ? "Retry"
            : state.users.length > 0
              ? "Reload Users"
              : "Fetch Users"}
      </button>

      <button type="button" onClick={handleReset} disabled={state.loading}>
        Reset
      </button>

      <hr />

      {/* ================= IDLE ================= */}

      {!state.loading && !state.error && state.users.length === 0 && (
        <p>No users loaded.</p>
      )}

      {/* ================= LOADING ================= */}

      {state.loading && <p>Loading users...</p>}

      {/* ================= ERROR ================= */}

      {!state.loading && state.error && (
        <div>
          <h2>Error</h2>

          <p>{state.error}</p>

          <button type="button" onClick={fetchUsers}>
            Retry
          </button>
        </div>
      )}

      {/* ================= USERS ================= */}

      {!state.loading && !state.error && state.users.length > 0 && (
        <div>
          <h2>Users</h2>

          {state.users.map((user) => (
            <div key={user.id}>
              <h3>{user.name}</h3>

              <p>Username: {user.username}</p>

              <p>Email: {user.email}</p>

              <p>Phone: {user.phone}</p>

              <p>Website: {user.website}</p>

              <button type="button" onClick={() => handleSelectUser(user.id)}>
                Select
              </button>

              <button type="button" onClick={() => handleDeleteUser(user.id)}>
                Delete
              </button>

              <hr />
            </div>
          ))}
        </div>
      )}

      {/* ================= SELECTED USER ================= */}

      {selectedUser && (
        <div>
          <h2>Selected User</h2>

          <p>
            <strong>ID:</strong> {selectedUser.id}
          </p>

          <p>
            <strong>Name:</strong> {selectedUser.name}
          </p>

          <p>
            <strong>Username:</strong> {selectedUser.username}
          </p>

          <p>
            <strong>Email:</strong> {selectedUser.email}
          </p>

          <p>
            <strong>Phone:</strong> {selectedUser.phone}
          </p>

          <p>
            <strong>Website:</strong> {selectedUser.website}
          </p>

          <p>
            <strong>Company:</strong> {selectedUser.company.name}
          </p>

          <p>
            <strong>City:</strong> {selectedUser.address.city}
          </p>
        </div>
      )}
    </div>
  );
}

export default UserManager;
