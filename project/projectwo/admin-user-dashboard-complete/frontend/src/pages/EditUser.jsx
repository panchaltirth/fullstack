import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getUserById } from "../services/user.service";
import UserForm from "../components/UserForm";

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserById(id)
      .then((response) => {
        setUser(response.data.data);
      })
      .catch((error) => {
        console.error("Failed to load user:", error);

        setError(error.response?.data?.message || "Failed to load user");
      });
  }, [id]);

  if (error) {
    return <p>{error}</p>;
  }

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <UserForm
      mode="edit"
      initial={user}
      onSuccess={() => navigate("/admin/users")}
      onCancel={() => navigate("/admin/users")}
    />
  );
}
