import { useState } from "react";

export const Ecommerce = () => {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");

  const products = [
    { id: 1, name: "Laptop", category: "electronics", price: 50000 },
    { id: 2, name: "Phone", category: "electronics", price: 30000 },
    { id: 3, name: "Shoes", category: "fashion", price: 3000 },
    { id: 4, name: "T-Shirt", category: "fashion", price: 1000 },
    { id: 5, name: "Mouse", category: "electronics", price: 1000 },
    { id: 6, name: "Keyboard", category: "electronics", price: 2000 },
  ];
  const [category, setCategory] = useState("all");

  // Add product to cart
  const addCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);

      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Remove entire item
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Search products
  const filteredProducts = products
    .filter((product) => {
      if (search === "") {
        return true;
      }

      return product.name.toLowerCase().includes(search.toLowerCase());
    })
    .filter((product) => {
      if (category == "all") {
        return true;
      }
      return product.category == category;
    });

  // Derived values
  const totalQuantity = cart.reduce((acc, item) => {
    return acc + item.quantity;
  }, 0);

  const totalPrice = cart.reduce((acc, item) => {
    return acc + item.quantity * item.price;
  }, 0);

  return (
    <>
      <div>
        <h2>Products</h2>

        {/* Search */}
        <input
          type="text"
          value={search}
          placeholder="Search product"
          onChange={(e) => setSearch(e.target.value)}
        />

        <br />
        <br />

        {/* Product List */}
        {filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id}>
              <h3>{product.name}</h3>
              <p>Category: {product.category}</p>
              <p>Price: ₹{product.price}</p>

              <button onClick={() => addCart(product)}>Add to Cart</button>

              <hr />
            </div>
          ))
        )}

        {/* Cart */}
        <h2>Cart</h2>

        {cart.length === 0 ? (
          <p>Cart is empty</p>
        ) : (
          <div>
            {cart.map((item) => (
              <div key={item.id}>
                <h3>{item.name}</h3>

                <p>Price: ₹{item.price}</p>

                <button onClick={() => decreaseQuantity(item.id)}>-</button>

                <span> {item.quantity} </span>

                <button onClick={() => increaseQuantity(item.id)}>+</button>

                <button onClick={() => removeFromCart(item.id)}>Remove</button>

                <hr />
              </div>
            ))}
          </div>
        )}

        {/* Cart Totals */}
        <h3>Total Quantity: {totalQuantity}</h3>
        <h3>Total Price: ₹{totalPrice}</h3>
        <button onClick={() => setCategory("all")}>All</button>

        <button onClick={() => setCategory("electronics")}>Electronics</button>

        <button onClick={() => setCategory("fashion")}>Fashion</button>
      </div>
    </>
  );
};
