import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../services/user.service";
import { useToast } from "../context/ToastContext";

export default function Profile() {
  const [u, setU] = useState(null);
  const { show } = useToast();

  useEffect(() => {
    getProfile()
      .then((response) => {
        setU(response.data.data);
      })
      .catch((error) => {
        show(
          error.response?.data?.message || "Failed to load profile",
          "error",
        );
      });
  }, []);

  if (!u) {
    return <p>Loading...</p>;
  }

  async function save(event) {
    event.preventDefault();

    try {
      const payload = {
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone || "",
        department: u.department || "",
        gender: u.gender || "",
        dob: u.dob || "",
        employmentType: u.employmentType,
        contractStartDate: u.contractStartDate || "",
        contractEndDate: u.contractEndDate || "",
        version: u.version,
      };

      const response = await updateProfile(payload);

      setU(response.data.data);

      show("Profile saved");
    } catch (error) {
      show(error.response?.data?.message || "Save failed", "error");
    }
  }

  return (
    <form className="card form" onSubmit={save}>
      <h1>Profile</h1>

      {["firstName", "lastName", "email", "phone", "department"].map((key) => (
        <label key={key}>
          {key}

          <input
            value={u[key] || ""}
            onChange={(event) =>
              setU({
                ...u,
                [key]: event.target.value,
              })
            }
          />
        </label>
      ))}

      <button type="submit">Save</button>
    </form>
  );
}
