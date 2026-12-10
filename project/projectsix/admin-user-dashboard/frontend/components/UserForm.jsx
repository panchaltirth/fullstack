import { useEffect, useMemo, useState } from "react";
import {
  createUser,
  getPermissions,
  updateUser,
  uploadUserAvatar,
} from "../services/user.service";
import {
  createUserSchema,
  updateUserSchema,
} from "../validators/user.validator";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phone: "",
  role: "USER",
  status: "ACTIVE",
  department: "",
  gender: "",
  dob: "",
  employmentType: "FULL_TIME",
  contractStartDate: "",
  contractEndDate: "",
  skills: [],
  permissionIds: [],
};

const SKILL_OPTIONS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "MySQL",
  "MongoDB",
  "AWS",
  "Docker",
  "Kubernetes",
  "Redis",
  "Kafka",
];

export default function UserForm({
  mode = "create",
  user = null,
  onSuccess,
  onCancel,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [permissions, setPermissions] = useState([]);

  const [skillInput, setSkillInput] = useState("");

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);
  const [permissionsLoading, setPermissionsLoading] =
    useState(true);

  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] =
    useState("");

  const isEdit = mode === "edit";

  useEffect(() => {
    loadPermissions();
  }, []);

  useEffect(() => {
    if (!user) return;

    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      role: user.role || "USER",
      status: user.status || "ACTIVE",
      department: user.department || "",
      gender: user.gender || "",
      dob: user.dob
        ? String(user.dob).slice(0, 10)
        : "",
      employmentType:
        user.employmentType || "FULL_TIME",
      contractStartDate: user.contractStartDate
        ? String(user.contractStartDate).slice(0, 10)
        : "",
      contractEndDate: user.contractEndDate
        ? String(user.contractEndDate).slice(0, 10)
        : "",
      skills: Array.isArray(user.skills)
        ? user.skills
        : [],
      permissionIds: Array.isArray(
        user.permissionIds
      )
        ? user.permissionIds
        : [],
      version: user.version,
    });
  }, [user]);

  async function loadPermissions() {
    try {
      setPermissionsLoading(true);

      const data = await getPermissions();

      setPermissions(data || []);
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Failed to load permissions"
      );
    } finally {
      setPermissionsLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: undefined,
    }));

    if (
      name === "employmentType" &&
      value !== "CONTRACT"
    ) {
      setForm((current) => ({
        ...current,
        employmentType: value,
        contractStartDate: "",
        contractEndDate: "",
      }));
    }

    if (
      name === "role" &&
      value !== "ADMIN"
    ) {
      setForm((current) => ({
        ...current,
        role: value,
        permissionIds: [],
      }));
    }
  }

  function handleSkillChange(event) {
    const selected = Array.from(
      event.target.selectedOptions
    ).map((option) => option.value);

    setForm((current) => ({
      ...current,
      skills: selected,
    }));
  }

  function togglePermission(permissionId) {
    setForm((current) => {
      const exists =
        current.permissionIds.includes(permissionId);

      return {
        ...current,
        permissionIds: exists
          ? current.permissionIds.filter(
              (id) => id !== permissionId
            )
          : [
              ...current.permissionIds,
              permissionId,
            ],
      };
    });
  }

  function addDynamicSkill() {
    const skill = skillInput.trim();

    if (!skill) return;

    if (skill.length > 100) {
      setServerError(
        "Dynamic skill cannot exceed 100 characters."
      );
      return;
    }

    if (form.skills.includes(skill)) {
      setSkillInput("");
      return;
    }

    if (form.skills.length >= 20) {
      setServerError(
        "Maximum 20 skills allowed."
      );
      return;
    }

    setForm((current) => ({
      ...current,
      skills: [...current.skills, skill],
    }));

    setSkillInput("");
  }

  function removeSkill(skill) {
    setForm((current) => ({
      ...current,
      skills: current.skills.filter(
        (item) => item !== skill
      ),
    }));
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setServerError(
        "Avatar must be smaller than 2MB."
      );
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setServerError(
        "Only JPG, PNG and WebP images are allowed."
      );
      return;
    }

    setAvatar(file);

    const url = URL.createObjectURL(file);

    setAvatarPreview(url);
  }

  const visiblePermissions = useMemo(() => {
    if (form.role !== "ADMIN") {
      return [];
    }

    return permissions;
  }, [form.role, permissions]);

  function normalizeForm() {
    return {
      ...form,
      permissionIds: form.role === "ADMIN"
        ? form.permissionIds
        : [],
      contractStartDate:
        form.employmentType === "CONTRACT"
          ? form.contractStartDate
          : "",
      contractEndDate:
        form.employmentType === "CONTRACT"
          ? form.contractEndDate
          : "",
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");
    setSuccess("");
    setErrors({});

    const payload = normalizeForm();

    if (!isEdit && !payload.password) {
      setErrors({
        password: "Password is required.",
      });

      return;
    }

    const schema = isEdit
      ? updateUserSchema
      : createUserSchema;

    const { error, value } =
      schema.validate(payload, {
        abortEarly: false,
        stripUnknown: true,
      });

    if (error) {
      const nextErrors = {};

      error.details.forEach((detail) => {
        const field = detail.path[0];

        if (!nextErrors[field]) {
          nextErrors[field] = detail.message;
        }
      });

      setErrors(nextErrors);

      return;
    }

    try {
      setLoading(true);

      let savedUser;

      if (isEdit) {
        savedUser = await updateUser(
          user.id,
          value
        );
      } else {
        savedUser = await createUser(value);
      }

      if (avatar && savedUser?.id) {
        await uploadUserAvatar(
          savedUser.id,
          avatar
        );
      }

      setSuccess(
        isEdit
          ? "User updated successfully."
          : "User created successfully."
      );

      if (onSuccess) {
        onSuccess(savedUser);
      }
    } catch (error) {
      const status =
        error.response?.status;

      if (status === 409) {
        setServerError(
          error.response?.data?.message ||
            "The user was modified by another request. Refresh and try again."
        );

        return;
      }

      setServerError(
        error.response?.data?.message ||
          "Unable to save user."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setForm(
      user
        ? {
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || "",
            password: "",
            phone: user.phone || "",
            role: user.role || "USER",
            status: user.status || "ACTIVE",
            department: user.department || "",
            gender: user.gender || "",
            dob: user.dob
              ? String(user.dob).slice(0, 10)
              : "",
            employmentType:
              user.employmentType ||
              "FULL_TIME",
            contractStartDate:
              user.contractStartDate
                ? String(
                    user.contractStartDate
                  ).slice(0, 10)
                : "",
            contractEndDate:
              user.contractEndDate
                ? String(
                    user.contractEndDate
                  ).slice(0, 10)
                : "",
            skills: user.skills || [],
            permissionIds:
              user.permissionIds || [],
            version: user.version,
          }
        : EMPTY_FORM
    );

    setAvatar(null);
    setAvatarPreview("");
    setErrors({});
    setServerError("");
    setSuccess("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h2>
        {isEdit ? "Edit User" : "Create User"}
      </h2>

      {serverError && (
        <div
          style={{
            padding: 12,
            marginBottom: 16,
            background: "#fee2e2",
          }}
        >
          {serverError}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: 12,
            marginBottom: 16,
            background: "#dcfce7",
          }}
        >
          {success}
        </div>
      )}

      <section>
        <h3>Basic Information</h3>

        <div>
          <label>First Name</label>
          <input
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
          />
          {errors.firstName && (
            <small>{errors.firstName}</small>
          )}
        </div>

        <div>
          <label>Last Name</label>
          <input
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
          />
          {errors.lastName && (
            <small>{errors.lastName}</small>
          )}
        </div>

        <div>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && (
            <small>{errors.email}</small>
          )}
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder={
              isEdit
                ? "Leave blank to keep existing password"
                : ""
            }
          />
          {errors.password && (
            <small>{errors.password}</small>
          )}
        </div>

        <div>
          <label>Phone</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>Department</label>
          <input
            name="department"
            value={form.department}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>DOB</label>
          <input
            type="date"
            name="dob"
            value={form.dob}
            onChange={handleChange}
          />
        </div>
      </section>

      <section>
        <h3>Role & Status</h3>

        <div>
          <label>Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <div>
          <label>Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">
              INACTIVE
            </option>
          </select>
        </div>
      </section>

      <section>
        <h3>Gender</h3>

        {["MALE", "FEMALE", "OTHER"].map(
          (gender) => (
            <label
              key={gender}
              style={{
                marginRight: 16,
              }}
            >
              <input
                type="radio"
                name="gender"
                value={gender}
                checked={
                  form.gender === gender
                }
                onChange={handleChange}
              />

              {gender}
            </label>
          )
        )}
      </section>

      <section>
        <h3>Employment</h3>

        <select
          name="employmentType"
          value={form.employmentType}
          onChange={handleChange}
        >
          <option value="FULL_TIME">
            FULL TIME
          </option>

          <option value="PART_TIME">
            PART TIME
          </option>

          <option value="CONTRACT">
            CONTRACT
          </option>

          <option value="INTERN">
            INTERN
          </option>
        </select>

        {form.employmentType ===
          "CONTRACT" && (
          <div
            style={{
              marginTop: 16,
              padding: 16,
              border: "1px solid #ddd",
            }}
          >
            <h4>Contract Information</h4>

            <label>
              Contract Start Date
            </label>

            <input
              type="date"
              name="contractStartDate"
              value={
                form.contractStartDate
              }
              onChange={handleChange}
            />

            {errors.contractStartDate && (
              <small>
                {
                  errors.contractStartDate
                }
              </small>
            )}

            <label>
              Contract End Date
            </label>

            <input
              type="date"
              name="contractEndDate"
              value={
                form.contractEndDate
              }
              onChange={handleChange}
            />

            {errors.contractEndDate && (
              <small>
                {errors.contractEndDate}
              </small>
            )}
          </div>
        )}
      </section>

      <section>
        <h3>Skills</h3>

        <p>
          Multi-select dropdown
        </p>

        <select
          multiple
          value={form.skills}
          onChange={handleSkillChange}
          style={{
            minHeight: 160,
            minWidth: 300,
          }}
        >
          {SKILL_OPTIONS.map((skill) => (
            <option
              key={skill}
              value={skill}
            >
              {skill}
            </option>
          ))}
        </select>

        <div
          style={{
            marginTop: 12,
          }}
        >
          <input
            value={skillInput}
            onChange={(event) =>
              setSkillInput(
                event.target.value
              )
            }
            placeholder="Add custom skill"
          />

          <button
            type="button"
            onClick={addDynamicSkill}
          >
            + Add Skill
          </button>
        </div>

        <div>
          {form.skills.map((skill) => (
            <span
              key={skill}
              style={{
                display: "inline-flex",
                gap: 8,
                padding: 8,
                margin: 4,
                border: "1px solid #ccc",
              }}
            >
              {skill}

              <button
                type="button"
                onClick={() =>
                  removeSkill(skill)
                }
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>

      {form.role === "ADMIN" && (
        <section>
          <h3>Permissions</h3>

          {permissionsLoading ? (
            <p>
              Loading permissions...
            </p>
          ) : visiblePermissions.length ===
            0 ? (
            <p>
              No permissions available.
            </p>
          ) : (
            visiblePermissions.map(
              (permission) => (
                <label
                  key={permission.id}
                  style={{
                    display: "block",
                    marginBottom: 8,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.permissionIds.includes(
                      permission.id
                    )}
                    onChange={() =>
                      togglePermission(
                        permission.id
                      )
                    }
                  />

                  <strong>
                    {permission.name}
                  </strong>

                  {permission.description && (
                    <span>
                      {" "}
                      —{" "}
                      {permission.description}
                    </span>
                  )}
                </label>
              )
            )
          )}
        </section>
      )}

      <section>
        <h3>Profile Image</h3>

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={handleAvatarChange}
        />

        {avatarPreview && (
          <div>
            <img
              src={avatarPreview}
              alt="Preview"
              width="120"
              height="120"
              style={{
                objectFit: "cover",
              }}
            />
          </div>
        )}
      </section>

      {isEdit && (
        <input
          type="hidden"
          name="version"
          value={form.version}
        />
      )}

      <div
        style={{
          display: "flex",
          gap: 12,
          marginTop: 24,
        }}
      >
        <button
          type="submit"
          disabled={
            loading ||
            permissionsLoading
          }
        >
          {loading
            ? "Saving..."
            : isEdit
            ? "Update User"
            : "Create User"}
        </button>

        <button
          type="button"
          onClick={resetForm}
          disabled={loading}
        >
          Reset
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}