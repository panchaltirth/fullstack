import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { CartProvider } from "./context/CartContext";

import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import { useCart } from "./hooks/useCart";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <CartProvider>
          <Dashboard />
        </CartProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

function Dashboard() {
  return <ProductPage />;
}

function ProductPage() {
  const { user, login, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { cart, addToCart, removeFromCart } = useCart();

  const ironManSuit = {
    id: 2,
    name: "Iron Man Suit",
    price: 1499,
  };

  return (
    <div>
      <h1>Product Page</h1>

      <hr />

      <h2>Authentication</h2>

      {user ? (
        <>
          <p>Name: {user.name}</p>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>

          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <>
          <p>Not Logged In</p>
          <button onClick={login}>Login</button>
        </>
      )}

      <hr />

      <h2>Theme</h2>

      <p>Current Theme: {theme}</p>

      <button onClick={toggleTheme}>Toggle Theme</button>

      <hr />

      <h2>Cart</h2>

      <p>Cart Items: {cart.length}</p>

      <button onClick={() => addToCart(ironManSuit)}>Add Iron Man Suit</button>

      {cart.map((item) => (
        <div key={item.id}>
          <h3>{item.name}</h3>
          <p>Price: ₹{item.price}</p>

          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
}

export default App;
