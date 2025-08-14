import React, { useRef, useEffect } from "react";
import './Home.css'; // Import the Home CSS file
import PambanImage from './Images/Pamban.jpg';
import Chennai from './Images/Chennai_Central_D.jpg';
import Pondy from './Images/Pondy.jpg';
import BG2 from "./Video/Best Travel Destinations in Tamil Nadu _ Must visit places in Tamil Nadu - TAMIL NADU TOURISM .mp4";

const Home = () => {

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
  return (
    <div>

      
      {/* Hero Section */}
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

      {/* Popular Packages Section */}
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

export default Home;
