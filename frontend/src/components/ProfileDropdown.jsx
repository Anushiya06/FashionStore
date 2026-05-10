import React from "react";
import { useNavigate } from "react-router-dom";
import "./../styles/profileDropdown.css";

const ProfileDropdown = () => {
  const navigate = useNavigate();

  return (
    <div className="profile-dropdown-menu">
      <p className="welcome-message">Welcome<br />To access account and manage orders</p>
      <button className="login-signup-btn" onClick={() => navigate("/login")}>
        LOGIN / SIGNUP
      </button>
    </div>
  );
};

export default ProfileDropdown;
