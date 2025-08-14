import React, { useState, useEffect } from "react";
import "../MyBookings.css";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [username, setUsername] = useState("");

  // Step 1: Load username from localStorage
  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  // Step 2: Fetch bookings only when username is set
  useEffect(() => {
    if (!username) return; // Prevent API call if username is empty

    fetch(`http://localhost:5000/api/bookings/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("No bookings found!");
        }
        return res.json();
      })
      .then((data) => {
        console.log("Fetched Bookings Data:", data);
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("Error fetching bookings:", err));
  }, [username]); // ✅ Runs only when username is available

  // ✅ Function to cancel a booking
  const handleCancelBooking = (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    fetch(`http://localhost:5000/api/bookings/${bookingId}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to cancel booking!");
        }
        return res.json();
      })
      .then(() => {
        // ✅ Remove the booking from state after successful deletion
        setBookings((prevBookings) => prevBookings.filter((b) => b._id !== bookingId));
        alert("Booking canceled successfully!");
      })
      .catch((err) => console.error("Error canceling booking:", err));
  };

  return (
    <div className="my-bookings">
      <h2>Your Booked Packages</h2>
      <div className="booking-grid">
        {bookings.length === 0 ? (
          <p className="no-bookings">No bookings found!</p>
        ) : (
          bookings.map((booking) => (
            <div key={booking._id} className="booking-card">
              <div className="booking-card-content">
                <h3>{booking.packageName || "No Name"}</h3>
                <p>Duration: {booking.duration ? `${booking.duration} days` : "N/A"}</p>
                <p>Price: ₹{booking.price}</p>
                <p>Passengers: {booking.passengers || "N/A"}</p>
                <p>Booking Date: {new Date(booking.tripDate).toLocaleDateString()}</p>


                {/* ✅ Cancel Booking Button */}
                <button
                  className="cancel-button"
                  onClick={() => handleCancelBooking(booking._id)}
                >
                  Cancel Booking
                </button>

                {/* ✅ Display Bus Rental Amenities (if available) */}
                {booking.amenities && booking.amenities.length > 0 && (
                  <div className="amenities">
                    <h4>Bus Amenities:</h4>
                    <ul>
                      {booking.amenities.map((amenity, index) => (
                        <li key={index}>{amenity}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyBookings;
