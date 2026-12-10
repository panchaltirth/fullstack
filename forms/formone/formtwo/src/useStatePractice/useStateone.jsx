import { useState, useEffect } from "react";

export const UserProfile = () => {
  // =====================================================
  // CHALLENGE 1: USER PROFILE
  // =====================================================

  const [userone, setUserone] = useState({
    name: "Peter",
    age: 25,
    skills: ["React", "JavaScript"],
  });

  const [data, setData] = useState("");

  // Change Name
  const ChangeName = () => {
    setUserone((prev) => {
      return {
        ...prev,
        name: "Peter Parker",
      };
    });
  };

  // Change Age
  const ChangeAge = () => {
    setUserone((prev) => {
      return {
        ...prev,
        age: prev.age + 1,
      };
    });
  };

  // Add Skill
  const AddArray = () => {
    if (!data.trim()) return;

    setUserone((prev) => {
      return {
        ...prev,
        skills: [...prev.skills, data],
      };
    });

    setData("");
  };

  // =====================================================
  // CHALLENGE 2: THEME SWITCHER
  // =====================================================

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("theme");

    return savedTheme || "light";
  });

  // Toggle Theme
  const handleToggle = () => {
    setTheme((prev) => {
      return prev === "light" ? "dark" : "light";
    });
  };

  // Save Theme to localStorage
  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  // =====================================================
  // CHALLENGE 3: USER MANAGEMENT
  // ADD + SEARCH + TOGGLE + REMOVE
  // =====================================================

  const [userprofile, setUserprofile] = useState([
    {
      id: 1,
      name: "Peter",
      selected: true,
    },
    {
      id: 2,
      name: "Tony",
      selected: false,
    },
  ]);

  // Input for adding a new user
  const [newUser, setNewUser] = useState("");

  // Input for searching users
  const [search, setSearch] = useState("");

  // Add User
  const addUserProfile = () => {
    if (!newUser.trim()) return;

    setUserprofile((prev) => {
      return [
        ...prev,
        {
          id: prev.length > 0 ? prev[prev.length - 1].id + 1 : 1,
          name: newUser,
          selected: false,
        },
      ];
    });

    setNewUser("");
  };

  // Toggle User
  const UserToggle = (id) => {
    setUserprofile((prev) => {
      return prev.map((item) => {
        return item.id === id
          ? {
              ...item,
              selected: !item.selected,
            }
          : item;
      });
    });
  };

  // Remove User
  const Remove = (id) => {
    setUserprofile((prev) => {
      return prev.filter((item) => {
        return item.id !== id;
      });
    });
  };

  // Filter Users
  const filteredUsers = userprofile.filter((item) => {
    return item.name.toLowerCase().includes(search.toLowerCase());
  });

  // Empty search = show full list
  // Search value = show filtered list
  const displayedUsers = search.trim() === "" ? userprofile : filteredUsers;

  // =====================================================
  // CHALLENGE 4: NESTED OBJECT UPDATE
  // =====================================================

  const [nesteduser, nestedsetUser] = useState({
    name: "Peter Parker",
    address: {
      city: "New York",
      zip: "10001",
      hobbies: ["cricket", "rugby"],
      education: {
        school: "gls",
        standard: "7th",
      },
    },
  });

  // Change City
  const changeCity = () => {
    nestedsetUser((prev) => {
      return {
        ...prev,
        address: {
          ...prev.address,
          city: prev.address.city === "New York" ? "Ahmedabad" : "New York",
        },
      };
    });
  };

  // Add Hobbies
  const changehobbies = () => {
    nestedsetUser((prev) => {
      return {
        ...prev,
        address: {
          ...prev.address,
          hobbies: [...prev.address.hobbies, "Chess", "football"],
        },
      };
    });
  };

  // Change School
  const changeschool = () => {
    nestedsetUser((prev) => {
      return {
        ...prev,
        address: {
          ...prev.address,
          education: {
            ...prev.address.education,
            school: "Turf",
          },
        },
      };
    });
  };

  // =====================================================
  // JSX
  // =====================================================

  return (
    <div>
      {/* =====================================================
          CHALLENGE 1
      ===================================================== */}

      <h2>User Profile</h2>

      <button onClick={ChangeName}>Change Name</button>

      <button onClick={ChangeAge}>Change Age</button>

      <br />
      <br />

      <input
        type="text"
        value={data}
        onChange={(e) => {
          setData(e.target.value);
        }}
        placeholder="Enter skill"
      />

      <button onClick={AddArray}>Add Skill</button>

      <h1>
        {userone.name} - {userone.age}
      </h1>

      <h3>Skills:</h3>

      {userone.skills.map((item, index) => {
        return (
          <div key={index}>
            <h4>{item}</h4>
          </div>
        );
      })}

      <hr />

      {/* =====================================================
          CHALLENGE 2
      ===================================================== */}

      <h2>Theme Switcher</h2>

      <h1>Theme: {theme}</h1>

      <button onClick={handleToggle}>
        Switch to {theme === "light" ? "dark" : "light"}
      </button>

      <hr />

      {/* =====================================================
          CHALLENGE 3
      ===================================================== */}

      <h2>User Management</h2>

      {/* Add User */}

      <input
        type="text"
        value={newUser}
        onChange={(e) => {
          setNewUser(e.target.value);
        }}
        placeholder="Enter user name"
      />

      <button onClick={addUserProfile}>Add User Profile</button>

      <br />
      <br />

      {/* Search User */}

      <input
        type="text"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
        }}
        placeholder="Search users"
      />

      <br />
      <br />

      {/* Display Users */}

      {displayedUsers.map((item) => {
        return (
          <div key={item.id}>
            <h3>ID: {item.id}</h3>

            <h3>Name: {item.name}</h3>

            <h3>{item.selected ? "Selected" : "Not selected"}</h3>

            <button onClick={() => UserToggle(item.id)}>
              Toggle User Selection
            </button>

            <button onClick={() => Remove(item.id)}>Remove User Profile</button>

            <hr />
          </div>
        );
      })}

      <hr />

      {/* =====================================================
          CHALLENGE 4
      ===================================================== */}

      <h2>Nested User</h2>

      <h3>Name: {nesteduser.name}</h3>

      <h3>City: {nesteduser.address.city}</h3>

      <h3>ZIP: {nesteduser.address.zip}</h3>

      <button onClick={changeCity}>Change City</button>

      <button onClick={changehobbies}>Add Hobbies</button>

      <button onClick={changeschool}>Change School</button>

      <h3>Hobbies:</h3>

      {nesteduser.address.hobbies.map((item, index) => {
        return <p key={index}>{item}</p>;
      })}

      <h3>Education:</h3>

      <p>School: {nesteduser.address.education.school}</p>

      <p>Standard: {nesteduser.address.education.standard}</p>
    </div>
  );
};

