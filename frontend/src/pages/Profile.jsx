import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile, getOrders, getAddresses, createAddress, deleteAddress } from "./../services/api";
import "./../styles/Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({});

  // Add Address State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    addressLine1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India"
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch user profile
      const userData = await getProfile();
      setUser(userData);
      setProfileForm(userData);

      // Fetch orders and addresses if available (mocking these calls if they don't exist in backend yet or handling errors gracefully)
      try {
        const orderData = await getOrders();
        setOrders(orderData || []);
      } catch (e) {
        console.warn("Could not fetch orders", e);
      }

      try {
        const addressData = await getAddresses();
        setAddresses(addressData || []);
      } catch (e) {
        console.warn("Could not fetch addresses", e);
      }

    } catch (err) {
      console.error("Error loading profile:", err);
      setError("Failed to load profile. Please try logging in again.");
      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const updatedUser = await updateProfile(profileForm);
      setUser(updatedUser);
      setIsEditingProfile(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert("Failed to update profile.");
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const createdAddress = await createAddress(newAddress);
      setAddresses([...addresses, createdAddress]);
      setIsAddingAddress(false);
      setNewAddress({
        firstName: "",
        lastName: "",
        phone: "",
        addressLine1: "",
        city: "",
        state: "",
        postalCode: "",
        country: "India"
      });
    } catch (err) {
      console.error("Create address failed:", err);
      alert("Failed to add address. Please check all fields.");
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      await deleteAddress(id);
      setAddresses(addresses.filter(addr => addr._id !== id));
    } catch (err) {
      alert("Failed to delete address.");
    }
  };

  if (loading) return <div className="profile-loading">Loading Dashboard...</div>;
  if (error) return <div className="profile-error">{error}</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>
        <div className="profile-welcome">
          <h1>Hello, {user?.name}</h1>
          <p>{user?.email}</p>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === "orders" ? "active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          My Orders
        </button>
        <button
          className={`tab-btn ${activeTab === "addresses" ? "active" : ""}`}
          onClick={() => setActiveTab("addresses")}
        >
          Addresses
        </button>
      </div>

      <div className="profile-content">
        {activeTab === "overview" && (
          <div className="tab-pane overview-pane">
            <div className="info-card">
              <div className="card-header">
                <h3>Personal Information</h3>
                <button
                  className="edit-btn"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                >
                  {isEditingProfile ? "Cancel" : "Edit"}
                </button>
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileUpdate} className="edit-form">
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={profileForm.name || ""}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="text"
                      value={profileForm.phone || ""}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email (Read-only)</label>
                    <input
                      type="text"
                      value={profileForm.email || ""}
                      disabled
                      className="disabled-input"
                    />
                  </div>
                  <button type="submit" className="save-btn">Save Changes</button>
                </form>
              ) : (
                <div className="info-display">
                  <p><strong>Name:</strong> {user?.name}</p>
                  <p><strong>Email:</strong> {user?.email}</p>
                  <p><strong>Phone:</strong> {user?.phone || "Not set"}</p>
                  <p><strong>Member Since:</strong> {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="tab-pane orders-pane">
            <h3>Order History</h3>
            {orders.length === 0 ? (
              <p className="empty-state">No orders found.</p>
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order._id} className="order-card">
                    <div className="order-header">
                      <span>Order #{order._id.slice(-6).toUpperCase()}</span>
                      <span className={`status ${order.status?.toLowerCase()}`}>{order.status}</span>
                    </div>
                    <div className="order-body">
                      <p>Total: ₹{order.total}</p>
                      <p>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                      <p>Items: {order.items?.length || 0}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "addresses" && (
          <div className="tab-pane addresses-pane">
            <div className="card-header">
              <h3>Saved Addresses</h3>
              <button
                className="add-btn"
                onClick={() => setIsAddingAddress(!isAddingAddress)}
              >
                {isAddingAddress ? "Cancel" : "Add New"}
              </button>
            </div>

            {isAddingAddress && (
              <form onSubmit={handleAddAddress} className="add-address-form">
                <div className="row">
                  <input placeholder="First Name" value={newAddress.firstName} onChange={e => setNewAddress({ ...newAddress, firstName: e.target.value })} required />
                  <input placeholder="Last Name" value={newAddress.lastName} onChange={e => setNewAddress({ ...newAddress, lastName: e.target.value })} required />
                </div>
                <input placeholder="Phone Number" value={newAddress.phone} onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })} required />
                <input placeholder="Street Address / Flat No" value={newAddress.addressLine1} onChange={e => setNewAddress({ ...newAddress, addressLine1: e.target.value })} required />
                <div className="row">
                  <input placeholder="City" value={newAddress.city} onChange={e => setNewAddress({ ...newAddress, city: e.target.value })} required />
                  <input placeholder="State" value={newAddress.state} onChange={e => setNewAddress({ ...newAddress, state: e.target.value })} required />
                </div>
                <div className="row">
                  <input placeholder="Postal Code" value={newAddress.postalCode} onChange={e => setNewAddress({ ...newAddress, postalCode: e.target.value })} required />
                  <input placeholder="Country" value={newAddress.country} onChange={e => setNewAddress({ ...newAddress, country: e.target.value })} required />
                </div>
                <button type="submit" className="save-btn">Save Address</button>
              </form>
            )}

            <div className="address-list">
              {addresses.length === 0 ? (
                <p className="empty-state">No addresses saved.</p>
              ) : (
                addresses.map(addr => (
                  <div key={addr._id} className="address-card">
                    <p><strong>{addr.firstName} {addr.lastName}</strong></p>
                    <p>{addr.addressLine1}</p>
                    <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                    <p>{addr.country}</p>
                    <p>Phone: {addr.phone}</p>
                    <button className="delete-btn" onClick={() => handleDeleteAddress(addr._id)}>Remove</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
