import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./hooks/useAuth";

function App() {
  return (
    <AuthProvider>
      <Profile />
    </AuthProvider>
  );
}

function Profile() {
  const { user, login, logout } = useAuth();

  if (!user) {
    return (
      <div>
        <h1>Not Logged In</h1>
        <button onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div>
      <h1>Name: {user.name}</h1>
      <h2>Email: {user.email}</h2>
      <h2>Role: {user.role}</h2>

      <button onClick={logout}>Logout</button>
    </div>
  );
}

export default App;
