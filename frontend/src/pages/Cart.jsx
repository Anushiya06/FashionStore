/**
 * Cart Page Component
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * Displays user's shopping cart with ability to update quantities and remove items
 */

import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getCart, updateCartItem, removeFromCart } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import "../styles/Cart.css";

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPayment, setShowPayment] = useState(false); // Toggle Payment View
  const [isProcessing, setIsProcessing] = useState(false); // Simulate Payment
  const { user } = useAuth();
  const navigate = useNavigate();

  // Fetch cart data when component loads
  useEffect(() => {
    if (!user) {
      setCart(null);
      setLoading(false);
      return;
    }
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const cartData = await getCart();
      setCart(cartData);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const updatedCart = await updateCartItem(itemId, newQuantity);
      setCart(updatedCart);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update quantity");
    }
  };

  const handleRemove = async (itemId) => {
    if (!window.confirm("Remove this item from cart?")) return;
    try {
      const updatedCart = await removeFromCart(itemId);
      setCart(updatedCart);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to remove item");
    }
  };

  // Mock Payment Handler
  const handlePayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate API call delay
    setTimeout(() => {
      setIsProcessing(false);
      alert("Payment Successful! Your order has been placed.");
      // In a real app, you would clear the cart here and redirect to orders
      navigate("/orders");
    }, 2000);
  };

  if (loading && user) return <div className="cart-page"><div className="loading">Loading cart...</div></div>;

  if (!user) {
    return (
      <div className="cart-page">
        <div className="empty-cart-container">
          <h2>Your Cart</h2>
          <p>Please login to view your cart.</p>
          <Link to="/login" className="action-btn">Login to Continue</Link>
        </div>
      </div>
    );
  }

  if (error) return <div className="cart-page"><div className="error-message">{error}</div></div>;

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="cart-page">
        <div className="empty-cart-container">
          <h2>Your Cart is Empty</h2>
          <p>It looks like you haven't added anything yet.</p>
          <Link to="/" className="action-btn">Start Shopping</Link>
        </div>
      </div>
    );
  }

  // Calculate totals
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal > 1000 ? 0 : 50;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h2>{showPayment ? "Secure Checkout" : "Shopping Cart"}</h2>
        {showPayment && (
          <button className="back-link" onClick={() => setShowPayment(false)}>
            &larr; Back to Cart
          </button>
        )}
      </div>

      <div className="cart-layout">
        {/* Left Column: Cart Items or Payment Form */}
        <div className="cart-main-section">
          {!showPayment ? (
            <div className="cart-items-list">
              {cart.items.map((item) => (
                <div key={item._id} className="cart-item-card">
                  <img
                    src={item.product?.images?.[0] || item.image || "/placeholder.jpg"}
                    alt={item.product?.name}
                    className="item-image"
                  />
                  <div className="item-info">
                    <h3>{item.product?.name || item.name}</h3>
                    <p className="item-meta">Size: {item.size}</p>
                    <p className="item-price">₹{item.price}</p>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-controls">
                      <button onClick={() => handleQuantityChange(item._id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => handleQuantityChange(item._id, item.quantity + 1)}>+</button>
                    </div>
                    <button className="remove-item-btn" onClick={() => handleRemove(item._id)}>
                      Remove
                    </button>
                  </div>
                  <div className="item-total-price">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="payment-module">
              <h3>Payment Details</h3>
              <form onSubmit={handlePayment} className="payment-form">
                <div className="form-group">
                  <label>Card Number</label>
                  <input type="text" placeholder="0000 0000 0000 0000" maxLength="19" required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input type="text" placeholder="MM/YY" maxLength="5" required />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input type="password" placeholder="123" maxLength="3" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input type="text" placeholder="Name on Card" required />
                </div>
                <button type="submit" className="pay-now-btn" disabled={isProcessing}>
                  {isProcessing ? "Processing..." : `Pay ₹${total}`}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Summary */}
        <div className="cart-summary-section">
          <div className="summary-card">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? "Free" : `₹${shipping}`}</span></div>
            <div className="summary-row"><span>Tax (GST 18%)</span><span>₹{tax}</span></div>
            <div className="summary-divider"></div>
            <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>

            {!showPayment && (
              <button className="checkout-btn" onClick={() => setShowPayment(true)}>
                Proceed to Checkout
              </button>
            )}

            <div className="secure-badge">
              <i className="fas fa-lock"></i> Secure Transaction
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
