import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../useracc.css"

const UserAccommodationList = () => {
  const [accommodations, setAccommodations] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAccommodations = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/accommodations");
        setAccommodations(response.data);
      } catch (error) {
        console.error("Error fetching accommodations:", error);
      }
    };

    fetchAccommodations();
  }, []);

  const addToCart = (acc) => {
    // Get existing cart from localStorage
    const existingCart = JSON.parse(localStorage.getItem("cart")) || [];
  
    // Add new accommodation with correct price
    const updatedCart = [...existingCart, { 
      ...acc, 
      price: acc.pricePerNight  // Ensure pricePerNight is used as price
    }];
  
    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  
    alert(`${acc.name} added to cart!`);
  };
  
  
  const buyNow = (acc) => {
    alert(`Proceeding to buy: ${acc.name}`);
    // You can redirect to a payment page here if needed
  };

  return (
    <div>
      <h2 style={{color:"white",padding:"20px",marginTop:"10px"}}>Available Accommodations</h2>
      <div className="accommodations">
        {accommodations.length === 0 ? (
          <p>No accommodations available.</p>
        ) : (
          accommodations.map((acc) => (
            <div key={acc._id} className="card">
               <img
        src={`http://localhost:5000${acc.image}`}  // Correct URL format
        alt={acc.name}
        className="w-full h-auto" // Optional: add styles to control image size
      />
              <h3>{acc.name}</h3>
              <p>Location: {acc.location}</p>
              <p>Price per Night: ₹{acc.pricePerNight}</p>
              <p>Amenities: {acc.amenities}</p>
              <p>Rating: ⭐{acc.rating}</p>
              <button onClick={() => addToCart(acc)} className="book-now-btn">Book Now</button>
             
            </div>
          ))
        )}
      </div>

      <button onClick={() => navigate("/cart")}>Go to Cart</button> {/* Navigate to Cart Page */}
    </div>
  );
};

export default UserAccommodationList;
