import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../UserCart.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


const CartPage = () => {
  const [cart, setCart] = useState([]);
  const [loggedUser, setLoggedUser] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit");
  const [cardDetails, setCardDetails] = useState({ number: "", cvv: "", expiry: "" });
  const [upiDetails, setUpiDetails] = useState({ provider: "Google Pay", id: "" });
  const [bookedDates, setBookedDates] = useState([]);
 
const [bookedUsers, setBookedUsers] = useState([]); // Store users who booked dates



  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("username");
    if (user) setLoggedUser(user);
  }, []);

  const totalPrice = cart.reduce((sum, item) => {
    const itemTotal = (item.pricePerPerson || item.pricePerNight || item.price) * (item.passengerCount || 1);
    return sum + itemTotal;
  }, 0);

  const removeFromCart = (pkgId) => {
    const updatedCart = cart.filter((pkg) => pkg._id !== pkgId);
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleUpdatePassengerCount = (pkgId, change) => {
    const updatedCart = cart.map((pkg) =>
      pkg._id === pkgId ? { ...pkg, passengerCount: Math.max(1, (pkg.passengerCount || 1) + change) } : pkg
    );
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  const handleBookNow = () => {
    if (cart.length === 0) {
      alert("Your cart is empty. Please add items before booking.");
      return;
    }
  
    if (paymentMethod === "credit" || paymentMethod === "debit") {
      if (!cardDetails.number || !cardDetails.cvv || !cardDetails.expiry) {
        alert("Please fill in all card details.");
        return;
      }
    } else if (paymentMethod === "upi") {
      if (!upiDetails.id) {
        alert("Please enter your UPI ID.");
        return;
      }
    }
    const duplicateBooking = cart.some((pkg) => bookedDates.includes(pkg.tripDate));
    if (duplicateBooking) {
      alert("You have already booked a package for this date. Please select another date.");
      return;
    }
  
  
    const bookingData = cart.map((pkg) => {
      let category = "other";
      if (pkg.type === "bus") category = "busRental";
      else if (pkg.type === "tour") category = "tourPackage";
      else if (pkg.type === "accommodation") category = "accommodation";
  
      return {
        user: loggedUser,
        packageId: pkg._id,
        packageName: pkg.name,
        category,
        price: (pkg.pricePerPerson || pkg.pricePerNight || pkg.price) * (pkg.passengerCount || 1),
        duration: pkg.duration || "N/A",
        passengers: pkg.passengerCount || 1,
        paymentMethod,
        paymentDetails: paymentMethod === "upi" ? upiDetails : cardDetails,
        
        // Add Trip Details
        destination: pkg.destination || "Unknown",
        tripDate: pkg.tripDate || new Date().toISOString().split("T")[0], // Default to today if not selected
        startDate: pkg.startDate || new Date().toISOString().split("T")[0], // Default to today's date
        endDate: pkg.endDate || "N/A",
      };
    });
  
    fetch("http://localhost:5000/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookings: bookingData }),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Booking confirmed!");
        setCart([]);
        localStorage.removeItem("cart");
        navigate("/MyBookings");
      })
      .catch((err) => console.error("Error booking packages:", err));
  };
  useEffect(() => {
    const user = localStorage.getItem("username");
    if (user) setLoggedUser(user);
  }, []);

  useEffect(() => {
    const user = localStorage.getItem("username");
    if (user) {
      setLoggedUser(user);

      fetch(`http://localhost:5000/api/userBookings?user=${user}`)
        .then((res) => res.json())
        .then((data) => {
          const dates = data.bookings.map((booking) => new Date(booking.tripDate)); // Convert to Date objects
          setBookedDates(dates);
        })
        .catch((err) => console.error("Error fetching bookings:", err));
    }
  }, []);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);
  }, []);

  const handleTripDateChange = (id, date) => {
    const formattedDate = date.toISOString().split("T")[0]; // Convert to YYYY-MM-DD

    if (bookedDates.some((d) => d.toISOString().split("T")[0] === formattedDate)) {
      alert("This date is already booked. Please choose another date.");
      return;
    }

    const updatedCart = cart.map((item) =>
      item._id === id ? { ...item, tripDate: formattedDate } : item
    );

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/bookedDates")
      .then((res) => res.json())
      .then((data) => {
        const formattedDates = data.bookedDates.map((date) => new Date(date)); // Convert to Date objects
        setBookedDates(formattedDates);
      })
      .catch((err) => console.error("Error fetching booked dates:", err));
  }, []);


  
  
  return (
    <div className="cart-page">
  <h2>Your Cart</h2>
  {cart.length === 0 ? (
    <h2 style={{ color: "red" }}>Your cart is empty.</h2>
  ) : (
    <>
      {cart.map((item) => (
        <div key={item._id} className="cart-item glassy">
          <h3>{item.name}</h3>
          <p>Price per Person: ₹{item.pricePerPerson || item.pricePerNight || item.price}</p>

          {/* Trip Date Field */}
          <div className="trip-date-container">
  <p className="trip-date-label">Trip Date:</p>
  <DatePicker
    selected={item.tripDate ? new Date(item.tripDate) : null}
    onChange={(date) => handleTripDateChange(item._id, date)}
    minDate={new Date()} // Disable past dates
    highlightDates={bookedDates} // Highlight already booked dates
    dateFormat="yyyy-MM-dd"
    className="date-picker"
  />
</div>


          <p>Passengers:</p>
          <div className="passenger-controls">
            <button className="minus-btn" onClick={() => handleUpdatePassengerCount(item._id, -1)}>-</button>
            <p className="passenger-count">{item.passengerCount || 1}</p>
            <button className="plus-btn" onClick={() => handleUpdatePassengerCount(item._id, 1)}>+</button>
          </div>

          <p>Total Price: ₹{(item.pricePerPerson || item.pricePerNight || item.price) * (item.passengerCount || 1)}</p>
          <button className="remove-btn" onClick={() => removeFromCart(item._id)}>Remove</button>
        </div>
      ))}

      <h2 className="tlprice">Total Price: ₹{totalPrice}</h2>

      {/* Payment Method Section */}
      <div className="payment-section">
        <h3>Select Payment Method:</h3>
        <label>
          <input
            type="radio"
            name="payment"
            value="credit"
            checked={paymentMethod === "credit"}
            onChange={() => setPaymentMethod("credit")}
          /> Credit Card
        </label>

        <label>
          <input
            type="radio"
            name="payment"
            value="debit"
            checked={paymentMethod === "debit"}
            onChange={() => setPaymentMethod("debit")}
          /> Debit Card
        </label>

        <label>
          <input
            type="radio"
            name="payment"
            value="upi"
            checked={paymentMethod === "upi"}
            onChange={() => setPaymentMethod("upi")}
          /> UPI
        </label>

        {/* Card Details */}
        {(paymentMethod === "credit" || paymentMethod === "debit") && (
          <div className="card-details">
            <input
              type="text"
              placeholder="Card Number"
              value={cardDetails.number}
              onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
            />
            <input
              type="text"
              placeholder="CVV"
              value={cardDetails.cvv}
              onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
            />
            <input
              type="text"
              placeholder="Expiry Date (MM/YY)"
              value={cardDetails.expiry}
              onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
            />
          </div>
        )}

        {/* UPI Details */}
        {paymentMethod === "upi" && (
          <div className="upi-details">
            <label>
              <input
                type="radio"
                name="upiProvider"
                value="Google Pay"
                checked={upiDetails.provider === "Google Pay"}
                onChange={(e) => setUpiDetails({ ...upiDetails, provider: e.target.value })}
              /> Google Pay
            </label>

            <label>
              <input
                type="radio"
                name="upiProvider"
                value="Amazon Pay"
                checked={upiDetails.provider === "Amazon Pay"}
                onChange={(e) => setUpiDetails({ ...upiDetails, provider: e.target.value })}
              /> Amazon Pay
            </label>

            <label>
              <input
                type="radio"
                name="upiProvider"
                value="PhonePe"
                checked={upiDetails.provider === "PhonePe"}
                onChange={(e) => setUpiDetails({ ...upiDetails, provider: e.target.value })}
              /> PhonePe
            </label>

            <input
              type="text"
              placeholder="Enter UPI ID"
              value={upiDetails.id}
              onChange={(e) => setUpiDetails({ ...upiDetails, id: e.target.value })}
            />
          </div>
        )}
      </div>

      <button className="book-now-btn" onClick={handleBookNow}>Book Now</button>
    </>
  )}
  <button onClick={() => navigate("/")} className="back-btn">Back</button>
</div>

  );
};

export default CartPage;