/**
 * Wishlist Page Component
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * Displays user's wishlist with ability to add to cart or remove items
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getWishlist, removeFromWishlist, addToCart } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import '../styles/Wishlist.css';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSizes, setSelectedSizes] = useState({});
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchWishlist();
  }, [user, navigate]);

  /**
   * Fetch wishlist from API
   */
  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError(null);
      const wishlistData = await getWishlist();
      setWishlist(wishlistData);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load wishlist");
      console.error("Wishlist fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Remove product from wishlist
   */
  const handleRemove = async (productId) => {
    try {
      const updatedWishlist = await removeFromWishlist(productId);
      setWishlist(updatedWishlist);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to remove from wishlist");
      console.error("Remove wishlist error:", err);
    }
  };

  /**
   * Add product to cart from wishlist
   */
  const handleAddToCart = async (product) => {
    const size = selectedSizes[product._id];
    
    if (!size) {
      alert("Please select a size");
      return;
    }

    try {
      await addToCart({
        productId: product._id,
        size: size,
        quantity: 1
      });
      
      alert("Added to cart!");
      // Optionally remove from wishlist after adding to cart
      // await handleRemove(product._id);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to add to cart");
      console.error("Add to cart error:", err);
    }
  };

  /**
   * Handle size selection
   */
  const handleSizeSelect = (productId, size) => {
    setSelectedSizes(prev => ({
      ...prev,
      [productId]: size
    }));
  };

  if (loading) {
    return (
      <div className="wishlist-container">
        <div className="loading">Loading wishlist...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wishlist-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  if (!wishlist || !wishlist.items || wishlist.items.length === 0) {
    return (
      <div className="wishlist-container">
        <h2>Your Wishlist</h2>
        <div className="empty-wishlist">
          <p>Your wishlist is empty.</p>
          <Link to="/" className="shop-now-link">
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-container">
      <h2>Your Wishlist</h2>
      
      <div className="wishlist-grid">
        {wishlist.items.map((item) => {
          const product = item.product;
          if (!product) return null;

          const availableSizes = product.sizes?.filter(s => s.stock > 0).map(s => s.size) || [];
          const selectedSize = selectedSizes[product._id];

          return (
            <div key={item._id || product._id} className="wishlist-item">
              <div className="wishlist-item-image">
                <img 
                  src={product.images?.[0] || "/placeholder.jpg"} 
                  alt={product.name} 
                />
                <button 
                  className="remove-wishlist-btn"
                  onClick={() => handleRemove(product._id)}
                  title="Remove from wishlist"
                >
                  <i className="fas fa-heart filled"></i>
                </button>
              </div>

              <div className="wishlist-item-details">
                <h3>{product.name}</h3>
                <p className="wishlist-item-price">
                  ₹{product.price}
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="original-price">₹{product.originalPrice}</span>
                  )}
                </p>

                {availableSizes.length > 0 && (
                  <div className="size-selector">
                    <label>Select Size:</label>
                    <div className="size-buttons">
                      {availableSizes.map((size) => (
                        <button
                          key={size}
                          className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                          onClick={() => handleSizeSelect(product._id, size)}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="wishlist-item-actions">
                  <button 
                    className="add-to-cart-btn"
                    onClick={() => handleAddToCart(product)}
                    disabled={availableSizes.length > 0 && !selectedSize}
                  >
                    Add to Cart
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

export default Wishlist;
