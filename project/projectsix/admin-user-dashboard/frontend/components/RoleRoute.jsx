import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RoleRoute({ allowedRoles = [] }) {
  const {
    user,
    isAuthenticated,
    isLoading,
  } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        Loading...
      </div>
    );
  }

  /**
   * RoleRoute should normally be rendered
   * inside ProtectedRoute, but keeping this
   * check makes the component defensive.
   */
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  /**
   * Authenticated but unauthorized.
   */
  if (
    !user ||
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to="/user"
        replace
      />
    );
  }

  return <Outlet />;
}

export default RoleRoute;