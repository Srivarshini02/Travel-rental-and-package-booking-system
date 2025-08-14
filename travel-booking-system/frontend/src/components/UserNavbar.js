import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';
import { FaShoppingCart } from "react-icons/fa";

const UserNavbar = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Fetch username from localStorage
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }

    // Fetch cart count from localStorage
    const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCartCount(storedCart.length);
  }, []);

  // Function to update cart count when items are added/removed
  useEffect(() => {
    const updateCartCount = () => {
      const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
      setCartCount(storedCart.length);
    };

    // Listen for storage changes
    window.addEventListener("storage", updateCartCount);
    
    return () => {
      window.removeEventListener("storage", updateCartCount);
    };
  }, []);

  return (
    <nav className="user-navbar">
      <div className="user-logo">
        <h2 style={{ color: 'white', fontSize: '34px' }}>
          Unique Travel Web
        </h2>
      </div>
      <div className="user-links">
        {username && <span className="username-display">👤 {username}</span>}
        <button onClick={() => navigate('/Userhomelogin')}>Home</button>
        <button onClick={() => navigate('/usertour-packages')}>Tour Packages</button>
        <button onClick={() => navigate('/userbus-rental')}>Bus Rental</button>
        <button onClick={() => navigate('/useraccommodation')}>Accommodation</button>
        <button onClick={() => navigate('/MyBookings')}>My Bookings</button>
      
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('username');
          navigate('/login');
        }}>
          Logout
        </button>

        {/* Cart Button with Count */}
        <button onClick={() => navigate('/usercart')} className="cart-btn">
          <FaShoppingCart size={20} />
          {cartCount > 0 && (
  <span
    className="cart-count"
    style={{ color: "orange", padding: "5px", fontSize: "15px" ,fontWeight:"bold" }}
  >
    {cartCount}
  </span>
)}


        </button>
      </div>
    </nav>
  );
};

export default UserNavbar;
