import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../styles/seller-dashboard.css';

const SellerSidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/seller/login');
    };

    return (
        <div className="seller-sidebar">
            <div className="seller-logo">
                <span>🛍️ Seller Panel</span>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/seller/dashboard" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
                    <span>📊 Dashboard</span>
                </NavLink>
                <NavLink to="/seller/products" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
                    <span>👕 My Products</span>
                </NavLink>
                <NavLink to="/seller/orders" className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}>
                    <span>📦 Orders</span>
                </NavLink>
            </nav>

            <div style={{ marginTop: 'auto' }}>
                <button onClick={handleLogout} className="sidebar-link" style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}>
                    <span>🚪 Logout</span>
                </button>
            </div>
        </div>
    );
};

export default SellerSidebar;
