import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { getProfile } from "../services/user.service";

function UserDashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const data = await getProfile();

      setProfile(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  const accountAge = useMemo(() => {
    if (!profile?.createdAt) {
      return "—";
    }

    const createdAt = new Date(profile.createdAt);

    if (Number.isNaN(createdAt.getTime())) {
      return "—";
    }

    const now = new Date();

    const difference = now.getTime() - createdAt.getTime();

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    if (days < 1) {
      return "Less than 1 day";
    }

    if (days === 1) {
      return "1 day";
    }

    if (days < 30) {
      return `${days} days`;
    }

    const months = Math.floor(days / 30);

    if (months < 12) {
      return `${months} month${months === 1 ? "" : "s"}`;
    }

    const years = Math.floor(months / 12);

    return `${years} year${years === 1 ? "" : "s"}`;
  }, [profile?.createdAt]);

  const profileCompletion = useMemo(() => {
    if (!profile) {
      return 0;
    }

    const fields = [
      profile.firstName,
      profile.lastName,
      profile.email,
      profile.phone,
      profile.department,
      profile.gender,
      profile.dob,
      profile.employmentType,
    ];

    const completed = fields.filter(
      (field) =>
        field !== null && field !== undefined && String(field).trim() !== "",
    ).length;

    return Math.round((completed / fields.length) * 100);
  }, [profile]);

  if (loading) {
    return (
      <div className="user-dashboard">
        <div className="dashboard-loading">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-dashboard">
        <div className="alert alert-error">{error}</div>

        <button type="button" onClick={loadProfile}>
          Try Again
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="user-dashboard">
        <div className="alert alert-error">
          Profile information is unavailable.
        </div>
      </div>
    );
  }

  return (
    <div className="user-dashboard">
      {/* Header */}
      <div className="user-dashboard-header">
        <div>
          <h1>Welcome, {profile.firstName}!</h1>

          <p>Here's an overview of your account.</p>
        </div>

        <Link to="/profile">Edit Profile</Link>
      </div>

      {/* Account Summary */}
      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <span className="stat-label">Account Status</span>

          <strong>{profile.status || "—"}</strong>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Role</span>

          <strong>{profile.role || "—"}</strong>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Employment</span>

          <strong>{formatEmploymentType(profile.employmentType)}</strong>
        </div>

        <div className="dashboard-stat-card">
          <span className="stat-label">Account Age</span>

          <strong>{accountAge}</strong>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-grid">
        {/* Profile Card */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Account Information</h2>

              <p>Your basic account details.</p>
            </div>

            <Link to="/profile">Edit</Link>
          </div>

          <div className="account-information">
            <div className="information-row">
              <span>Full Name</span>

              <strong>
                {profile.firstName} {profile.lastName}
              </strong>
            </div>

            <div className="information-row">
              <span>Email</span>

              <strong>{profile.email}</strong>
            </div>

            <div className="information-row">
              <span>Phone</span>

              <strong>{profile.phone || "Not provided"}</strong>
            </div>

            <div className="information-row">
              <span>Department</span>

              <strong>{profile.department || "Not assigned"}</strong>
            </div>

            <div className="information-row">
              <span>Gender</span>

              <strong>{formatGender(profile.gender)}</strong>
            </div>

            <div className="information-row">
              <span>Date of Birth</span>

              <strong>
                {profile.dob ? formatDate(profile.dob) : "Not provided"}
              </strong>
            </div>
          </div>
        </section>

        {/* Profile Completion */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Profile Completion</h2>

              <p>Keep your account information up to date.</p>
            </div>

            <strong>{profileCompletion}%</strong>
          </div>

          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${profileCompletion}%`,
              }}
            />
          </div>

          <p className="progress-message">
            {profileCompletion === 100
              ? "Your profile is complete."
              : "Complete your profile to keep your information current."}
          </p>

          {profileCompletion < 100 && (
            <Link to="/profile">Complete Profile</Link>
          )}
        </section>

        {/* Employment Information */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Employment Information</h2>

              <p>Current employment details.</p>
            </div>
          </div>

          <div className="account-information">
            <div className="information-row">
              <span>Employment Type</span>

              <strong>{formatEmploymentType(profile.employmentType)}</strong>
            </div>

            {profile.employmentType === "CONTRACT" && (
              <>
                <div className="information-row">
                  <span>Contract Start</span>

                  <strong>
                    {profile.contractStartDate
                      ? formatDate(profile.contractStartDate)
                      : "—"}
                  </strong>
                </div>

                <div className="information-row">
                  <span>Contract End</span>

                  <strong>
                    {profile.contractEndDate
                      ? formatDate(profile.contractEndDate)
                      : "—"}
                  </strong>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <div>
              <h2>Quick Actions</h2>

              <p>Common account actions.</p>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/profile">View / Edit Profile</Link>

            <button type="button" onClick={loadProfile}>
              Refresh Account Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function formatEmploymentType(value) {
  if (!value) {
    return "Not specified";
  }

  const labels = {
    FULL_TIME: "Full Time",
    PART_TIME: "Part Time",
    CONTRACT: "Contract",
    INTERN: "Intern",
  };

  return labels[value] || value;
}

function formatGender(value) {
  if (!value) {
    return "Not provided";
  }

  const labels = {
    MALE: "Male",
    FEMALE: "Female",
    OTHER: "Other",
  };

  return labels[value] || value;
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString();
}

export default UserDashboard;
