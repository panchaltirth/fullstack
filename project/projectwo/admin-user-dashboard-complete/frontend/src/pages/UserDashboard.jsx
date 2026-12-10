import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUserDashboard } from "../services/user.service";

export default function UserDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserDashboard()
      .then((response) => {
        setData(response.data.data);
      })
      .catch((error) => {
        setError(error.response?.data?.message || "Failed to load dashboard");
      });
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  if (!data) {
    return <p>Loading...</p>;
  }

  const { user } = data;

  return (
    <div className="dashboard">
      <h1>
        Welcome, {user.firstName} {user.lastName}
      </h1>

      <p>Here's an overview of your account.</p>

      <div className="card">
        <h3>My Account</h3>

        <p>
          <strong>Name:</strong> {user.firstName} {user.lastName}
        </p>

        <p>
          <strong>Email:</strong> {user.email}
        </p>

        <p>
          <strong>Role:</strong> {user.role}
        </p>

        <p>
          <strong>Status:</strong> {user.status}
        </p>

        <Link to="/profile">View Profile</Link>
      </div>
    </div>
  );
}
