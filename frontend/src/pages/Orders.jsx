/**
 * Orders Page Component
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * Displays user's order history with order details and status
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setError("Please login to view orders");
      setLoading(false);
      return;
    }

    fetchOrders();
  }, [user]);

  /**
   * Fetch orders from API
   */
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const ordersData = await getOrders();
      setOrders(ordersData);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch orders");
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      processing: "bg-purple-100 text-purple-800",
      shipped: "bg-indigo-100 text-indigo-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
      returned: "bg-gray-100 text-gray-800"
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading orders...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4 text-lg">You haven't placed any orders yet</p>
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300">
              {/* Order Header */}
              <div className="flex justify-between items-start mb-4 pb-4 border-b">
                <div>
                  <h3 className="font-semibold text-lg">Order #{order.orderNumber}</h3>
                  <p className="text-gray-600 text-sm">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-xl mb-1">₹{order.total}</div>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-3 mb-4">
                {order.items.map((item) => (
                  <div key={item._id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded">
                    <img
                      src={item.image || item.product?.images?.[0] || "/placeholder.jpg"}
                      alt={item.name || item.product?.name}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name || item.product?.name}</h4>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity} | Size: {item.size}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">₹{item.total}</div>
                      <div className="text-sm text-gray-500">₹{item.price} each</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div className="flex justify-between items-center pt-4 border-t">
                <div className="text-sm text-gray-600">
                  <p>Payment: {order.paymentMethod.toUpperCase()}</p>
                  <p className={`mt-1 ${order.paymentStatus === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                  </p>
                </div>
                <div className="flex space-x-3">
                  {order.trackingNumber && (
                    <span className="text-sm text-blue-600">
                      Tracking: {order.trackingNumber}
                    </span>
                  )}
                  {order.status === 'delivered' && (
                    <Link
                      to={`/review/${order._id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      Write a Review
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
