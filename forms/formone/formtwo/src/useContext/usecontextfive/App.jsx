import { createContext, useContext, useReducer } from "react";

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];

    case "REMOVE":
      return state.filter((item) => item.id !== action.payload);

    default:
      return state;
  }
}

function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, []);

  return (
    <CartContext.Provider value={{ cart, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}

function App() {
  return (
    <CartProvider>
      <ProductList />
    </CartProvider>
  );
}

function ProductList() {
  const { cart, dispatch } = useContext(CartContext);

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

  function addToCart(product) {
    dispatch({
      type: "ADD",
      payload: product,
    });
  }

  function removeFromCart(id) {
    dispatch({
      type: "REMOVE",
      payload: id,
    });
  }

  return (
    <div>
      <h1>Products</h1>

      {products.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>Price: ₹{product.price}</p>

          <button onClick={() => addToCart(product)}>Add to Cart</button>
        </div>
      ))}

      <hr />

      <h2>Cart Items: {cart.length}</h2>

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
