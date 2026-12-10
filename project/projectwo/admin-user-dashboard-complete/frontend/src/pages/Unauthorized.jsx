import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="center">
      <div className="card">
        <h1>403</h1>

        <h2>Access Denied</h2>

        <p>You do not have permission to access this page.</p>

        <Link to="/login">Go to Login</Link>
      </div>
    </div>
  );
}
