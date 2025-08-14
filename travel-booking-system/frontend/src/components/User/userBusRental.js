import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../BusRental.css"; // Import custom CSS for styling

const BusList = () => {
  const [buses, setBuses] = useState([]);
  const [filteredBuses, setFilteredBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [passengerCounts, setPassengerCounts] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [seatCapacity, setSeatCapacity] = useState(null);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 5000]);

  useEffect(() => {
    axios.get("http://localhost:5000/api/buses")
      .then((response) => {
        console.log("API Response:", response.data);
        const updatedBuses = response.data.map(bus => ({
          ...bus,
          amenities: Array.isArray(bus.amenities) ? bus.amenities : [], 
        }));
        setBuses(updatedBuses);
        setFilteredBuses(updatedBuses);
        
        const initialCounts = updatedBuses.reduce((acc, bus) => {
          acc[bus._id] = 1;
          return acc;
        }, {});
        setPassengerCounts(initialCounts);
      })
      .catch((error) => console.error("Error fetching buses:", error));
  }, []);

  const handleBooking = (bus) => {
    setSelectedBus(bus);
    const passengerCount = passengerCounts[bus._id] || 1;
    setTotalPrice(bus.price * passengerCount);
  };

  const confirmBooking = async () => {
    if (!selectedBus || !selectedDate) {
      alert("Please select a date!");
      return;
    }

    const username = localStorage.getItem("username") || "Guest"; 

    try {
      const response = await axios.post(
        `http://localhost:5000/api/buses/book/${selectedBus._id}`,
        {
          passengerCount: passengerCounts[selectedBus._id],
          totalPrice: totalPrice,
          date: selectedDate,
          username: username,
        }
      );

      alert(response.data.message);
      setSelectedBus(null);
      setSelectedDate(null);
    } catch (error) {
      console.error("Error booking bus:", error);
      alert("Booking failed!");
    }
  };

  const handlePassengerChange = (busId, value) => {
    let count = Math.max(1, parseInt(value, 10) || 1);
    const bus = buses.find((b) => b._id === busId);
    if (bus && count > bus.capacity) {
      count = bus.capacity;
    }

    setPassengerCounts((prevCounts) => ({
      ...prevCounts,
      [busId]: count,
    }));

    if (selectedBus && selectedBus._id === busId) {
      setTotalPrice(selectedBus.price * count);
    }
  };

  useEffect(() => {
    let filtered = buses.filter((bus) => {
      return (
        (!seatCapacity || bus.capacity === seatCapacity) &&
        (selectedAmenities.length === 0 || selectedAmenities.every(amenity => bus.amenities.includes(amenity))) &&
        (bus.price >= priceRange[0] && bus.price <= priceRange[1])
      );
    });
    setFilteredBuses(filtered);
  }, [seatCapacity, selectedAmenities, priceRange, buses]);

  const handleAmenityChange = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };


  const addToCart = (bus) => {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    
    const passengerCount = passengerCounts[bus._id] || 1; 
    const totalPrice = bus.price * passengerCount; 

    const cartItem = {
        _id: bus._id,
        image: bus.image,  // Ensure image is stored
        name: bus.name,
        pricePerPerson: bus.price,
        passengerCount: passengerCount,
        totalPrice: totalPrice,
    };

    cart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Added to cart!");
};




  return (
    <div className="tour-packages">
      <div className="filters">
        <h2>Filters</h2>
        <label>Seat Capacity:</label>
        <select onChange={(e) => setSeatCapacity(Number(e.target.value))} value={seatCapacity || ""}>
          <option value="">All</option>
          <option value="40">40</option>
          <option value="50">50</option>
          <option value="60">60</option>
        </select>
        
        <label>Amenities:</label>
        {['AC', 'Wi-Fi', 'Sleeper', 'Seater', 'Semi Sleeper', 'Non AC'].map((amenity) => (
          <label key={amenity}>
            <input
              type="checkbox"
              checked={selectedAmenities.includes(amenity)}
              onChange={() => handleAmenityChange(amenity)}
            />
            {amenity}
          </label>
        ))}

        <label>Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}</label>
        <input
          type="range"
          min="0"
          max="5000"
          value={priceRange[1]}
          onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
        />
      </div>

      <div className="packages">
      <h2 style={{color:"white",padding:"20px",marginTop:"10px"}}>Available Buses </h2>
        <div className="package-grid">
          {filteredBuses.map((bus) => (
            <div className="package-card" key={bus._id}>
              <img
        src={`http://localhost:5000${bus.image}`}  // Correct URL format
        alt={bus.name}
        className="w-full h-auto" // Optional: add styles to control image size
      />

              <h3>{bus.name}</h3>
              <p>Capacity: {bus.capacity}</p>
              <p>Price: ₹ {bus.price} per person</p>
              <p>Amenities: {Array.isArray(bus.amenities) ? bus.amenities.join(", ") : "No amenities available"}</p>
              <p>Passengers: </p>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
  <button
    onClick={() =>
      handlePassengerChange(bus._id, Math.max(1, (passengerCounts[bus._id] || 1) - 1))
    }
  >
    -
  </button>
  <input
    type="number"
    min="1"
    max={bus.capacity}
    value={passengerCounts[bus._id] || 1}
    onChange={(e) => handlePassengerChange(bus._id, Number(e.target.value))}
    style={{ width: "50px", textAlign: "center" }}
  />
  <button
    onClick={() =>
      handlePassengerChange(bus._id, Math.min(bus.capacity, (passengerCounts[bus._id] || 1) + 1))
    }
  >
    +
  </button>
</div>

              
              <button className="book-now-btn" onClick={() => addToCart(bus)}>Book Now</button>
            </div>
          ))}
        </div>
      </div>

      {selectedBus && (
        <div className="modal">
           <h2>Confirm Booking</h2>
          <div className="modal-content">
           
            <p><strong>Bus:</strong> {selectedBus.name}</p>
            <p><strong>Passengers:</strong> {passengerCounts[selectedBus._id]}</p>
            <p><strong>Price per Person:</strong> ₹{selectedBus.price}</p>
            <p><strong>Total Price:</strong> ₹{totalPrice}</p>

            <label>Select Date:</label>
            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date)}
              minDate={new Date()}
            />

            <div className="actions">
              <button className="book-btn" onClick={confirmBooking}>Confirm</button>
              <button className="close-btn" onClick={() => setSelectedBus(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusList;
