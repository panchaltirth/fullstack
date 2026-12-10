import { memo } from "react";
import { useCart } from "../hooks/useCart";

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
  {
    id: 3,
    name: "Captain America Shield",
    price: 799,
  },
];

function ProductList() {
  const { addToCart } = useCart();

  console.log("ProductList rendered");

  return (
    <section>
      <h2>Products</h2>

      {products.map((product) => (
        <div key={product.id}>
          <h3>{product.name}</h3>

          <p>₹{product.price}</p>

          <button onClick={() => addToCart(product)}>Add to Cart</button>
        </div>
      ))}
    </section>
  );
}

export default memo(ProductList);
