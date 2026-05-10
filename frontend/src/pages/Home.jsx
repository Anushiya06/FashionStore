import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProductCard from "../components/ProductCard";
import Footer from "../components/Footer";
import "../styles/home.css";

const Home = () => {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchTrendingProducts = async () => {
      try {
        // Import the API service
        const { getTrendingProducts } = await import('../services/api');

        // Use the API service to fetch trending products
        const data = await getTrendingProducts();
        setTrendingProducts(data);
      } catch (error) {
        console.error('Failed to fetch trending products:', error);
        // Set empty array to prevent mapping errors
        setTrendingProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingProducts();
  }, []);

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1>FASHION VISTA</h1>
          <p>Discover Your Style, Define Your Trend</p>
          <div className="hero-buttons">
            <Link to="/women" className="shop-now-btn">Shop Women</Link>
            <Link to="/men" className="shop-now-btn outline">Shop Men</Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="feature-grid">
          <div className="feature-card">
            <i className="fas fa-truck"></i>
            <h3>Free Shipping</h3>
            <p>On orders over ₹999</p>
          </div>
          <div className="feature-card">
            <i className="fas fa-undo"></i>
            <h3>Easy Returns</h3>
            <p>30-day return policy</p>
          </div>
          <div className="feature-card">
            <i className="fas fa-shield-alt"></i>
            <h3>Secure Payment</h3>
            <p>100% secure checkout</p>
          </div>
          {user && (
            <div className="feature-card">
              <i className="fas fa-tshirt"></i>
              <h3>Virtual Try-On</h3>
              <p>Try before you buy</p>
            </div>
          )}
        </div>
      </section>

      <section className="categories">
        <h2>Shop by Category</h2>
        <div className="category-grid">
          <Link to="/women" className="category-card women">
            <div className="category-content">
              <h3>Women</h3>
              <p>Discover the latest trends</p>
            </div>
          </Link>
          <Link to="/men" className="category-card men">
            <div className="category-content">
              <h3>Men</h3>
              <p>Style redefined</p>
            </div>
          </Link>
          <Link to="/kids" className="category-card kids">
            <div className="category-content">
              <h3>Kids</h3>
              <p>Playful and comfortable</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="trending-products">
        <h2>Trending Now</h2>
        {loading ? (
          <div className="loading">Loading trending products...</div>
        ) : (
          <div className="product-grid">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isInWishlist={user?.wishlist?.includes(product._id)}
              />
            ))}
          </div>
        )}
      </section>



      {!user && (
        <section className="cta-section">
          <div className="cta-content">
            <h2>Join Fashion Vista Today</h2>
            <p>Get exclusive access to deals and personalized recommendations</p>
            <div className="cta-buttons">
              <Link to="/signup" className="cta-btn primary">Sign Up Now</Link>
              <Link to="/login" className="cta-btn secondary">Login</Link>
            </div>
          </div>
        </section>
      )}

    </div>
  );
};

export default Home;