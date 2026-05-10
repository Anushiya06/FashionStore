import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./../styles/Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav>
      <div className="nav-left">
        <Link to="/">Home</Link>
        <Link to="/men">Men</Link>
        <Link to="/women">Women</Link>
        <Link to="/kids">Kids</Link>
        <Link to="/cart">Cart</Link>
        {user && <Link to="/wishlist">Wishlist</Link>}
      </div>

      <div className="nav-right">
        <Link to="/seller" className="become-seller-btn">
          Become a Seller
        </Link>
        {user ? (
          <>
            <Link to="/profile">Profile</Link>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-action-btn login-btn">
              <i className="fas fa-sign-in-alt"></i> Login
            </Link>
            <Link to="/signup" className="nav-action-btn signup-btn">
              <i className="fas fa-user-plus"></i> Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
