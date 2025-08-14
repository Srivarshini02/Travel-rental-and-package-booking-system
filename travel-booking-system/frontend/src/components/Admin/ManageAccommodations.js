import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Admin/Accommodations.css";

const AccommodationManager = () => {
  const [accommodations, setAccommodations] = useState([]);
  const [newAccommodation, setNewAccommodation] = useState({
    name: "",
    location: "",
    pricePerNight: "",
    amenities: "",
    rating: 0,
    image: null,
  });
  const [editingAccommodation, setEditingAccommodation] = useState(null);

  useEffect(() => {
    fetchAccommodations();
  }, []);

  // Fetch accommodations
  const fetchAccommodations = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/accommodations");
      setAccommodations(res.data);
    } catch (err) {
      console.error("Error fetching accommodations:", err);
      toast.error("Failed to fetch accommodations!", { position: "top-right" });
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    setNewAccommodation({
      ...newAccommodation,
      [e.target.name]: e.target.value,
    });
  };

  // Handle file input change
  const handleFileChange = (event) => {
    setNewAccommodation({
      ...newAccommodation,
      image: event.target.files[0],
    });
  };

  // Handle form submission (Add or Edit)
  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append("name", newAccommodation.name);
    formData.append("location", newAccommodation.location);
    formData.append("pricePerNight", newAccommodation.pricePerNight);
    formData.append("amenities", newAccommodation.amenities);
    formData.append("rating", newAccommodation.rating);
    if (newAccommodation.image) {
      formData.append("image", newAccommodation.image);
    }

    try {
      if (editingAccommodation) {
        await axios.put(
          `http://localhost:5000/api/accommodations/update/${editingAccommodation._id}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        toast.success("Accommodation updated successfully!", { position: "top-right" });
      } else {
        await axios.post("http://localhost:5000/api/accommodations/add", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Accommodation added successfully!", { position: "top-right" });
      }

      fetchAccommodations();
      setNewAccommodation({ name: "", location: "", pricePerNight: "", amenities: "", rating: 0, image: null });
      setEditingAccommodation(null);
    } catch (err) {
      console.error("Error submitting form:", err);
      toast.error("Error submitting form!", { position: "top-right" });
    }
  };

  // Handle edit button click
  const handleEdit = (acc) => {
    setNewAccommodation({
      name: acc.name,
      location: acc.location,
      pricePerNight: acc.pricePerNight,
      amenities: Array.isArray(acc.amenities) ? acc.amenities.join(", ") : acc.amenities,
      rating: acc.rating,
      image: acc.image, // Keep existing image
    });
    setEditingAccommodation(acc);
  };
  
  

  // Handle delete accommodation
  const handleDelete = async (id) => {
    console.log("Deleting accommodation with id:", id); // Debug log to check the ID
    try {
      const res = await axios.delete(`http://localhost:5000/api/accommodations/delete/${id}`);
      console.log(res.data); // Check the response data
      toast.success("Accommodation deleted successfully!", { position: "top-right" });
      fetchAccommodations(); // Refresh the accommodation list
    } catch (err) {
      console.error("Error deleting accommodation:", err);
      toast.error("Error deleting accommodation!", { position: "top-right" });
    }
  };

  return (
    <div className="accommodation-container">
      <h2 className="accommodation-title">
        {editingAccommodation ? "Edit Accommodation" : "Manage Accommodations"}
      </h2>

      {/* Form Inputs */}
      <div className="grid grid-cols-1 gap-4 mb-4">
        <input
          type="text"
          name="name"
          placeholder="Name"
          className="accommodation-input"
          value={newAccommodation.name}
          onChange={handleChange}
        />
        <input
          type="text"
          name="location"
          placeholder="Location"
          className="accommodation-input"
          value={newAccommodation.location}
          onChange={handleChange}
        />
        <input
          type="number"
          name="pricePerNight"
          placeholder="Price Per Night"
          className="accommodation-input"
          value={newAccommodation.pricePerNight}
          onChange={handleChange}
        />
        <input
          type="text"
          name="amenities"
          placeholder="Amenities (comma-separated)"
          className="accommodation-input"
          value={newAccommodation.amenities}
          onChange={handleChange}
        />
        <input type="file" className="accommodation-input" onChange={handleFileChange} />
        <button className="accommodation-button" onClick={handleSubmit}>
          {editingAccommodation ? "Update Accommodation" : "Add Accommodation"}
        </button>
      </div>

      {/* Display Accommodations */}
      <h3 className="accommodation-title">Available Accommodations</h3>

      {accommodations.length === 0 ? (
        <p>No accommodations found.</p>
      ) : (
        <div className="accommodation-grid">
          {accommodations.map((acc) => (
            <div key={acc._id} className="accommodation-card">
 <img
        src={`http://localhost:5000${acc.image}`}  // Correct URL format
        alt={acc.name}
        className="w-full h-auto" // Optional: add styles to control image size
      />


              <div className="accommodation-details">
                <h4>Name: {acc.name}</h4>
                <p>Location: {acc.location}</p>
                <p>Price: ₹{acc.pricePerNight}/night</p>
                <p>Rating: {acc.rating} ⭐⭐⭐⭐⭐</p>

                {/* Render amenities properly */}
                <p>Amenities:</p>
                <p>
                  {Array.isArray(acc.amenities) ? (
                    acc.amenities.length > 0 ? (
                      acc.amenities.map((amenity, index) => <p key={index}>{amenity}</p>)
                    ) : (
                      <p>No amenities available</p>
                    )
                  ) : typeof acc.amenities === "string" ? (
                    acc.amenities.split(",").map((amenity, index) => <p key={index}>{amenity.trim()}</p>)
                  ) : (
                    <p>Data format error</p>
                  )}
                </p>
              </div>

              {/* Actions */}
              <div className="accommodation-actions">
                <button className="edit-button" onClick={() => handleEdit(acc)}>Edit</button><br /><br />
                <button className="delete-button" onClick={() => handleDelete(acc._id)}>Delete</button>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AccommodationManager;
