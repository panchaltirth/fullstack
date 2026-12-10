import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { CartProvider } from "./context/CartContext";

import Navbar from "./components/Navbar";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import UserProfile from "./components/UserProfile";

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <CartProvider>
          <Navbar />

          <main>
            <UserProfile />

            <ProductList />

            <Cart />
          </main>
        </CartProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
