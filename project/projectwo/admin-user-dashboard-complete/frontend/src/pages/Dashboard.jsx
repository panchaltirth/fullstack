import { useEffect, useState } from "react";
import { getDashboard } from "../services/user.service";
export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => {
    getDashboard().then((r) => setD(r.data.data));
  }, []);
  if (!d) return <p>Loading...</p>;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid">
        {[
          ["Total users", d.totalUsers],
          ["Active", d.activeUsers],
          ["Inactive", d.inactiveUsers],
          ["Admins", d.adminCount],
          ["Users", d.userCount],
        ].map((x) => (
          <div className="card" key={x[0]}>
            <small>{x[0]}</small>
            <strong>{x[1]}</strong>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Recently created</h3>
        {d.recentUsers.map((u) => (
          <div className="row" key={u.id}>
            {u.firstName} {u.lastName} — {u.email} — {u.role}
          </div>
        ))}
      </div>
    </>
  );
}
