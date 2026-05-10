import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./../styles/auth.css";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Add default payment method and role
      const userData = {
        ...formData,
        role: "user",
        paymentMethod: formData.paymentMethod || "Credit Card"
      };

      await signup(userData);

      navigate("/");
    } catch (err) {
      console.error("Signup error details:", err);
      setError(err.response?.data?.error || err.message || "Signup failed. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Sign Up</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSignup}>
          <label>Name:</label>
          <input type="text" name="name" placeholder="Enter your name" value={formData.name} onChange={handleChange} required />

          <label>Email:</label>
          <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} required />

          <label>Password:</label>
          <input type="password" name="password" placeholder="Enter your password" value={formData.password} onChange={handleChange} required />

          <label>Address:</label>
          <input type="text" name="address" placeholder="Enter your address" value={formData.address} onChange={handleChange} required />

          <label>Phone:</label>
          <input type="text" name="phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleChange} required />

          <button type="submit">Sign Up</button>
        </form>
        <p>Already have an account? <span onClick={() => navigate("/login")}>Login</span></p>
      </div>
    </div>
  );
};

export default Signup;
