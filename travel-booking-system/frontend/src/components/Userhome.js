import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import axios from "axios"; // ✅ Import axios
import './Home.css';
import PambanImage from './Images/Pamban.jpg';
import Chennai from './Images/Chennai_Central_D.jpg';
import Pondy from './Images/Pondy.jpg';
import BG2 from "./Video/Best Travel Destinations in Tamil Nadu _ Must visit places in Tamil Nadu - TAMIL NADU TOURISM .mp4";

const UserHome = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem('username') || 'User';

  // State to store selection
  const [travelType, setTravelType] = useState("bus");
  const [travelDate, setTravelDate] = useState("");
  const [bookedDates, setBookedDates] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [bookings, setBookings] = useState([]); // ✅ Fix: Declare state

  

  const videoRef = useRef(null);

  useEffect(() => {
    const playVideo = () => {
      if (videoRef.current) {
        videoRef.current.play().catch(error => console.log("Autoplay failed:", error));
      }
    };
    document.addEventListener("click", playVideo, { once: true });

    return () => {
      document.removeEventListener("click", playVideo);
    };
  }, []);



  useEffect(() => {
    axios.get("http://localhost:5000/api/booked-dates")
      .then(res => setBookedDates(res.data.bookedDates))
      .catch(err => console.error("Failed to load booked dates", err));
  }, []);

  // ✅ Check if user has bookings on the selected date
  const handleSearch = async () => {
    if (!travelDate) {
      alert("Please select a travel date.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/user-bookings?type=${travelType}&date=${travelDate}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setUserBookings(res.data.bookings);
      } else {
        setUserBookings([]);
        alert(res.data.message);
      }
    } catch (err) {
      console.error("Failed to fetch user bookings", err);
    }
  };


  const fetchBookings = async () => {
    if (!travelDate) {
        alert("Please select a travel date.");
        return;
    }

    try {
        const token = localStorage.getItem("token");
        if (!token) {
            alert("You must be logged in to view your bookings.");
            return;
        }

        const response = await axios.get(`http://localhost:5000/api/user-bookings?type=${travelType}&date=${travelDate}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success) {
            setBookings(response.data.bookings);
        } else {
            setBookings([]);
            alert(response.data.message);
        }
    } catch (error) {
        console.error("Error fetching bookings:", error);
        alert("Failed to fetch bookings. Please try again later.");
    }
};

  return (
    <div>
      <div className="main">
        <div className="overlay"></div>
        <video ref={videoRef} src={BG2} autoPlay loop muted />
        <div className="content">
          <h1 className="hero-title">Discover Tamil Nadu with Ease!</h1>
          <p className="hero-subtitle">Your dream vacation is just a search away.</p>
          <div className="search-bar">
            <button>Explore Now</button>
          </div>
        </div>
      </div>

      {/* Key Features Section */}
      <section className="key-features">
        <div className="feature">
          <i className="fas fa-bus"></i>
          <h3>Real-Time Bus Availability</h3>
          <p>Check bus availability instantly for your trip.</p>
        </div>
        <div className="feature">
          <i className="fas fa-clipboard-list"></i>
          <h3>Customizable Tour Packages</h3>
          <p>Tailor your tour experience to your preferences.</p>
        </div>
        <div className="feature">
          <i className="fas fa-dollar-sign"></i>
          <h3>Dynamic Pricing</h3>
          <p>Get the best rates based on availability and demand.</p>
        </div>
      </section>

      <section className="popular-packages">
        <h2>Popular Packages</h2>
        <div className="packages-grid">
          <div className="package-card">
            <img src={PambanImage} alt="Destination 1" className="package-img" />
            <h3>Classic Tamil Nadu Tour</h3>
            <p><strong>Price:</strong> ₹15,000 | <strong>Duration:</strong> 5 Days</p>
            <p>Experience the cultural richness of Tamil Nadu.</p>
            <button className="view-details-btn">View Details</button>
          </div>
          <div className="package-card">
            <img src={Chennai} alt="Destination 2" className="package-img" />
            <h3>Chennai City Escape</h3>
            <p><strong>Price:</strong> ₹10,000 | <strong>Duration:</strong> 3 Days</p>
            <p>Explore the heart of Tamil Nadu with this quick getaway.</p>
            <button className="view-details-btn">View Details</button>
          </div>
          <div className="package-card">
            <img src={Pondy} alt="Destination 3" className="package-img" />
            <h3>Beach Retreat in Pondicherry</h3>
            <p><strong>Price:</strong> ₹12,000 | <strong>Duration:</strong> 4 Days</p>
            <p>Relax and rejuvenate in the serene beaches of Pondicherry.</p>
            <button className="view-details-btn">View Details</button>
          </div>
        </div>
      </section>
      

      {/* Footer Section */}
      <footer>
        <div className="footer-content">
          <div className="contact-info">
            <p><strong>Contact Us:</strong> +91-123-456-7890</p>
            <p><strong>Email:</strong> support@travelbooking.com</p>
          </div>
          <div className="social-links">
            <a href="#">Facebook</a> | <a href="#">Instagram</a> | <a href="#">Twitter</a>
          </div>
          <div className="footer-links">
            <a href="#">Privacy Policy</a> | <a href="#">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserHome;
