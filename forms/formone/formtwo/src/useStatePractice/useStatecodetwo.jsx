import { useState } from "react";

export const AdminManagement = () => {
  // -----------------------------
  // Users State
  // -----------------------------
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Peter Parker",
      email: "peter@gmail.com",
      role: "Developer",
      active: true,

      phones: [
        {
          number: "",
          type: "Personal",
        },
      ],

      addresses: [
        {
          cities: [""],
          pincode: "",
        },
      ],
    },

    {
      id: 2,
      name: "Tony Stark",
      email: "tony@gmail.com",
      role: "Manager",
      active: true,

      phones: [
        {
          number: "",
          type: "Personal",
        },
      ],

      addresses: [
        {
          cities: [""],
          pincode: "",
        },
      ],
    },

    {
      id: 3,
      name: "Bruce Wayne",
      email: "bruce@gmail.com",
      role: "Designer",
      active: false,

      phones: [
        {
          number: "",
          type: "Personal",
        },
      ],

      addresses: [
        {
          cities: [""],
          pincode: "",
        },
      ],
    },
  ]);
  // -----------------------------
  // Form State
  // -----------------------------
  const initialForm = {
    name: "",
    email: "",
    role: "Developer",
    active: true,

    phones: [
      {
        number: "",
        type: "Personal",
      },
    ],

    addresses: [
      {
        cities: [""],
        pincode: "",
      },
    ],
  };

  const handleAddAddress = () => {
    setForm((prev) => {
      return {
        ...prev,
        addresses: [
          ...prev.addresses,
          {
            cities: [""],
            pincode: "",
          },
        ],
      };
    });
  };

  const handleRemoveAddress = (addressIndex) => {
    setForm((prev) => {
      if (prev.addresses.length == 1) {
        return prev;
      }

      return {
        ...prev,
        addresses: prev.addresses.filter((item, i) => {
          return addressIndex !== i;
        }),
      };
    });
  };

  const handlePincodeChange = (addressindex, value) => {
    setForm((prev) => {
      return {
        ...prev,
        addresses: prev.addresses.map((address, i) => {
          return addressindex == i
            ? {
                ...address,
                pincode: value,
              }
            : address;
        }),
      };
    });
  };

  const handleAddCity = (addressindex) => {
    setForm((prev) => {
      return {
        ...prev,
        addresses: prev.addresses.map((address, i) => {
          return i === addressindex
            ? {
                ...address,
                cities: [...address.cities, ""],
              }
            : address;
        }),
      };
    });
  };

  const handleCityChange = (addressindex, cityIndex, value) => {
    setForm((prev) => {
      return {
        ...prev,
        addresses: prev.addresses.map((address, i) => {
          return addressindex === i
            ? {
                ...address,
                cities: address.cities.map((city, j) => {
                  return cityIndex === j ? value : city;
                }),
              }
            : address;
        }),
      };
    });
  };
  const handleRemoveCity = (addressindex, cityindex) => {
    setForm((prev) => {
      return {
        ...prev,
        addresses: prev.addresses.map((address, i) => {
          if (addressindex !== i) {
            return address;
          }

          if (address.cities.length === 1) {
            return address;
          }

          return {
            ...address,
            cities: address.cities.filter((city, j) => {
              return cityindex !== j;
            }),
          };
        }),
      };
    });
  };

  const [form, setForm] = useState(initialForm);

  // -----------------------------
  // Edit State
  // -----------------------------
  const [editId, setEditId] = useState(null);

  // -----------------------------
  // Search State
  // -----------------------------
  const [search, setSearch] = useState("");

  // -----------------------------
  // Role Filter State
  // -----------------------------
  const [roleFilter, setRoleFilter] = useState("all");

  // -----------------------------
  // Status Filter State
  // -----------------------------
  const [statusFilter, setStatusFilter] = useState("all");

  // -----------------------------
  // Normal Form Change
  // -----------------------------
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // -----------------------------
  // Phone Change
  // -----------------------------
  const handlePhoneChange = (index, value) => {
    console.log(value, index);
    setForm((prev) => {
      return {
        ...prev,
        phones: prev.phones.map((phone, i) => {
          return index == i ? { ...phone, number: value } : phone;

          //   if (i === index) {
          //     return value;
          //   } else {
          //     return phone;
          //   }
        }),
      };
    });
  };

  const handlePhoneTypeChange = (index, value) => {
    setForm((prev) => {
      return {
        ...prev,
        phones: prev.phones.map((phone, i) => {
          return index == i ? { ...phone, type: value } : phone;
        }),
      };
    });
  };
  // -----------------------------
  // Add Phone
  // -----------------------------
  const handleAddPhone = () => {
    setForm((prev) => {
      return {
        ...prev,
        phones: [...prev.phones, { number: "", type: "Personal" }],
      };
    });
  };

  // -----------------------------
  // Remove Phone
  // -----------------------------
  const handleRemovePhone = (index) => {
    setForm((prev) => {
      if (prev.phones.length === 1) {
        return prev;
      }
      return {
        ...prev,
        phones: prev.phones.filter((item, i) => i !== index),
      };
    });
  };

  // -----------------------------
  // Add / Update User
  // -----------------------------
  const submitForm = (e) => {
    e.preventDefault();

    // UPDATE USER
    if (editId !== null) {
      setUsers((prev) =>
        prev.map((user) =>
          user.id === editId
            ? {
                ...form,
                id: user.id,
              }
            : user,
        ),
      );

      setEditId(null);
      setForm(initialForm);

      return;
    }

    // ADD USER
    const newUser = {
      ...form,
      id: Date.now(),
    };

    setUsers((prev) => [...prev, newUser]);
    setForm(initialForm);
  };

  // -----------------------------
  // Edit User
  // -----------------------------
  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,

      phones: user.phones.map((phone) => ({
        ...phone,
      })),

      addresses: user.addresses.map((address) => ({
        ...address,
        cities: [...address.cities],
      })),
    });

    setEditId(user.id);
  };

  // -----------------------------
  // Delete User
  // -----------------------------
  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((user) => user.id !== id));

    if (editId === id) {
      setEditId(null);
      setForm(initialForm);
    }
  };

  // -----------------------------
  // Toggle Active
  // -----------------------------
  const handleToggleActive = (id) => {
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

  // -----------------------------
  // Cancel Edit
  // -----------------------------
  const handleCancel = () => {
    setForm(initialForm);
    setEditId(null);
  };

  // -----------------------------
  // Search + Role + Status Filter
  // -----------------------------
  const filteredUsers = users
    .filter((user) => {
      if (search === "") return true;

      return user.name.toLowerCase().includes(search.toLowerCase());
    })
    .filter((user) => {
      if (roleFilter === "all") return true;

      return user.role === roleFilter;
    })
    .filter((user) => {
      if (statusFilter === "all") return true;

      if (statusFilter === "true") {
        return user.active === true;
      }

      if (statusFilter === "false") {
        return user.active === false;
      }

      return true;
    });

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <>
      <h2>Admin User Management</h2>

      {/* ----------------------------- */}
      {/* Search + Filters */}
      {/* ----------------------------- */}

      <div>
        <input
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="Developer">Developer</option>
          <option value="Manager">Manager</option>
          <option value="Designer">Designer</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      <hr />

      {/* ----------------------------- */}
      {/* Users */}
      {/* ----------------------------- */}

      <div>
        {filteredUsers.length === 0 ? (
          <p>No users found.</p>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id}>
              <h2>Name: {user.name}</h2>

              <p>Email: {user.email}</p>

              <p>Role: {user.role}</p>

              <p>Status: {user.active ? "Active" : "Inactive"}</p>

              <h4>Phone Numbers</h4>

              {user.phones.map((phone, index) => (
                <p key={index}>
                  Phone {index + 1}: {phone.number || "Not added"} ({phone.type}
                  )
                </p>
              ))}

              <button type="button" onClick={() => handleEdit(user)}>
                Edit
              </button>

              <button type="button" onClick={() => handleToggleActive(user.id)}>
                {user.active ? "Deactivate" : "Activate"}
              </button>

              <button type="button" onClick={() => handleDelete(user.id)}>
                Delete
              </button>

              <hr />
            </div>
          ))
        )}
      </div>

      {/* ----------------------------- */}
      {/* Add / Edit Form */}
      {/* ----------------------------- */}

      <h3>{editId !== null ? "Edit User" : "Add User"}</h3>

      <form onSubmit={submitForm}>
        {/* Name */}

        <div>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
          />
        </div>

        <br />

        {/* Email */}

        <div>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
          />
        </div>

        <br />

        {/* Role */}

        <div>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="Developer">Developer</option>
            <option value="Manager">Manager</option>
            <option value="Designer">Designer</option>
          </select>
        </div>

        <br />

        {/* Active */}

        <label>
          <input
            type="checkbox"
            name="active"
            checked={form.active}
            onChange={handleChange}
          />
          Active
        </label>

        <br />
        <br />

        {/* ----------------------------- */}
        {/* Dynamic Phone Numbers */}
        {/* ----------------------------- */}

        <h3>Phone Numbers</h3>

        {form.phones.map((phone, index) => (
          <div key={index}>
            <label>Phone {index + 1}</label>

            <input
              type="tel"
              value={phone.number}
              placeholder="Enter phone number"
              onChange={(e) => handlePhoneChange(index, e.target.value)}
            />

            <select
              value={phone.type}
              onChange={(e) => handlePhoneTypeChange(index, e.target.value)}
            >
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Emergency">Emergency</option>
            </select>

            <button type="button" onClick={() => handleRemovePhone(index)}>
              Remove
            </button>

            <br />
            <br />
          </div>
        ))}

        <button type="button" onClick={handleAddPhone}>
          + Add Phone
        </button>
        <br />
        <br />

        {/* const initialForm = {
        name: "",
        email: "",
        role: "Developer",
        active: true,

        phones: [
        {
            number: "",
            type: "Personal",
        },
        ],

        addresses: [
        {
            cities: [""],
            pincode: "",
        },
        ],
    }; */}

        <h3>Dynamic Address</h3>
        {form.addresses.map((address, addressindex) => (
          <div key={addressindex}>
            <h1>Address {addressindex + 1}</h1>

            {address.cities.map((city, cityIndex) => (
              <div key={cityIndex}>
                <label>city {cityIndex + 1}</label>

                <input
                  type="text"
                  value={city}
                  onChange={(e) =>
                    handleCityChange(addressindex, cityIndex, e.target.value)
                  }
                />
                <button
                  type="button"
                  onClick={() => handleRemoveCity(addressIndex, cityIndex)}
                >
                  Remove
                </button>
                <br />
                <br />
              </div>
            ))}

            <button type="button" onClick={() => handleAddCity(addressIndex)}>
              + Add City
            </button>

            <br />
            <br />

            <label>Pincode</label>

            <input
              type="text"
              value={address.pincode}
              placeholder="Enter pincode"
              onChange={(e) =>
                handlePincodeChange(addressIndex, e.target.value)
              }
            />

            <br />
            <br />

            <button
              type="button"
              onClick={() => handleRemoveAddress(addressIndex)}
            >
              Remove Address
            </button>

            <hr />
          </div>
        ))}

        {/* Add Address */}

        <button type="button" onClick={handleAddAddress}>
          + Add Address
        </button>

        <br />
        <br />

        {/* Submit */}

        <button type="submit">
          {editId !== null ? "Update User" : "Add User"}
        </button>

        {/* Cancel */}

        {editId !== null && (
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        )}
      </form>
    </>
  );
};

export default AdminManagement;
