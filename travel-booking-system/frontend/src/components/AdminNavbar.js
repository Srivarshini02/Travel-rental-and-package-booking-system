import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css'; // Add CSS for styling

const AdminNavbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="admin-navbar">
      <div className="admin-logo">
      <h2 style={{color:'white',fontSize:'34px'}}>Unique Travel Web</h2>
      </div>
      <div className="admin-links">
        <button onClick={() => navigate('/AdminDashboard')}>Dashboard</button>
        
        {/* Dropdown Menu */}
        <div className="dropdown">
          <button className="dropbtn">Manage Modules ▼</button>
          <div className="dropdown-content">
            <button onClick={() => navigate('/admin-buses')}>Buses</button>
            <button onClick={() => navigate('/admin-packages')}>Packages</button>
            <button onClick={() => navigate('/admin-accommodations')}>Accommodations</button>
            <button onClick={() => navigate('/admin-notifications')}>Booking Details</button>
          </div>
        </div>

        <button className="logout-btn" onClick={() => {
          localStorage.removeItem('isAdmin');
          localStorage.removeItem('username');
          navigate('/login');
        }}>Logout</button>
      </div>
    </nav>
  );
};

export default AdminNavbar;
