import { createContext, useContext } from "react";

// 3 separate contexts
const AuthContext = createContext();
const ThemeContext = createContext();
const CartContext = createContext();

function App() {
  const user = {
    name: "Peter Parker",
    role: "Admin",
  };

  const theme = "dark";

  const cart = [
    {
      id: 1,
      name: "Spider-Man Suit",
      price: 999,
    },
  ];

  return (
    <>
      <AuthContext.Provider value={user}>
        <ThemeContext.Provider value={theme}>
          <CartContext.Provider value={cart}>
            <Dashboard />
          </CartContext.Provider>
        </ThemeContext.Provider>
      </AuthContext.Provider>
    </>
  );
}

function Dashboard() {
  return <ProductPage />;
}

function ProductPage() {
  const user = useContext(AuthContext);
  const theme = useContext(ThemeContext);
  const cart = useContext(CartContext);

  return (
    <div>
      <h1>User: {user.name}</h1>
      <h2>Role: {user.role}</h2>

      <h2>Theme: {theme}</h2>

      <h2>Cart Items: {cart.length}</h2>

      {cart.map((item) => (
        <div key={item.id}>
          <h3>Product: {item.name}</h3>
          <p>Price: ₹{item.price}</p>
        </div>
      ))}
    </div>
  );
}

export default App;
