import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function UserLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="layout">
      <aside>
        <h2>User</h2>

        <nav>
          <Link to="/user">Dashboard</Link>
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
