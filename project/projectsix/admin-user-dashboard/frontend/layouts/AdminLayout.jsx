import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { logout } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";

function AdminLayout() {
  const navigate = useNavigate();
  const { user, clearAuth } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      // Even if the backend request fails,
      // clear the local authentication state.
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  }

  return (
    <div>
      <header>
        <h1>Admin User Dashboard</h1>

        <div>
          <span>
            {user?.firstName} {user?.lastName}
          </span>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <nav>
        <NavLink to="/admin/dashboard">Dashboard</NavLink>

        <NavLink to="/admin/users">Users</NavLink>

        <NavLink to="/profile">My Profile</NavLink>
      </nav>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
