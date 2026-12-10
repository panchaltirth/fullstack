import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import UserForm from "../components/UserForm";
import { getUserById } from "../services/user.service";

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadUser();
  }, [id]);

  async function loadUser() {
    try {
      setLoading(true);

      const data = await getUserById(id);

      setUser(data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load user.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <p>Loading user...</p>;
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>

        <button onClick={loadUser}>Retry</button>
      </div>
    );
  }

  if (!user) {
    return <p>User not found.</p>;
  }

  return (
    <UserForm
      mode="edit"
      user={user}
      onSuccess={() => {
        navigate("/admin/users");
      }}
      onCancel={() => navigate("/admin/users")}
    />
  );
}
