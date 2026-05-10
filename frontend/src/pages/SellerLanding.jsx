import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/SellerLanding.css';

const SellerLanding = () => {
    return (
        <div className="seller-landing">
            <div className="seller-hero">
                <div className="seller-hero-content">
                    <h1>Start Your Business on Fashion Vista</h1>
                    <p>Join thousands of sellers and reach millions of customers instantly.</p>
                    <div className="seller-cta-group">
                        <Link to="/seller/signup" className="primary-btn">Start Selling</Link>
                        <Link to="/seller/login" className="secondary-btn">Seller Login</Link>
                    </div>
                </div>
            </div>

            <section className="seller-features">
                <h2>Why Sell With Us?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <i className="fas fa-users"></i>
                        <h3>Reach Millions</h3>
                        <p>Access our vast customer base instantly.</p>
                    </div>
                    <div className="feature-card">
                        <i className="fas fa-wallet"></i>
                        <h3>Secure Payments</h3>
                        <p>Timely and secure payments directly to your bank.</p>
                    </div>
                    <div className="feature-card">
                        <i className="fas fa-chart-line"></i>
                        <h3>Growth Tools</h3>
                        <p>Advanced analytics to help you grow your business.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SellerLanding;
