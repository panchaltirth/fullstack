import { CartProvider } from "./context/CartContext";
import { useCart } from "./hooks/useCart";

function App() {
  return (
    <CartProvider>
      <ProductList />
    </CartProvider>
  );
}

function ProductList() {
  const {
    cart,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const products = [
    {
      id: 1,
      name: "Spider-Man Suit",
      price: 999,
    },
    {
      id: 2,
      name: "Iron Man Suit",
      price: 1499,
    },
  ];

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <div>
      <h1>Products</h1>

      {products.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>₹{product.price}</p>

          <button onClick={() => addToCart(product)}>Add to Cart</button>
        </div>
      ))}

      <hr />

      <h2>Cart Items: {totalItems}</h2>

      {cart.length === 0 && <p>Your cart is empty.</p>}

      {cart.map((item) => (
        <div key={item.id}>
          <h3>{item.name}</h3>

          <p>
            ₹{item.price} × {item.quantity}
          </p>

          <button onClick={() => decreaseQuantity(item.id)}>-</button>

          <span> {item.quantity} </span>

          <button onClick={() => increaseQuantity(item.id)}>+</button>

          <button onClick={() => removeFromCart(item.id)}>Remove</button>
        </div>
      ))}

      <hr />

      <h2>Total: ₹{totalPrice}</h2>

      <button onClick={clearCart}>Clear Cart</button>
    </div>
  );
}

export default App;
