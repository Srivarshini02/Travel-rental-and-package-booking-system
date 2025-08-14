import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Admin/managebus.css";

const BusManager = () => {
  const [buses, setBuses] = useState([]);
  const [busData, setBusData] = useState({
    name: "",
    capacity: "",
    availability: true,
    price: "",
    amenities: [],
  });
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch Buses
  const fetchBuses = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/buses");
      const data = await response.json();
      setBuses(data);
    } catch (err) {
      console.error("Error fetching buses:", err);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBusData((prev) => ({
      ...prev,
      [name]: name === "availability" ? value === "true" : value,
    }));
  };

  // Handle image change
  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  // Handle amenities checkbox change
  const handleAmenitiesChange = (e) => {
    const { value, checked } = e.target;
    setBusData((prev) => ({
      ...prev,
      amenities: checked
        ? [...prev.amenities, value]
        : prev.amenities.filter((amenity) => amenity !== value),
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("name", busData.name);
    formData.append("capacity", parseInt(busData.capacity, 10));
    formData.append("availability", busData.availability);
    formData.append("price", parseFloat(busData.price));
    formData.append("amenities", JSON.stringify(busData.amenities));

    if (image) {
      formData.append("image", image);
    }

    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    };

    try {
      let response;
      if (editingId) {
        response = await axios.put(
          `http://localhost:5000/api/buses/${editingId}`,
          formData,
          { headers }
        );
        toast.success("Bus updated successfully!");
      } else {
        response = await axios.post(
          "http://localhost:5000/api/buses",
          formData,
          { headers }
        );
        toast.success("Bus added successfully!");
      }

      fetchBuses(); // Refresh list after update
      resetForm();
    } catch (error) {
      toast.error("Failed to add/update bus.");
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setBusData({
      name: "",
      capacity: "",
      availability: true,
      price: "",
      amenities: [],
    });
    setImage(null);
    setEditingId(null);
  };

  // Edit Bus
  const handleEdit = (bus) => {
    setBusData({
      name: bus.name || "",
      capacity: bus.capacity ? bus.capacity.toString() : "0",
      availability: bus.availability,
      price: bus.price ? bus.price.toString() : "0",
      amenities: Array.isArray(bus.amenities) ? bus.amenities : [],
    });
    setEditingId(bus._id);
  };

  // Delete Bus
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bus?")) return;
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`http://localhost:5000/api/buses/${id}`, { headers });
      toast.success("Bus deleted successfully!");
      fetchBuses(); // Refresh list after deletion
    } catch (error) {
      toast.error("Failed to delete bus.");
    }
  };

  return (
    <div className="busbg">
      <ToastContainer />
      <h2 className="heading text-3xl text-white font-semibold mb-6" style={{color:'white'}}>
        Bus Management
      </h2>

      {/* Add/Edit Form */}
      <form
        onSubmit={handleSubmit}
       
      >
        <input
          type="text"
          name="name"
          placeholder="Bus Name"
          value={busData.name}
          onChange={handleChange}
          required
          className="w-full p-2 mb-3 rounded bg-white/20 border border-gray-300"
        />
        <input
          type="number"
          name="capacity"
          placeholder="Capacity"
          value={busData.capacity}
          onChange={handleChange}
          required
          className="w-full p-2 mb-3 rounded bg-white/20 border border-gray-300"
        />
        <input
          type="number"
          name="price"
          placeholder="Price per Person"
          value={busData.price}
          onChange={handleChange}
          required
          className="w-full p-2 mb-3 rounded bg-white/20 border border-gray-300"
        />
        <select
          name="availability"
          value={busData.availability.toString()}
          onChange={handleChange}
          className="w-full p-2 mb-3 rounded bg-white/20 border border-gray-300"
        >
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>

        {/* Amenities */}
        <div className="flex-wrap">
          {["AC", "Wi-Fi", "Sleeper", "Seater", "Semi Sleeper", "Non AC"].map(
            (amenity) => (
              <label key={amenity} className="mr-2">
                <input
                  type="checkbox"
                  value={amenity}
                  checked={busData.amenities.includes(amenity)}
                  onChange={handleAmenitiesChange}
                  className="mr-1"
                />
                {amenity}
              </label>
            )
          )}
        </div>

        <input type="file" onChange={handleImageChange} className="w-full p-2 mb-3" />
        <button
          type="submit"
          className="w-full bg-blue-500 p-2 rounded-lg text-white font-semibold"
          disabled={loading}
        >
          {loading ? "Processing..." : editingId ? "Update" : "Add"} Bus
        </button>
      </form>

      {/* Bus List */}
     
      <div className="mt-8 flex flex-wrap justify-center gap-6">
  {buses.map((bus) => (
    <div key={bus._id} className="bus-card">
    <img
  src={bus.image ? `http://localhost:5000${bus.image}` : "default-image.jpg"}
  alt={bus.name}
  className="w-full h-auto"
/>


      <div className="bus-details">
        <h3>{bus.name}</h3>
        <p>Capacity: {bus.capacity}</p>
        <p>Availability: {bus.availability ? "✅ Available" : "❌ Not Available"}</p>
        <p>Amenities: {bus.amenities.join(", ")}</p>
        <p>Price: ₹{bus.price} per person</p>
        <div className="button-group">
          <button onClick={() => handleEdit(bus)}>Edit</button>
          <button onClick={() => handleDelete(bus._id)}>Delete</button>
        </div>
      </div>
    </div>
  ))}
</div>
</div>
  );
};

export default BusManager;
