/**
 * Payment/Checkout Page Component
 * Complete MERN Stack Application - Beginner Friendly
 * 
 * Handles order placement with address selection and payment method
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAddresses, createAddress, createOrder } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const Payment = () => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    type: 'home'
  });
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get cart data from navigation state or fetch it
  const cartData = location.state || { subtotal: 0, shipping: 0, tax: 0, total: 0 };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchAddresses();
  }, [user, navigate]);

  /**
   * Fetch user addresses
   */
  const fetchAddresses = async () => {
    try {
      const addressesData = await getAddresses();
      setAddresses(addressesData);
      
      // Set default address if available
      const defaultAddress = addressesData.find(addr => addr.isDefault);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress._id);
      } else if (addressesData.length > 0) {
        setSelectedAddressId(addressesData[0]._id);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    }
  };

  /**
   * Handle address form submission
   */
  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const newAddress = await createAddress(addressForm);
      setAddresses([...addresses, newAddress]);
      setSelectedAddressId(newAddress._id);
      setShowAddressForm(false);
      setAddressForm({
        firstName: '',
        lastName: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        type: 'home'
      });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to save address");
      console.error("Address creation error:", err);
    }
  };

  /**
   * Handle order placement
   */
  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert("Please select or add a shipping address");
      return;
    }

    try {
      setLoading(true);
      const order = await createOrder({
        shippingAddressId: selectedAddressId,
        paymentMethod: paymentMethod
      });
      
      alert("Order placed successfully!");
      navigate("/orders", { state: { orderId: order._id } });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to place order");
      console.error("Order creation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Address & Payment */}
          <div className="space-y-6">
            {/* Shipping Address */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Shipping Address</h2>
              
              {addresses.length > 0 ? (
                <div className="space-y-3 mb-4">
                  {addresses.map((address) => (
                    <label
                      key={address._id}
                      className={`block p-4 border-2 rounded cursor-pointer ${
                        selectedAddressId === address._id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={address._id}
                        checked={selectedAddressId === address._id}
                        onChange={() => setSelectedAddressId(address._id)}
                        className="mr-2"
                      />
                      <div>
                        <div className="font-medium">
                          {address.firstName} {address.lastName}
                        </div>
                        <div className="text-sm text-gray-600">
                          {address.addressLine1}, {address.addressLine2 && `${address.addressLine2}, `}
                          {address.city}, {address.state} {address.postalCode}
                        </div>
                        <div className="text-sm text-gray-600">Phone: {address.phone}</div>
                        {address.isDefault && (
                          <span className="text-xs text-blue-600">Default</span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 mb-4">No addresses saved. Please add one.</p>
              )}

              {!showAddressForm ? (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  + Add New Address
                </button>
              ) : (
                <form onSubmit={handleAddressSubmit} className="space-y-3 mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="First Name"
                      value={addressForm.firstName}
                      onChange={(e) => setAddressForm({...addressForm, firstName: e.target.value})}
                      className="border p-2 rounded"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={addressForm.lastName}
                      onChange={(e) => setAddressForm({...addressForm, lastName: e.target.value})}
                      className="border p-2 rounded"
                      required
                    />
                  </div>
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({...addressForm, phone: e.target.value})}
                    className="border p-2 rounded w-full"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address Line 1"
                    value={addressForm.addressLine1}
                    onChange={(e) => setAddressForm({...addressForm, addressLine1: e.target.value})}
                    className="border p-2 rounded w-full"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address Line 2 (Optional)"
                    value={addressForm.addressLine2}
                    onChange={(e) => setAddressForm({...addressForm, addressLine2: e.target.value})}
                    className="border p-2 rounded w-full"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="City"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({...addressForm, city: e.target.value})}
                      className="border p-2 rounded"
                      required
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({...addressForm, state: e.target.value})}
                      className="border p-2 rounded"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Postal Code"
                    value={addressForm.postalCode}
                    onChange={(e) => setAddressForm({...addressForm, postalCode: e.target.value})}
                    className="border p-2 rounded w-full"
                    required
                  />
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                    >
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
              <div className="space-y-2">
                <label className="flex items-center space-x-2 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Cash on Delivery (COD)</span>
                </label>
                <label className="flex items-center space-x-2 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Credit/Debit Card</span>
                </label>
                <label className="flex items-center space-x-2 p-3 border rounded cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>UPI</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="bg-white p-6 rounded-lg shadow-md h-fit">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartData.subtotal || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{cartData.shipping === 0 ? "Free" : `₹${cartData.shipping || 0}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (GST)</span>
                <span>₹{cartData.tax || 0}</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{cartData.total || 0}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading || !selectedAddressId}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
