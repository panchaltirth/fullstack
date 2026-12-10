import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, logout } = useAuth(),
    navigate = useNavigate(),
    admin = user.role === "admin";
  async function exit() {
    await logout();
    navigate("/login", { replace: true });
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <h2>
          Manage<span>Pro</span>
        </h2>
        <small>{admin ? "ADMIN PANEL" : "USER PANEL"}</small>
        {admin ? (
          <>
            <NavLink to="/admin/dashboard">Dashboard</NavLink>
            <NavLink to="/admin/users">Users</NavLink>
            <NavLink to="/admin/profile">My profile</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/user/dashboard">Dashboard</NavLink>
            <NavLink to="/user/profile">My profile</NavLink>
          </>
        )}
        <button className="logout" onClick={exit}>
          Log out
        </button>
      </aside>
      <main className="main">
        <header>
          Welcome, {user.name} <span className="pill">{user.role}</span>
        </header>
        <section>
          <Outlet />
        </section>
      </main>
    </div>
  );
}
