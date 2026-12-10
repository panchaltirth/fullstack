import { useEffect, useState } from "react";

import {
  getProfile,
  updateProfile,
  uploadProfileAvatar,
} from "../services/user.service";

import { validateUpdateProfile } from "../validators/profile.validator";

function Profile() {
  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    department: "",
    gender: "",
    dob: "",
    employmentType: "",
    contractStartDate: "",
    contractEndDate: "",
    version: 1,
  });

  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] =
    useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      const data = await getProfile();

      setProfile(data);

      setForm({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        department: data.department || "",
        gender: data.gender || "",
        dob: formatDate(data.dob),
        employmentType:
          data.employmentType || "",
        contractStartDate:
          formatDate(
            data.contractStartDate
          ),
        contractEndDate:
          formatDate(
            data.contractEndDate
          ),
        version: data.version,
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(value) {
    if (!value) {
      return "";
    }

    return String(value).slice(0, 10);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setAvatar(file);

    const previewUrl =
      URL.createObjectURL(file);

    setAvatarPreview(previewUrl);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const {
      error: validationError,
    } = validateUpdateProfile(form);

    if (validationError) {
      setError(
        validationError.details
          .map(
            (detail) => detail.message
          )
          .join(", ")
      );

      return;
    }

    try {
      setSaving(true);

      const updatedProfile =
        await updateProfile(form);

      setProfile(updatedProfile);

      setForm({
        firstName:
          updatedProfile.firstName || "",
        lastName:
          updatedProfile.lastName || "",
        email:
          updatedProfile.email || "",
        phone:
          updatedProfile.phone || "",
        department:
          updatedProfile.department || "",
        gender:
          updatedProfile.gender || "",
        dob: formatDate(
          updatedProfile.dob
        ),
        employmentType:
          updatedProfile.employmentType ||
          "",
        contractStartDate:
          formatDate(
            updatedProfile.contractStartDate
          ),
        contractEndDate:
          formatDate(
            updatedProfile.contractEndDate
          ),
        version:
          updatedProfile.version,
      });

      setSuccess(
        "Profile updated successfully."
      );
    } catch (err) {
      if (
        err?.response?.status === 409
      ) {
        setError(
          "Your profile was modified somewhere else. Reload the profile and try again."
        );

        return;
      }

      setError(
        err?.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload() {
    if (!avatar) {
      setError(
        "Please select an image first."
      );

      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      await uploadProfileAvatar(avatar);

      setAvatar(null);
      setAvatarPreview("");

      setSuccess(
        "Profile image uploaded successfully."
      );

      await loadProfile();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Failed to upload profile image."
      );
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <h1>My Profile</h1>
          <p>
            View and update your account
            information.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div className="profile-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Profile preview"
              />
            ) : profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Profile"
              />
            ) : (
              <span>
                {profile?.firstName?.[0] || "U"}
              </span>
            )}
          </div>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={
              handleAvatarChange
            }
          />

          <button
            type="button"
            disabled={
              !avatar || uploading
            }
            onClick={
              handleAvatarUpload
            }
          >
            {uploading
              ? "Uploading..."
              : "Upload Image"}
          </button>

          <small>
            JPG, JPEG, PNG or WebP. Maximum
            2MB.
          </small>
        </div>

        <form
          className="profile-form"
          onSubmit={handleSubmit}
        >
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">
                First Name
              </label>

              <input
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">
                Last Name
              </label>

              <input
                id="lastName"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">
                Phone
              </label>

              <input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="department">
                Department
              </label>

              <input
                id="department"
                name="department"
                value={form.department}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">
                Gender
              </label>

              <select
                id="gender"
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">
                  Select
                </option>

                <option value="MALE">
                  Male
                </option>

                <option value="FEMALE">
                  Female
                </option>

                <option value="OTHER">
                  Other
                </option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dob">
                Date of Birth
              </label>

              <input
                id="dob"
                name="dob"
                type="date"
                value={form.dob}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="employmentType">
                Employment Type
              </label>

              <select
                id="employmentType"
                name="employmentType"
                value={
                  form.employmentType
                }
                onChange={handleChange}
              >
                <option value="">
                  Select
                </option>

                <option value="FULL_TIME">
                  Full Time
                </option>

                <option value="PART_TIME">
                  Part Time
                </option>

                <option value="CONTRACT">
                  Contract
                </option>

                <option value="INTERN">
                  Intern
                </option>
              </select>
            </div>
          </div>

          {form.employmentType ===
            "CONTRACT" && (
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="contractStartDate">
                  Contract Start Date
                </label>

                <input
                  id="contractStartDate"
                  name="contractStartDate"
                  type="date"
                  value={
                    form.contractStartDate
                  }
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="contractEndDate">
                  Contract End Date
                </label>

                <input
                  id="contractEndDate"
                  name="contractEndDate"
                  type="date"
                  value={
                    form.contractEndDate
                  }
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          <div className="profile-readonly">
            <div>
              <strong>Role:</strong>{" "}
              {profile?.role}
            </div>

            <div>
              <strong>Status:</strong>{" "}
              {profile?.status}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;