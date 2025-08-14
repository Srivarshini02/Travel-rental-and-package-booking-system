import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../TourPackages.css";

const UserTourPackages = () => {
  const [packages, setPackages] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState("");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [duration, setDuration] = useState(10);
  const [cart, setCart] = useState([]);
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [passengerCount, setPassengerCount] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/api/packages")
      .then((res) => res.json())
      .then((data) => setPackages(data))
      .catch((err) => console.error("Error fetching packages:", err));
  }, []);

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(storedCart);
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (username) {
      localStorage.setItem("username", username);
    }
  }, [username]);

  const openPopup = (pkg) => {
    setSelectedPackage(pkg);
    setPassengerCount(1); // Reset count to 1 when opening modal
  };

  const closePopup = () => {
    setSelectedPackage(null);
  };

  const increaseCount = () => {
    setPassengerCount(passengerCount + 1);
  };

  const decreaseCount = () => {
    if (passengerCount > 1) {
      setPassengerCount(passengerCount - 1);
    }
  };

  const confirmAddToCart = () => {
    if (!selectedPackage) return;

    const cartItem = {
      ...selectedPackage,
      passengerCount,
    };

    let updatedCart = JSON.parse(localStorage.getItem("cart")) || [];
    updatedCart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCart(updatedCart);
    alert(`Added ${passengerCount} passengers for ${selectedPackage.name} to cart!`);
    closePopup();
  };

  const goToCart = () => {
    navigate("/usercart");
  };

  const handleBookNow = async (pkg) => {
    let user = username;

    if (!user) {
      user = prompt("Please enter your username:");
      if (!user) {
        alert("Username is required to book a package!");
        return;
      }
      setUsername(user);
      localStorage.setItem("username", user);
    }

    const bookingData = {
      user,
      packageId: pkg._id,
      packageName: pkg.name,
      price: pkg.price,
      duration: pkg.duration,
      image: pkg.image,
      highlights: pkg.description,
    };

    try {
      const response = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        throw new Error("Failed to book the package");
      }

      alert("Booking confirmed!");
      navigate("/my-bookings");
    } catch (err) {
      console.error("Error booking package:", err);
      alert("Booking failed. Please try again.");
    }
  };

  const filteredPackages = packages.filter(
    (pkg) =>
      (selectedDestination === "" || pkg.destinations.includes(selectedDestination)) &&
      pkg.price <= maxPrice &&
      parseInt(pkg.duration) <= duration
  );

  return (
    <div className="tour-packages">
      <div className="filters">
        <h2>Filters</h2>
        <div className="filter-group">
          <label>Duration: {duration} days</label>
          <input type="range" min="1" max="10" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </div>
        <div className="filter-group">
          <label>Price Range: ₹{maxPrice}</label>
          <input type="range" min="1000" max="10000" step="500" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
        <div className="filter-group">
          <label>Destination</label>
          <select value={selectedDestination} onChange={(e) => setSelectedDestination(e.target.value)}>
            <option value="">All</option>
            {[...new Set(packages.flatMap((pkg) => pkg.destinations))].map((destination) => (
              <option key={destination} value={destination}>
                {destination}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="packages">
        <h2 style={{ color: "white", padding: "20px", marginTop: "10px" }}>Available Packages</h2>
        <div className="package-grid">
          {filteredPackages.map((pkg) => (
            <div key={pkg._id} className="package-card">
               <img
        src={`http://localhost:5000${pkg.image}`}  // Correct URL format
        alt={pkg.name}
        className="w-full h-auto" // Optional: add styles to control image size
      />
              <h3>{pkg.name}</h3>
              <p>Duration: {pkg.duration} days</p>
              <p>Price: ₹{pkg.price}</p>
              <p>Highlights: {pkg.description}</p>
              <button className="add-to-cart-btn" onClick={() => openPopup(pkg)}>Book Now</button>
              
            </div>
          ))}
        </div>
      </div>

      {/* Popup for adding to cart */}
      {selectedPackage && (
        <div className="popup-overlay">
          <div className="popup">
            <h2>{selectedPackage.name}</h2>
            <p>Duration: {selectedPackage.duration} days</p>
            <p>Price: ₹{selectedPackage.price}</p>
            <p>Highlights: {selectedPackage.description}</p>
            <div className="counter">
              <button onClick={decreaseCount}>-</button>
              <span>{passengerCount}</span>
              <button onClick={increaseCount}>+</button>
            </div>
            <button className="confirm-btn" onClick={confirmAddToCart}>Confirm Add to Cart</button>
            <button className="close-btn" onClick={closePopup}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTourPackages;
