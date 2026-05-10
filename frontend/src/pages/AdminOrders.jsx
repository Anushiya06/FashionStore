import React, { useState, useEffect } from 'react';
import { getAllOrdersAdmin, updateOrderStatusAdmin } from '../services/api';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await getAllOrdersAdmin();
            setOrders(data);
        } catch (err) {
            console.error('Failed to fetch orders', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await updateOrderStatusAdmin(id, status);
            fetchOrders();
        } catch (err) {
            alert('Failed to update order status');
        }
    };

    if (loading) return <div>Loading orders...</div>;

    return (
        <div className="admin-orders-page">
            <header className="admin-header">
                <h1>Global Order Management</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order._id}>
                                <td>#{order.orderNumber || order._id.slice(-6).toUpperCase()}</td>
                                <td>
                                    <div>{order.user?.name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--admin-secondary)' }}>{order.user?.email}</div>
                                </td>
                                <td>₹{order.total.toLocaleString()}</td>
                                <td>
                                    <span className={`admin-badge ${order.status === 'delivered' ? 'badge-active' : 'badge-pending'}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td>
                                    <select
                                        value={order.status}
                                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                        style={{ background: 'var(--admin-bg)', color: 'white', padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--admin-border)' }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminOrders;
