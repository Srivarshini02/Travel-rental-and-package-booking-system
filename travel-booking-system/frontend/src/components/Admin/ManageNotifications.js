import React, { useEffect, useState } from "react";
import "../BookingList.css"
const BookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/bookings");
      const data = await response.json();
      console.log("Fetched Bookings:", data); // Debugging log
      setBookings(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setLoading(false);
    }
  };
  

  return (
    <div className="Bookings">
      <h2 className="text-2xl font-semibold text-center mb-4">All Bookings</h2>
      {loading ? (
        <p className="text-center">Loading bookings...</p>
      ) : (
        <div className="container">
          <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-blue-500 text-white text-left">
                <th className="py-2 px-4">User</th>
                <th className="py-2 px-4">Package Name</th>
               
                <th className="py-2 px-4">Price</th>
                <th className="py-2 px-4">Duration (Days)</th>
                <th className="py-2 px-4">Passengers</th>
                <th className="py-2 px-4">Booking Date</th>
                <th className="py-2 px-4">Payment Method</th>
              
              </tr>
            </thead>
            <tbody>
  {bookings.length > 0 ? (
    bookings.map((booking, index) => (
      <tr key={index} className="border-b hover:bg-gray-100">
        <td className="py-2 px-4">{booking.user || "N/A"}</td>
        <td className="py-2 px-4">{booking.packageName || "N/A"}</td>
        <td className="py-2 px-4">₹{booking.price || "0"}</td>
        <td className="py-2 px-4">{booking.duration || "N/A"} Days</td>
        <td className="py-2 px-4">{booking.passengers || "N/A"}</td>
       
        <td className="py-2 px-4">
          {booking.tripDate
            ? new Date(booking.tripDate).toLocaleDateString()
            : "N/A"}
        </td>
        <td className="py-2 px-4">{booking.paymentMethod || "N/A"}</td>
        
      </tr>
      
    ))
  ) : (
    
    <tr>
      <td colSpan="6" className="text-center py-4">No bookings found</td>
    </tr>
  )}
</tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BookingList;
