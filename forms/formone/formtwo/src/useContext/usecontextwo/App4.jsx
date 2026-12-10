import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

function App() {
  const [user, setUser] = useState(null);

  function login() {
    setUser({
      name: "Peter Parker",
      email: "peter@example.com",
      role: "Admin",
    });
  }

  function logout() {
    setUser(null);
  }

  return (
    <>
      <AuthContext.Provider value={{ user, login, logout }}>
        <Profile />
      </AuthContext.Provider>

      {/* Testing component outside Provider */}
      <TestComponent />
    </>
  );
}

function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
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

function TestComponent() {
  const { user } = useAuth();

  return <h2>{user?.name}</h2>;
}

export default App;
