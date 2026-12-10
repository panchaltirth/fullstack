import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function ProtectedRoute({ roles }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="center">Restoring session…</p>;
  if (!user) return <Navigate to="/login" replace />;
  // A logged-in user who types another role's URL is sent to their own dashboard.
  if (roles && !roles.includes(user.role))
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  return <Outlet />;
}
