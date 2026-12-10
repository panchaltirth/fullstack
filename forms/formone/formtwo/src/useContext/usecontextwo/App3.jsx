import { createContext, useContext } from "react";

const UserContext = createContext();
const ThemeContext = createContext();

function App() {
  const user = {
    name: "Peter Parker",
    role: "Admin",
  };

  const theme = "dark";

  return (
    <>
      <UserContext.Provider value={user}>
        <ThemeContext.Provider value={theme}>
          <Dashboard />
        </ThemeContext.Provider>
      </UserContext.Provider>

      <Footer />
    </>
  );
}

function Dashboard() {
  return <Navbar />;
}

function Navbar() {
  return <Profile />;
}

function Profile() {
  const user = useContext(UserContext);
  const theme = useContext(ThemeContext);

  return (
    <div>
      <h1>Name: {user.name}</h1>
      <h1>Role: {user.role}</h1>
      <h1>Theme: {theme}</h1>
    </div>
  );
}

function Footer() {
  return <h2>Footer</h2>;
}

export default App;
