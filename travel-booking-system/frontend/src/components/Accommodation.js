import React, { useState } from "react";
import "./Accommodation.css";
import Restort from './Images/Hotel/Restort.jpg';
import Hostel from './Images/Hotel/Hostel.jpg';
import Seaside from './Images/Hotel/Seaside.jpg';
import Moutain from './Images/Hotel/Moutain.jpg';
import City from './Images/Hotel/City centre.jpg';
import { useNavigate } from "react-router-dom";
const accommodations = [
  {
    id: 1,
    image: Restort, 
    name: "Luxury Resort",
    location: "Chennai",
    amenities: ["AC", "Breakfast", "Wi-Fi"],
    price: 2500,
  },
  {
    id: 2,
    image: Hostel, 
    name: "Budget Hostel",
    location: "Madurai",
    amenities: ["Wi-Fi", "Breakfast"],
    price: 800,
  },
  {
    id: 3,
    image: Seaside,
    name: "Seaside Hotel",
    location: "Kanyakumari",
    amenities: ["AC", "Wi-Fi"],
    price: 3500,
  },
  {
    id: 4,
    image:Moutain,
    name: "Mountain Retreat",
    location: "Ooty",
    amenities: ["AC", "Breakfast", "Wi-Fi"],
    price: 2200,
  },
  {
    id: 5,
    image:City,
    name: "City Center Hotel",
    location: "Coimbatore",
    amenities: ["AC", "Breakfast"],
    price: 1800,
  },
];

const Accommodation = () => {
  const [selectedPrice, setSelectedPrice] = useState(5000);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedProximity, setSelectedProximity] = useState("");
   const navigate = useNavigate();

  const handleAmenityChange = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const filteredAccommodations = accommodations.filter((accommodation) => {
    const priceMatch = accommodation.price <= selectedPrice;
    const amenitiesMatch = selectedAmenities.every((amenity) =>
      accommodation.amenities.includes(amenity)
    );
    const proximityMatch =
      selectedProximity === "" || accommodation.location === selectedProximity;

    return priceMatch && amenitiesMatch && proximityMatch;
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
    <div className="accommodation-container">
      <div className="filters">
        <h2>Filters</h2>
        <div className="filter-group">
          <label>Price Range: ₹{selectedPrice}</label>
          <input
            type="range"
            min="500"
            max="10000"
            step="500"
            value={selectedPrice}
            onChange={(e) => setSelectedPrice(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Amenities</label>
          <div>
            <input
              type="checkbox"
              id="ac"
              checked={selectedAmenities.includes("AC")}
              onChange={() => handleAmenityChange("AC")}
            />
            <label htmlFor="ac">AC</label>
          </div>
          <div>
            <input
              type="checkbox"
              id="breakfast"
              checked={selectedAmenities.includes("Breakfast")}
              onChange={() => handleAmenityChange("Breakfast")}
            />
            <label htmlFor="breakfast">Breakfast</label>
          </div>
          <div>
            <input
              type="checkbox"
              id="wifi"
              checked={selectedAmenities.includes("Wi-Fi")}
              onChange={() => handleAmenityChange("Wi-Fi")}
            />
            <label htmlFor="wifi">Wi-Fi</label>
          </div>
        </div>
        <div className="filter-group">
          <label>Proximity to Tourist Spots</label>
          <select
            value={selectedProximity}
            onChange={(e) => setSelectedProximity(e.target.value)}
          >
            <option value="">All</option>
            <option value="Chennai">Chennai</option>
            <option value="Madurai">Madurai</option>
            <option value="Ooty">Ooty</option>
            <option value="Kanyakumari">Kanyakumari</option>
            <option value="Coimbatore">Coimbatore</option>
          </select>
        </div>
      </div>

      <div className="accommodation-list">
        <h2>Available Accommodations</h2>
        <div className="accommodation-grid">
          {filteredAccommodations.map((accommodation) => (
            <div key={accommodation.id} className="accommodation-card">
              <img
                src={accommodation.image}
                alt={accommodation.name}
                className="accommodation-image"
              />
              <h3>{accommodation.name}</h3>
              <p>{accommodation.location}</p>
              <p>Amenities: {accommodation.amenities.join(", ")}</p>
              <p>Price: ₹{accommodation.price} per night</p>
              <button className="select-btn" onClick={() => addToCart()}>Select Accommodation</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Accommodation;
