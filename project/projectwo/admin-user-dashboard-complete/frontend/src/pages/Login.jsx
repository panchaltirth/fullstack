import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();

    try {
      const r = await login({ email, password });

      nav(r.data.data.user.role === "ADMIN" ? "/admin/dashboard" : "/user");
    } catch (e) {
      setError(e.response?.data?.message || "Login failed");
      console.error("Login error:", e);
    }
  }

  return (
    <>
      <style>{`
        .password-wrapper {
          position: relative;
          width: 100%;
        }

        .password-wrapper input {
          width: 100%;
          padding-right: 45px;
          box-sizing: border-box;
        }

        .password-toggle {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          padding: 5px;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
        }

        .password-toggle:hover {
          opacity: 0.7;
        }
      `}</style>

      <div className="auth">
        <form className="card" onSubmit={submit}>
          <h1>Admin Dashboard</h1>

          {error && <p className="error">{error}</p>}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <button type="submit">Login</button>
        </form>
      </div>
    </>
  );
}
