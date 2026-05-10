import { useState } from "react";
// import { login as apiLogin } from "../services/api"; // Removed in favor of useAuth
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./../styles/auth.css";

const Login = ({ onLogin = () => { } }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      // onLogin is likely not needed if using AuthContext, but keeping for compatibility if utilized elsewhere (it's not).
      // onLogin?.(data.token); 

      // Redirect to home page after login
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>User Login</h2>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Email:</label>
          <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label>Password:</label>
          <input type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <span onClick={() => navigate("/signup")} style={{ cursor: "pointer", color: "#FF5DA2" }}>Sign Up</span></p>
        <p>Are you a seller? <span onClick={() => navigate("/seller/login")} style={{ cursor: "pointer", color: "#FF5DA2" }}>Seller Login</span></p>
      </div>
    </div>
  );
};

export default Login;
