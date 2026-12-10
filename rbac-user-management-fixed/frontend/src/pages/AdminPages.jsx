import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import UserForm from "../components/UserForm";
export function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => {
    api.get("/admin/dashboard").then((r) => setS(r.data.data));
  }, []);
  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="stats">
        <div className="panel">
          Total users <b>{s?.totalUsers ?? "—"}</b>
        </div>
        <div className="panel">
          Active users <b>{s?.activeUsers ?? "—"}</b>
        </div>
      </div>
      <Link className="primary button-link" to="/admin/users">
        Manage users
      </Link>
    </>
  );
}
export function Users() {
  const [q, setQ] = useState({
    page: 1,
    limit: 10,
    search: "",
    sortBy: "createdAt",
    sortOrder: "DESC",
    gender: "",
  });
  const [r, setR] = useState({
    data: [],
    pagination: { page: 1, total: 0, totalPages: 1 },
  });
  const [err, setErr] = useState("");
  useEffect(() => {
    const t = setTimeout(
      () =>
        api
          .get("/admin/users", { params: q })
          .then((x) => {
            setR(x.data);
            setErr("");
          })
          .catch((x) =>
            setErr(x.response?.data?.message || "Could not load users."),
          ),
      300,
    );
    return () => clearTimeout(t);
  }, [q]);
  const change = (k, v) =>
    setQ((o) => ({ ...o, [k]: v, page: k === "page" ? v : 1 }));
  async function del(id) {
    if (!window.confirm("Delete this user and all related records?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setQ((o) => ({ ...o }));
    } catch (e) {
      alert(e.response?.data?.message || "Delete failed.");
    }
  }
  return (
    <>
      <div className="row-between">
        <div>
          <h1>Users</h1>
          <p className="muted">
            Server-side search, filters, sorting and pagination.
          </p>
        </div>
        <Link className="primary button-link" to="/admin/users/new">
          + Add new user
        </Link>
      </div>
      <div className="toolbar">
        <input
          placeholder="Search name, email, city…"
          value={q.search}
          onChange={(e) => change("search", e.target.value)}
        />
        <select
          value={q.gender}
          onChange={(e) => change("gender", e.target.value)}
        >
          <option value="">All genders</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <select
          value={q.sortBy}
          onChange={(e) => change("sortBy", e.target.value)}
        >
          <option value="createdAt">Created date</option>
          <option value="name">Name</option>
          <option value="dateOfBirth">DOB</option>
          <option value="email">Email</option>
        </select>
        <select
          value={q.sortOrder}
          onChange={(e) => change("sortOrder", e.target.value)}
        >
          <option value="DESC">Descending</option>
          <option value="ASC">Ascending</option>
        </select>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>DOB</th>
              <th>City</th>
              <th>State</th>
              <th>Country</th>
              <th>Gender</th>
              <th>About</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {r.data.map((u) => (
              <tr key={u.id}>
                <td>
                  {u.profilePhotoUrl ? (
                    <img
                      className="avatar"
                      src={`http://localhost:5000${u.profilePhotoUrl}`}
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td>{u.name}</td>
                <td>{u.date_of_birth?.slice(0, 10) || "—"}</td>
                <td>{u.city || "—"}</td>
                <td>{u.state || "—"}</td>
                <td>{u.country || "—"}</td>
                <td>{u.gender || "—"}</td>
                <td className="clip">{u.about || "—"}</td>
                <td>
                  <div className="actions">
                    <Link to={`/admin/users/${u.id}`}>View</Link>
                    <Link to={`/admin/users/${u.id}/edit`}>Edit</Link>
                    <button className="text-danger" onClick={() => del(u.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!r.data.length && (
              <tr>
                <td colSpan="9" className="center">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="row-between pagination">
        <span>
          {r.pagination.total} records · Page {r.pagination.page} of{" "}
          {Math.max(1, r.pagination.totalPages)}
        </span>
        <div>
          <button
            className="secondary"
            disabled={q.page <= 1}
            onClick={() => change("page", q.page - 1)}
          >
            Previous
          </button>
          <button
            className="secondary"
            disabled={q.page >= r.pagination.totalPages}
            onClick={() => change("page", q.page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
export function AddUser() {
  const nav = useNavigate();
  async function save(fd) {
    await api.post("/admin/users", fd);
    nav("/admin/users");
  }
  return (
    <>
      <h1>Create user</h1>
      <UserForm onSubmit={save} />
    </>
  );
}
export function EditUser() {
  const { id } = useParams(),
    nav = useNavigate(),
    [u, setU] = useState(null);
  useEffect(() => {
    api
      .get(`/admin/users/${id}`)
      .then((r) => setU(r.data.data))
      .catch((e) => alert(e.response?.data?.message || "Load failed."));
  }, [id]);
  async function save(fd) {
    await api.put(`/admin/users/${id}`, fd);
    nav(`/admin/users/${id}`);
  }
  if (!u) return <p>Loading…</p>;
  return (
    <>
      <h1>Edit user</h1>
      <UserForm initial={u} editing onSubmit={save} />
    </>
  );
}
export function Details() {
  const { id } = useParams(),
    [u, setU] = useState(null);
  useEffect(() => {
    api.get(`/admin/users/${id}`).then((r) => setU(r.data.data));
  }, [id]);
  if (!u) return <p>Loading…</p>;
  return (
    <>
      <div className="row-between">
        <h1>User details</h1>
        <Link className="primary button-link" to={`/admin/users/${id}/edit`}>
          Edit user
        </Link>
      </div>
      <div className="panel">
        {u.profilePhotoUrl && (
          <img
            className="profile"
            src={`http://localhost:5000${u.profilePhotoUrl}`}
          />
        )}
        <h2>{u.name}</h2>
        <p>{u.email}</p>
        <div className="detail-grid">
          {[
            ["DOB", u.date_of_birth],
            ["Gender", u.gender],
            ["Country", u.country],
            ["State", u.state],
            ["City", u.city],
            ["Hobbies", u.hobbies.join(", ")],
            ["Skills", u.skills.join(", ")],
            ["About", u.about],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <p>{v || "—"}</p>
            </div>
          ))}
        </div>
        <h3>Documents</h3>
        {u.documents.map((d) => (
          <p key={d.id}>
            <a
              href={`http://localhost:5000${d.url}`}
              target="_blank"
              rel="noreferrer"
            >
              {d.original_name}
            </a>
          </p>
        ))}
        <h3>Employment</h3>
        {u.employment.map((j) => (
          <div className="job" key={j.id}>
            <b>
              {j.company_name} — {j.job_title}
            </b>
            {j.companyLogoUrl && (
              <p>
                <img
                  className="logo"
                  src={`http://localhost:5000${j.companyLogoUrl}`}
                />
              </p>
            )}
            <p>
              {j.employment_type} · {j.work_mode} · {j.experience_level}
            </p>
            <p>{j.description}</p>
            <p>Skills: {j.skills.join(", ")}</p>
            <p>Benefits: {j.benefits.join(", ")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
export function Profile() {
  const [name, setName] = useState(""),
    [msg, setMsg] = useState("");
  useEffect(() => {
    api.get("/admin/profile").then((r) => setName(r.data.user.name));
  }, []);
  async function save(e) {
    e.preventDefault();
    try {
      await api.put("/admin/profile", { name });
      setMsg("Profile updated.");
    } catch (x) {
      setMsg(x.response?.data?.message || "Update failed.");
    }
  }
  return (
    <>
      <h1>Admin profile</h1>
      <form className="panel form narrow" onSubmit={save}>
        <label>
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <button className="primary">Save name</button>
        {msg && <p>{msg}</p>}
      </form>
      <ChangePassword />
    </>
  );
}
function ChangePassword() {
  const [f, setF] = useState({ currentPassword: "", newPassword: "" }),
    [m, setM] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      const r = await api.put("/admin/change-password", f);
      setM(r.data.message);
      setF({ currentPassword: "", newPassword: "" });
    } catch (x) {
      setM(x.response?.data?.message || "Password change failed.");
    }
  }
  return (
    <form className="panel form narrow" onSubmit={submit}>
      <h3>Change password</h3>
      <label>
        Current password
        <input
          type="password"
          value={f.currentPassword}
          onChange={(e) => setF({ ...f, currentPassword: e.target.value })}
          required
        />
      </label>
      <label>
        New password
        <input
          type="password"
          minLength="8"
          value={f.newPassword}
          onChange={(e) => setF({ ...f, newPassword: e.target.value })}
          required
        />
      </label>
      <button className="primary">Change password</button>
      {m && <p>{m}</p>}
    </form>
  );
}
