/**
 * Product Card Component
 * Complete MERN Stack Application - Beginner Friendly
 *
 * Displays a product card with image, price, rating, and available sizes as info
 */

import React from "react";
import { useNavigate } from "react-router-dom";
import { addToCart } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import "../styles/productCard.css";

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Get available sizes from product
  const availableSizes = product.sizes?.filter(s => s.stock > 0).map(s => s.size) || [];

  const handleAddToCart = async (e) => {
    e.stopPropagation(); // Prevent navigation if card is clickable
    e.preventDefault();

    if (!user) {
      if (window.confirm("Please login to add items to cart. Go to Login?")) {
        navigate("/login");
      }
      return;
    }

    if (product.isMock) {
      alert(`[SIMULATION] Added ${product.name} to cart!`);
      return;
    }

    try {
      // Defaulting size to first available or M if none specified in this simple view
      const sizeToUse = availableSizes.length > 0 ? availableSizes[0] : "M";
      await addToCart({ productId: product._id, size: sizeToUse, quantity: 1 });
      alert("Added to cart successfully!");
    } catch (error) {
      console.error("Add to cart error:", error);
      alert(error.response?.data?.error || "Failed to add to cart");
    }
  };

  return (
    <div className="product-card" onClick={() => navigate(`/product/${product._id}`)}>
      <div className="product-image-container">
        <img
          src={product.images?.[0] || product.image || "/placeholder.jpg"}
          alt={product.name}
          className="product-image"
        />
      </div>

      <div className="product-details">
        <div className="product-info-top">
          <div className="product-price-container">
            <h3 className="product-name">{product.name}</h3>
            <p className="product-price">₹{product.price}</p>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="discount-container">
                <p className="product-original-price">₹{product.originalPrice}</p>
                <span className="discount-badge">
                  {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                </span>
              </div>
            )}
          </div>

          {product.rating && product.rating.average > 0 && (
            <div className="product-rating">
              <span className="stars">
                {"★".repeat(Math.floor(product.rating.average))}
                {"☆".repeat(5 - Math.floor(product.rating.average))}
              </span>
              <span className="rating-text">
                ({product.rating.average})
              </span>
            </div>
          )}
        </div>

        <button
          className="add-to-cart-btn"
          onClick={(e) => {
            e.stopPropagation(); // Stop navigation to detail page
            handleAddToCart(e);
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
