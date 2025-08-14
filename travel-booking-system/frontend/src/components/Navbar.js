import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="logo">
      <h2 style={{ color: "white", fontSize: "34px" }}>Unique Travel Web</h2>
      </div>
      <div className="nav-links">
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/bus-rental')}>Bus Rental</button>
        <button onClick={() => navigate('/tour-packages')}>Tour Packages</button>
        <button onClick={() => navigate('/accommodation')}>Accommodation</button>
        <button onClick={() => navigate('/login')}>Login</button>
      </div>
    </nav>
  );
};

export default Navbar;
