import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalSellers: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await getAdminStats();
            setStats(data);
        } catch (err) {
            console.error('Failed to fetch admin stats', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="admin-main">Loading System Overview...</div>;

    return (
        <div className="admin-dashboard-page">
            <header className="admin-header">
                <h1>System Overview</h1>
                <p style={{ color: 'var(--admin-secondary)' }}>Centralized control for the entire platform</p>
            </header>

            <div className="admin-stats-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-label">Total Users</div>
                    <div className="admin-stat-value">{stats.totalUsers}</div>
                </div>
                <div className="admin-stat-card">
                    <div className="admin-stat-label">Active Sellers</div>
                    <div className="admin-stat-value">{stats.totalSellers}</div>
                </div>
                <div className="admin-stat-card">
                    <div className="admin-stat-label">Total Products</div>
                    <div className="admin-stat-value">{stats.totalProducts}</div>
                </div>
                <div className="admin-stat-card">
                    <div className="admin-stat-label">Orders Handled</div>
                    <div className="admin-stat-value">{stats.totalOrders}</div>
                </div>
                <div className="admin-stat-card" style={{ gridColumn: 'span 2' }}>
                    <div className="admin-stat-label">Platform Revenue</div>
                    <div className="admin-stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