export const SearchableUsers = () => {
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Peter",
      active: true,
    },
    {
      id: 2,
      name: "Tony",
      active: false,
    },
    {
      id: 3,
      name: "Bruce",
      active: true,
    },
  ]);

  const [search, setSearch] = useState("");
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  // Toggle user
  const toggleUser = (id) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? {
              ...user,
              active: !user.active,
            }
          : user,
      ),
    );
  };

  // Delete user
  const deleteUser = (id) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));
  };

  // Derived filtered users
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesActiveFilter = !showActiveOnly || user.active;

    return matchesSearch && matchesActiveFilter;
  });

  return (
    <div>
      <h2>User List</h2>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search user"
      />

      <br />
      <br />

      <label>
        <input
          type="checkbox"
          checked={showActiveOnly}
          onChange={(e) => setShowActiveOnly(e.target.checked)}
        />
        Show Active Users Only
      </label>

      <hr />

      {filteredUsers.length === 0 ? (
        <p>No users found</p>
      ) : (
        filteredUsers.map((user) => (
          <div key={user.id}>
            <p>
              {user.name} - {user.active ? "Active" : "Inactive"}
            </p>

            <button onClick={() => toggleUser(user.id)}>Toggle</button>

            <button onClick={() => deleteUser(user.id)}>Delete</button>
          </div>
        ))
      )}
    </div>
  );
};
