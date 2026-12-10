import { memo } from "react";
import { useAuth } from "../hooks/useAuth";

function UserProfile() {
  const { user } = useAuth();

  console.log("UserProfile rendered");

  if (!user) {
    return <p>Please login.</p>;
  }

  return (
    <section>
      <h2>User Profile</h2>

      <p>Name: {user.name}</p>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>
    </section>
  );
}

export default memo(UserProfile);
