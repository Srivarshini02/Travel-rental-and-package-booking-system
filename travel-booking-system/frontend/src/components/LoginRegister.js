import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginRegister.css";

const LoginRegister = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Toggle between Login & Register
  const toggleForm = () => {
    setIsLogin(!isLogin);
    setFormData({ full_name: "", email: "", password: "", confirmPassword: "" });
    setError("");
    setMessage("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Password validation regex
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/;
    
    if (name === "password") {
      if (!passwordPattern.test(value)) {
        setPasswordError(
          "Password must be at least 6 characters long and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character."
        );
      } else {
        setPasswordError("");
      }
    }

    if (name === "confirmPassword") {
      if (formData.password && value !== formData.password) {
        setConfirmPasswordError("Passwords do not match.");
      } else {
        setConfirmPasswordError("");
      }
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isLogin && passwordError) {
      setError("Please enter a valid password.");
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Admin login check
    if (isLogin && formData.email === "Admin@gmail.com" && formData.password === "Admin@1234") {
      localStorage.setItem("username", "Admin");
      localStorage.setItem("role", "admin");
      navigate("/AdminDashboard");
      return;
    }

    // API endpoint selection
    const url = isLogin ? "http://127.0.0.1:5000/login" : "http://127.0.0.1:5000/register";
    const payload = isLogin
      ? { email: formData.email, password: formData.password }
      : { full_name: formData.full_name, email: formData.email, password: formData.password };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage(data.message);
        if (isLogin) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("username", data.user.full_name);
          localStorage.setItem("role", "user");
          navigate("/Userhomelogin");
        } else {
          toggleForm();
        }
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch (err) {
      setError("Failed to connect to the server");
    }
  };

  return (
    <div className="auth-container">
      <div className={`form-container ${isLogin ? "login-mode" : "register-mode"}`}>
        <h2 className="title">{isLogin ? "Login" : "Register"}</h2>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" name="full_name" placeholder="Full Name" value={formData.full_name} onChange={handleChange} required />
            </div>
          )}
          <div className="input-group">
            <label>Email</label>
            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
            {passwordError && <p className="error-text">{passwordError}</p>}
          </div>
          {!isLogin && (
            <div className="input-group">
              <label>Confirm Password</label>
              <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required />
              {confirmPasswordError && <p className="error-text">{confirmPasswordError}</p>}
            </div>
          )}
          {error && <p className="error">{error}</p>}
          {message && <p className="message">{message}</p>}
          <button type="submit" className="submit-btn">{isLogin ? "Login" : "Register"}</button>
          <p className="toggle-link" onClick={toggleForm}>
            {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginRegister;
