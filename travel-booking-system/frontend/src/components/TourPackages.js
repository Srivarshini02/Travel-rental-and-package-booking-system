import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "./TourPackages.css";

import chennaiImage from './Images/Places/Chennai.jpg';
import maduraiImage from './Images/Places/Madurai.jpg';
import ootyImage from './Images/Places/ooty.jpg'; 
import kanyakumariImage from './Images/Places/kanyakumari.jpg'; 
import rameswaramImage from './Images/Places/rameswaram.jpg';
import coimbatoreImage from './Images/Places/coimbatore.jpg';

const TourPackages = () => {
  const navigate = useNavigate(); // Define navigate function

  const [selectedDestination, setSelectedDestination] = useState("");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [duration, setDuration] = useState(5);

  const packages = [
    {
      id: 1,
      image: chennaiImage,
      name: "Chennai Cultural Tour",
      duration: "3 days",
      price: 3000,
      highlights: "Marina Beach, Fort St. George",
      destination: "Chennai",
      extraPlaces: ["Kapaleeshwarar Temple", "Elliot's Beach"],
      food: ["South Indian Thali", "Biryani"],
      hotels: ["Taj Coromandel", "The Leela Palace"],
    },
    {
      id: 2,
      image: maduraiImage,
      name: "Madurai Heritage Tour",
      duration: "2 days",
      price: 2000,
      highlights: "Meenakshi Temple, Gandhi Museum",
      destination: "Madurai",
      extraPlaces: ["Thirumalai Nayakkar Palace", "Alagar Koyil"],
      food: ["Madurai Jigarthanda", "Banana Chips"],
      hotels: ["Heritage Madurai", "Sree Devi Hotel"],
    },
    {
      id: 3,
      image: ootyImage,
      name: "Ooty Hill Station Tour",
      duration: "4 days",
      price: 5000,
      highlights: "Ooty Lake, Botanical Garden",
      destination: "Ooty",
      extraPlaces: ["Doddabetta Peak", "Rose Garden"],
      food: ["Ooty Chocolates", "Varkey"],
      hotels: ["Savoy Ooty", "Gem Park Ooty"],
    },
    {
      id: 4,
      image: kanyakumariImage,
      name: "Kanyakumari Sunrise Tour",
      duration: "2 days",
      price: 4000,
      highlights: "Vivekananda Rock, Sunrise Point",
      destination: "Kanyakumari",
      extraPlaces: ["Thiruvalluvar Statue", "Kanyakumari Beach"],
      food: ["Kanyakumari Fish Curry", "Appam with Stew"],
      hotels: ["Sparsa Resort", "Seashore Hotel"],
    },
    {
      id: 5,
      image: rameswaramImage,
      name: "Rameswaram Temple Tour",
      duration: "3 days",
      price: 3500,
      highlights: "Ramanathaswamy Temple, Dhanushkodi Beach",
      destination: "Rameswaram",
      extraPlaces: ["Adam's Bridge", "Kothandaramaswamy Temple"],
      food: ["Rameswaram Crab Curry", "Fish Fry"],
      hotels: ["Hotel Daiwik", "Swarna Residency"],
    },
    {
      id: 6,
      image: coimbatoreImage,
      name: "Coimbatore City Tour",
      duration: "3 days",
      price: 3500,
      highlights: "Perur Pateeswarar Temple, Siruvani Waterfalls",
      destination: "Coimbatore",
      extraPlaces: ["Isha Foundation", "Marudamalai Temple"],
      food: ["Coimbatore Biriyani", "Sambar"],
      hotels: ["Le Meridien Coimbatore", "The Residency"],
    },
  ];

  const filteredPackages = packages.filter((pkg) => {
    return (
      (selectedDestination === "" || pkg.destination === selectedDestination) &&
      pkg.price <= maxPrice &&
      parseInt(pkg.duration) <= duration
    );
  });

  const addToCart = () => {
    const username = localStorage.getItem("username"); 

    if (!username) {
      alert("Please login to book a bus.");
      navigate("/login"); // Redirect to login page
      return;
    }
  };

  return (
    <div className="tour-packages">
      <div className="filters">
        <h2>Filters</h2>
        <div className="filter-group">
          <label>Duration: {duration} days</label>
          <input
            type="range"
            min="1"
            max="5"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Price Range: ₹{maxPrice}</label>
          <input
            type="range"
            min="1000"
            max="10000"
            step="500"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Destination</label>
          <select
            value={selectedDestination}
            onChange={(e) => setSelectedDestination(e.target.value)}
          >
            <option value="">All</option>
            <option value="Chennai">Chennai</option>
            <option value="Madurai">Madurai</option>
            <option value="Coimbatore">Coimbatore</option>
            <option value="Ooty">Ooty</option>
            <option value="Kanyakumari">Kanyakumari</option>
            <option value="Rameswaram">Rameswaram</option>
          </select>
        </div>
      </div>

      <div className="packages">
        <h2>Available Packages</h2>
        <br></br>
        <div className="package-grid">
          {filteredPackages.map((pkg) => (
            <div key={pkg.id} className="package-card">
              <img src={pkg.image} alt={pkg.name} />
              <h3>{pkg.name}</h3>
              <p>Duration: {pkg.duration}</p>
              <p>Price: ₹{pkg.price}</p>
              <p>Highlights: {pkg.highlights}</p>
              <button
                className="book-now-btn"
                onClick={addToCart}>
                Book Now
              </button>
              <br></br>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TourPackages;
