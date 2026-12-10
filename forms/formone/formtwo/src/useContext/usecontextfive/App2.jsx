import { createContext, useContext, useReducer } from "react";

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const existingItem = state.find((item) => item.id === action.payload.id);

      if (existingItem) {
        return state.map((item) =>
          item.id === action.payload.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        );
      }

      return [
        ...state,
        {
          ...action.payload,
          quantity: 1,
        },
      ];
    }

    case "INCREASE":
      return state.map((item) =>
        item.id === action.payload
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      );

    case "DECREASE":
      return state
        .map((item) =>
          item.id === action.payload
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0);

    case "REMOVE":
      return state.filter((item) => item.id !== action.payload);

    case "CLEAR":
      return [];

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

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  function addToCart(product) {
    dispatch({
      type: "ADD",
      payload: product,
    });
  }

  function increaseQuantity(id) {
    dispatch({
      type: "INCREASE",
      payload: id,
    });
  }

  function decreaseQuantity(id) {
    dispatch({
      type: "DECREASE",
      payload: id,
    });
  }

  function removeFromCart(id) {
    dispatch({
      type: "REMOVE",
      payload: id,
    });
  }

  function clearCart() {
    dispatch({
      type: "CLEAR",
    });
  }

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
