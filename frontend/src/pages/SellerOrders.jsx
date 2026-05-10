import React, { useState, useEffect } from 'react';
import { getSellerOrders, updateSellerOrderStatus } from '../services/api';
import '../styles/seller-dashboard.css';

const SellerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await getSellerOrders();
            setOrders(data);
        } catch (err) {
            console.error('Failed to fetch orders', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, status) => {
        try {
            await updateSellerOrderStatus(orderId, status);
            fetchOrders();
        } catch (err) {
            alert('Failed to update order status');
        }
    };

    if (loading) return <div className="seller-main">Loading orders...</div>;

    return (
        <div className="seller-orders-page">
            <header className="seller-header">
                <div>
                    <h1>Customer Orders</h1>
                    <p className="stat-label">Manage orders and shipping status</p>
                </div>
            </header>

            <div className="seller-table-container">
                <table className="seller-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Total Amount</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>
                                    No orders found yet.
                                </td>
                            </tr>
                        ) : (
                            orders.map(order => (
                                <tr key={order._id}>
                                    <td>#{order.orderNumber}</td>
                                    <td>
                                        <div style={{ fontSize: '0.875rem' }}>
                                            <div style={{ fontWeight: '500' }}>{order.user?.name}</div>
                                            <div style={{ color: 'var(--seller-text-muted)' }}>{order.user?.email}</div>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                            {order.items.map((item, idx) => (
                                                <span key={idx} style={{ fontSize: '0.75rem' }}>
                                                    {item.quantity}x {item.name} ({item.size})
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td>₹{order.items.reduce((sum, item) => sum + item.total, 0).toLocaleString()}</td>
                                    <td>
                                        <span className={`badge ${order.status === 'delivered' ? 'badge-success' :
                                                order.status === 'cancelled' ? 'badge-danger' :
                                                    'badge-pending'
                                            }`}>
                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </span>
                                    </td>
                                    <td>
                                        <select
                                            className="seller-btn btn-outline"
                                            style={{ backgroundColor: 'var(--seller-bg)', padding: '0.25rem 0.5rem' }}
                                            value={order.status}
                                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Packed</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                        </select>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SellerOrders;
