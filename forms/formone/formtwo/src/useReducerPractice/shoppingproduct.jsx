import { useReducer, useState } from "react";

export const ShoppingReducer = () => {
  const initialState = {
    products: [
      {
        id: 1,
        name: "Laptop",
        price: 50000,
        quantity: 1,
      },
      {
        id: 2,
        name: "Phone",
        price: 20000,
        quantity: 2,
      },
      {
        id: 3,
        name: "Headphones",
        price: 5000,
        quantity: 3,
      },
    ],

    loading: false,
    selectedProductId: null,
  };

  function reducer(state, action) {
    switch (action.type) {
      case "SELECT_PRODUCT":
        return {
          ...state,
          selectedProductId: action.payload,
        };

      case "INCREASE_QUANTITY":
        return {
          ...state,
          products: state.products.map((product) => {
            return product.id === action.payload
              ? {
                  ...product,
                  quantity: product.quantity + 1,
                }
              : product;
          }),
        };

      case "DECREASE_QUANTITY":
        return {
          ...state,
          products: state.products.map((product) => {
            return product.id === action.payload
              ? {
                  ...product,
                  quantity: product.quantity - 1,
                }
              : product;
          }),
        };

      case "ADD_PRODUCT":
        return {
          ...state,
          products: [...state.products, action.payload],
        };

      case "UPDATE_PRODUCT":
        return {
          ...state,
          products: state.products.map((product) => {
            return product.id === action.payload.id
              ? {
                  ...product,
                  name: action.payload.data.name,
                  price: Number(action.payload.data.price),
                  quantity: Number(action.payload.data.quantity),
                }
              : product;
          }),
        };

      default:
        return state;
    }
  }

  const [state, dispatch] = useReducer(reducer, initialState);

  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    quantity: "",
  });

  const [editId, setEditId] = useState(null);

  const handleChange = (e) => {
    setProductForm((prev) => {
      return {
        ...prev,
        [e.target.name]: e.target.value,
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // UPDATE
    if (editId !== null) {
      dispatch({
        type: "UPDATE_PRODUCT",
        payload: {
          id: editId,
          data: productForm,
        },
      });

      setEditId(null);

      setProductForm({
        name: "",
        price: "",
        quantity: "",
      });

      return;
    }

    // ADD
    const newProduct = {
      id: Date.now(),
      name: productForm.name,
      price: Number(productForm.price),
      quantity: Number(productForm.quantity),
    };

    dispatch({
      type: "ADD_PRODUCT",
      payload: newProduct,
    });

    setProductForm({
      name: "",
      price: "",
      quantity: "",
    });
  };

  const handleEdit = (product) => {
    setEditId(product.id);

    setProductForm({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
    });
  };

  const selectedProduct = state.products.find(
    (product) => product.id === state.selectedProductId,
  );

  return (
    <>
      <h1>Product Management</h1>

      {/* ADD / UPDATE PRODUCT FORM */}

      <h2>{editId !== null ? "Update Product" : "Add Product"}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          value={productForm.name}
          onChange={handleChange}
          placeholder="Product Name"
        />

        <input
          type="number"
          name="price"
          value={productForm.price}
          onChange={handleChange}
          placeholder="Price"
        />

        <input
          type="number"
          name="quantity"
          value={productForm.quantity}
          onChange={handleChange}
          placeholder="Quantity"
        />

        <button type="submit">
          {editId !== null ? "Update Product" : "Add Product"}
        </button>

        {editId !== null && (
          <button
            type="button"
            onClick={() => {
              setEditId(null);

              setProductForm({
                name: "",
                price: "",
                quantity: "",
              });
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <hr />

      {/* PRODUCTS */}

      {state.products.map((product) => (
        <div key={product.id}>
          <h2>{product.name}</h2>

          <p>Price: ₹{product.price}</p>

          <p>Quantity: {product.quantity}</p>

          <button
            onClick={() =>
              dispatch({
                type: "SELECT_PRODUCT",
                payload: product.id,
              })
            }
          >
            Select Product
          </button>

          <button
            onClick={() =>
              dispatch({
                type: "INCREASE_QUANTITY",
                payload: product.id,
              })
            }
          >
            +
          </button>

          <button
            onClick={() =>
              dispatch({
                type: "DECREASE_QUANTITY",
                payload: product.id,
              })
            }
          >
            -
          </button>

          <button onClick={() => handleEdit(product)}>Edit Product</button>

          <hr />
        </div>
      ))}

      {/* LOADING */}

      <h2>Loading: {state.loading ? "true" : "false"}</h2>

      {/* SELECTED PRODUCT */}

      <h2>Selected Product</h2>

      {selectedProduct ? (
        <>
          <h3>Name: {selectedProduct.name}</h3>

          <h3>Price: ₹{selectedProduct.price}</h3>

          <h3>Quantity: {selectedProduct.quantity}</h3>
        </>
      ) : (
        <p>No product selected</p>
      )}

      {/* RESET */}

      <button>Reset</button>
    </>
  );
};
