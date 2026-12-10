import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getDashboard } from "../services/admin.service";

function Dashboard() {
  const [dashboard, setDashboard] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setError("");

        const data =
          await getDashboard();

        if (mounted) {
          setDashboard(data);
        }
      } catch (error) {
        if (!mounted) {
          return;
        }

        setError(
          error.response?.data?.message ||
            "Failed to load dashboard"
        );
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>

        <div
          role="alert"
          style={{
            padding: "16px",
            marginBottom: "16px",
            border: "1px solid #dc2626",
            borderRadius: "8px",
          }}
        >
          {error}
        </div>

        <button
          type="button"
          onClick={() =>
            window.location.reload()
          }
        >
          Retry
        </button>
      </div>
    );
  }

  const stats =
    dashboard?.stats || {};

  const recentUsers =
    dashboard?.recentUsers || [];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1>Dashboard</h1>

          <p>
            Overview of your user management
            system.
          </p>
        </div>

        <Link to="/admin/users/new">
          <button type="button">
            Add User
          </button>
        </Link>
      </div>

      {/* KPI CARDS */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <StatCard
          title="Total Users"
          value={
            stats.totalUsers ?? 0
          }
        />

        <StatCard
          title="Active Users"
          value={
            stats.activeUsers ?? 0
          }
        />

        <StatCard
          title="Inactive Users"
          value={
            stats.inactiveUsers ?? 0
          }
        />

        <StatCard
          title="Admins"
          value={
            stats.adminUsers ?? 0
          }
        />
      </section>

      {/* RECENT USERS */}
      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2>
            Recently Created Users
          </h2>

          <Link to="/admin/users">
            View all users
          </Link>
        </div>

        {recentUsers.length === 0 ? (
          <div
            style={{
              padding: "24px",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
          >
            No users found.
          </div>
        ) : (
          <div
            style={{
              overflowX: "auto",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse:
                  "collapse",
              }}
            >
              <thead>
                <tr>
                  <th style={cellStyle}>
                    Name
                  </th>

                  <th style={cellStyle}>
                    Email
                  </th>

                  <th style={cellStyle}>
                    Role
                  </th>

                  <th style={cellStyle}>
                    Status
                  </th>

                  <th style={cellStyle}>
                    Created
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentUsers.map(
                  (user) => (
                    <tr key={user.id}>
                      <td
                        style={
                          cellStyle
                        }
                      >
                        {user.firstName}{" "}
                        {user.lastName}
                      </td>

                      <td
                        style={
                          cellStyle
                        }
                      >
                        {user.email}
                      </td>

                      <td
                        style={
                          cellStyle
                        }
                      >
                        {user.role}
                      </td>

                      <td
                        style={
                          cellStyle
                        }
                      >
                        {user.status}
                      </td>

                      <td
                        style={
                          cellStyle
                        }
                      >
                        {formatDate(
                          user.createdAt
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
}) {
  return (
    <div
      style={{
        padding: "20px",
        border: "1px solid #ddd",
        borderRadius: "10px",
      }}
    >
      <p
        style={{
          margin: "0 0 8px",
        }}
      >
        {title}
      </p>

      <strong
        style={{
          fontSize: "28px",
        }}
      >
        {value}
      </strong>
    </div>
  );
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString();
}

const cellStyle = {
  padding: "12px",
  textAlign: "left",
  borderBottom:
    "1px solid #ddd",
};

export default Dashboard;