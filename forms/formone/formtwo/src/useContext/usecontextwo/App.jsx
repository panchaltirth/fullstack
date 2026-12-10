import { createContext, useContext, useState } from "react";

const ThemeContext = createContext();
const FontSizeContext = createContext();
const UserContext = createContext();

function App() {
  const [theme, setTheme] = useState("light");
  const [fontSize, setFontSize] = useState(16);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = () => {
    setIsLoading(true);

    setTimeout(() => {
      setUser({
        name: "Peter Parker",
        email: "peter@example.com",
        role: "Admin",
      });

      setIsLoading(false);
    }, 1000);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, login, logout, isLoading }}>
      <FontSizeContext.Provider value={{ fontSize, setFontSize }}>
        <ThemeContext.Provider value={{ theme, setTheme }}>
          <Dashboard />
        </ThemeContext.Provider>
      </FontSizeContext.Provider>
    </UserContext.Provider>
  );
}

function Dashboard() {
  return <Profile />;
}

function Profile() {
  const { user, login, logout, isLoading } = useContext(UserContext);

  return (
    <>
      {isLoading ? (
        <h1>Loading...</h1>
      ) : user ? (
        <>
          <h1>{user.name}</h1>
          <h1>{user.email}</h1>
          <h1>{user.role}</h1>

          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <h1>No user exists</h1>

          <button onClick={login}>Login</button>
        </>
      )}
    </>
  );
}

function Navbar() {
  return <ThemeButton />;
}

function ThemeButton() {
  const { theme, setTheme } = useContext(ThemeContext);

  const toggleTheme = () => {
    setTheme((prev) => {
      return prev === "light" ? "dark" : "light";
    });
  };

  return (
    <>
      <h1>Current theme: {theme}</h1>

      <button onClick={toggleTheme}>Toggle Theme</button>
    </>
  );
}

function FontSizeController() {
  const { fontSize, setFontSize } = useContext(FontSizeContext);

  const increaseFontSize = () => {
    setFontSize((prevSize) => prevSize + 1);
  };

  const decreaseFontSize = () => {
    setFontSize((prevSize) => prevSize - 1);
  };

  return (
    <div>
      <button onClick={decreaseFontSize}>-</button>

      <span>{fontSize}px</span>

      <button onClick={increaseFontSize}>+</button>
    </div>
  );
}

function Preview() {
  const { fontSize } = useContext(FontSizeContext);

  return <p style={{ fontSize: `${fontSize}px` }}>Hello Peter!</p>;
}

export default App;
