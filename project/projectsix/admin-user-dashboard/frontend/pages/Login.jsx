import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Joi from "joi";

import { useAuth } from "../context/AuthContext";

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .email({ tlds: false })
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Enter a valid email address",
      "any.required": "Email is required",
    }),

  password: Joi.string()
    .min(8)
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.min":
        "Password must be at least 8 characters",
      "any.required": "Password is required",
    }),

  deviceName: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .default("Web Browser"),
});

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    isAuthenticated,
  } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    deviceName: "Web Browser",
  });

  const [errors, setErrors] =
    useState({});

  const [serverError, setServerError] =
    useState("");

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  /**
   * If the user is already authenticated,
   * there is no reason to display the login form.
   */
  if (isAuthenticated) {
    return null;
  }

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    /**
     * Clear the individual field error
     * once the user starts correcting it.
     */
    setErrors((current) => {
      if (!current[name]) {
        return current;
      }

      const next = {
        ...current,
      };

      delete next[name];

      return next;
    });

    setServerError("");
  }

  function validateForm() {
    const {
      error,
      value,
    } = loginSchema.validate(form, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (!error) {
      setErrors({});
      return value;
    }

    const fieldErrors = {};

    for (const detail of error.details) {
      const field =
        detail.path[0];

      if (!fieldErrors[field]) {
        fieldErrors[field] =
          detail.message;
      }
    }

    setErrors(fieldErrors);

    return null;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");

    const validatedData =
      validateForm();

    if (!validatedData) {
      return;
    }

    setIsSubmitting(true);

    try {
      const result =
        await login(
          validatedData
        );

      /**
       * Respect an existing protected-route
       * destination if one exists.
       *
       * Example:
       *
       * User tries /profile
       *      ↓
       * Redirected to /login
       *      ↓
       * Successful login
       *      ↓
       * Back to /profile
       */
      const from =
        location.state?.from?.pathname;

      if (from) {
        navigate(from, {
          replace: true,
        });

        return;
      }

      /**
       * Otherwise route based on role.
       */
      if (
        result.user.role === "ADMIN"
      ) {
        navigate(
          "/admin/dashboard",
          {
            replace: true,
          }
        );

        return;
      }

      navigate("/user", {
        replace: true,
      });
    } catch (error) {
      const response =
        error.response;

      const message =
        response?.data?.message ||
        "Login failed. Please check your credentials.";

      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "32px",
          border: "1px solid #ddd",
          borderRadius: "12px",
        }}
      >
        <h1>Login</h1>

        <p>
          Sign in to your account.
        </p>

        {serverError && (
          <div
            role="alert"
            style={{
              marginBottom: "16px",
              padding: "12px",
              borderRadius: "8px",
              background: "#fee2e2",
              color: "#991b1b",
            }}
          >
            {serverError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
        >
          <div
            style={{
              marginBottom: "16px",
            }}
          >
            <label
              htmlFor="email"
              style={{
                display: "block",
                marginBottom: "6px",
              }}
            >
              Email
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              disabled={isSubmitting}
              style={{
                width: "100%",
                padding: "10px",
                boxSizing: "border-box",
              }}
            />

            {errors.email && (
              <p
                style={{
                  color: "#dc2626",
                  margin: "6px 0 0",
                }}
              >
                {errors.email}
              </p>
            )}
          </div>

          <div
            style={{
              marginBottom: "16px",
            }}
          >
            <label
              htmlFor="password"
              style={{
                display: "block",
                marginBottom: "6px",
              }}
            >
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              disabled={isSubmitting}
              style={{
                width: "100%",
                padding: "10px",
                boxSizing: "border-box",
              }}
            />

            {errors.password && (
              <p
                style={{
                  color: "#dc2626",
                  margin: "6px 0 0",
                }}
              >
                {errors.password}
              </p>
            )}
          </div>

          <div
            style={{
              marginBottom: "20px",
            }}
          >
            <label
              htmlFor="deviceName"
              style={{
                display: "block",
                marginBottom: "6px",
              }}
            >
              Device name
            </label>

            <input
              id="deviceName"
              name="deviceName"
              type="text"
              value={form.deviceName}
              onChange={handleChange}
              placeholder="Chrome Desktop"
              disabled={isSubmitting}
              style={{
                width: "100%",
                padding: "10px",
                boxSizing: "border-box",
              }}
            />

            {errors.deviceName && (
              <p
                style={{
                  color: "#dc2626",
                  margin: "6px 0 0",
                }}
              >
                {errors.deviceName}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: "100%",
              padding: "12px",
              cursor: isSubmitting
                ? "not-allowed"
                : "pointer",
            }}
          >
            {isSubmitting
              ? "Signing in..."
              : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;