import { useEffect, useState } from "react";
import axios from "axios";
import "../Admin/Package.css"; // Ensure the path is correct

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [packageData, setPackageData] = useState({
    name: "",
    destinations: "",
    duration: "",
    price: "",
    image: null,
    description: "",
  });
  const [editingPackageId, setEditingPackageId] = useState(null);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/packages");
      setPackages(response.data);
    } catch (error) {
      console.error("Error fetching packages:", error);
    }
  };

  const handleChange = (e) => {
    setPackageData({ ...packageData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setPackageData({ ...packageData, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(packageData).forEach((key) => {
      formData.append(
        key,
        key === "destinations" ? JSON.stringify(packageData[key].split(",")) : packageData[key]
      );
    });

    try {
      if (editingPackageId) {
        await axios.put(`http://localhost:5000/api/packages/${editingPackageId}`, formData);
        alert("✅ Package Updated!");
      } else {
        await axios.post("http://localhost:5000/api/packages", formData);
        alert("✅ Package Added!");
      }
      setPackageData({ name: "", destinations: "", duration: "", price: "", image: null, description: "" });
      setEditingPackageId(null);
      fetchPackages();
    } catch (error) {
      console.error("Error submitting package:", error);
    }
  };

  const handleEdit = (pkg) => {
    setPackageData({
      name: pkg.name,
      destinations: pkg.destinations.join(", "),
      duration: pkg.duration,
      price: pkg.price,
      image: null,
      description: pkg.description,
    });
    setEditingPackageId(pkg._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this package?")) {
      try {
        await axios.delete(`http://localhost:5000/api/packages/${id}`);
        alert("🗑️ Package Deleted!");
        fetchPackages();
      } catch (error) {
        console.error("Error deleting package:", error);
      }
    }
  };

  return (
    <div className="package-container">
      <h2 style={{color:'white'}} className="package-title">{editingPackageId ? "Edit Package" : "Manage Tour Packages" }</h2>
      
      <form onSubmit={handleSubmit} className="package-form">
        <input type="text" name="name" placeholder="Package Name" value={packageData.name} onChange={handleChange} required />
        <input type="text" name="destinations" placeholder="Destinations (comma-separated)" value={packageData.destinations} onChange={handleChange} required />
        <input type="text" name="duration" placeholder="Duration" value={packageData.duration} onChange={handleChange} required />
        <input type="number" name="price" placeholder="Price" value={packageData.price} onChange={handleChange} required />
        <textarea name="description" placeholder="Description" value={packageData.description} onChange={handleChange} rows="4"></textarea>
        <input type="file" onChange={handleFileChange} />
        <button type="submit">{editingPackageId ? "Update Package" : "Add Package"}</button>
      </form>

      <h2  style={{color:'white'}}>Package Details:</h2>
      <div className="package-list">
        
        {packages.map((pkg) => (
          <div key={pkg._id} className="package-card">
            <img src={`http://localhost:5000${pkg.image}`} alt={pkg.name} />
            <h3>{pkg.name}</h3>
            <p>Destinations: {pkg.destinations.join(", ")}</p>
            <p>Duration: {pkg.duration}</p>
            <p>Price: ₹{pkg.price}</p>
            <p>Description: <br></br>{pkg.description}</p>
            <button onClick={() => handleEdit(pkg)}>Edit</button>
            <button onClick={() => handleDelete(pkg._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Packages;
