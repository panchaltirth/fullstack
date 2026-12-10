import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="layout">
      <aside>
        <h2>Admin</h2>
        <nav>
          <Link to="/admin/dashboard">Dashboard</Link>
          <Link to="/admin/users">Users</Link>
          <Link to="/profile">Profile</Link>
        </nav>
        <button onClick={logout}>Logout</button>
      </aside>
      <main>
        <header>
          <span>
            {user?.firstName} {user?.lastName}
          </span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
