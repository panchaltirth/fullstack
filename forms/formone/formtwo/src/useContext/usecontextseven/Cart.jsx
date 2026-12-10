import { memo } from "react";
import { useCart } from "../hooks/useCart";

function Cart() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  console.log("Cart rendered");

  return (
    <section>
      <h2>Cart</h2>

      <p>Total Items: {totalItems}</p>

      {cart.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        cart.map((item) => (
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
        ))
      )}

      <h3>Total: ₹{totalPrice}</h3>

      <button onClick={clearCart}>Clear Cart</button>
    </section>
  );
}

export default memo(Cart);
