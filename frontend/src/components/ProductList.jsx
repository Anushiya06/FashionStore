import { useState } from "react";
import axios from "axios";
import products from "../data/products";
import "../styles/ProductList.css";

const ProductList = ({ category }) => {
  const [sortOrder, setSortOrder] = useState("default");
  const [addedItems, setAddedItems] = useState([]); // track added product IDs
  const token = localStorage.getItem("token");

  let filteredProducts = products.filter(product => product.category === category);

  if (sortOrder === "lowToHigh") {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (sortOrder === "highToLow") {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  }

  const addToCart = async (product) => {
    if (!token) {
      alert("Please login to add items to cart.");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/cart", {
        productId: product.id,
        name: product.name,
        price: product.price,
        size: product.size ? product.size[0] : "N/A", 
        quantity: 1,
        image: product.image
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // mark as added to cart (for styling)
      setAddedItems(prev => [...new Set([...prev, product.id])]);
    } catch (err) {
      console.error("Error adding to cart:", err);
      alert("Failed to add item.");
    }
  };

  return (
    <div className="product-container">
      <div className="sort-options">
        <label>Sort by Price:</label>
        <select onChange={(e) => setSortOrder(e.target.value)}>
          <option value="default">Default</option>
          <option value="lowToHigh">Low to High</option>
          <option value="highToLow">High to Low</option>
        </select>
      </div>
      <div className="product-grid">
        {filteredProducts.map(product => {
          const isAdded = addedItems.includes(product.id);
          return (
            <div key={product.id} className={`product-card ${isAdded ? 'added' : ''}`}>
              <div className="product-flex">
                <img src={product.image} alt={product.name} />
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p>₹{product.price}</p>
                  <button onClick={() => addToCart(product)} disabled={isAdded}>
                    {isAdded ? 'Added' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductList;
