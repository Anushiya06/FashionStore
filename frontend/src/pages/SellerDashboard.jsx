import React, { useState, useEffect } from 'react';
import { getSellerStats } from '../services/api';
import '../styles/seller-dashboard.css';

const SellerDashboard = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalEarnings: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getSellerStats();
                setStats(data);
            } catch (err) {
                setError('Failed to load dashboard statistics');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="seller-main"><p>Loading stats...</p></div>;

    return (
        <div className="seller-dashboard-content">
            <header className="seller-header">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p className="stat-label">Welcome to your store's performance summary</p>
                </div>
            </header>

            {error && <div className="badge badge-danger" style={{ marginBottom: '1rem' }}>{error}</div>}

            <div className="seller-stats-grid">
                <div className="stat-card">
                    <span className="stat-label">Total Earnings</span>
                    <span className="stat-value">₹{stats.totalEarnings.toLocaleString()}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Total Orders</span>
                    <span className="stat-value">{stats.totalOrders}</span>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Active Products</span>
                    <span className="stat-value">{stats.totalProducts}</span>
                </div>
            </div>

            <div className="seller-table-container" style={{ padding: '2rem', textAlign: 'center' }}>
                <h3 style={{ marginBottom: '1rem' }}>Recent Performance</h3>
                <p style={{ color: 'var(--seller-text-muted)' }}>
                    Your store is performing well! Keep adding new products to reach more customers.
                </p>
                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                    <div className="badge badge-success">Top Rated Seller</div>
                    <div className="badge badge-pending">Growth: +12%</div>
                </div>
            </div>
        </div>
    );
};

export default SellerDashboard;
