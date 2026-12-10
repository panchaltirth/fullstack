import { memo } from "react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useCart } from "../hooks/useCart";

function Navbar() {
  const { user, login, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { totalItems } = useCart();

  console.log("Navbar rendered");

  return (
    <nav>
      <h2>Shopping App</h2>

      <p>Theme: {theme}</p>

      <button onClick={toggleTheme}>Toggle Theme</button>

      <p>Cart: {totalItems}</p>

      {user ? (
        <>
          <span>Welcome, {user.name}</span>

          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <button onClick={login}>Login</button>
      )}
    </nav>
  );
}

export default memo(Navbar);
