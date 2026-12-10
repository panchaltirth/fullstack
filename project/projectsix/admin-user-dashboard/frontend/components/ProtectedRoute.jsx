import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  const location = useLocation();

  /**
   * Wait until AuthContext finishes trying to
   * restore the session from the refresh cookie.
   *
   * Without this check, a valid logged-in user
   * could briefly be redirected to /login while
   * the refresh request is still running.
   */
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
   * User is not authenticated.
   *
   * Save the current location so the login page
   * can optionally redirect back after login.
   */
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
