import { useEffect, useState } from "react";
import axios from "axios";
//import jsPDF from "jspdf"; // Import jsPDF for generating PDF reports
//import "jspdf-autotable"; // Import autoTable plugin for table formatting
import "../Dashboard.css"; // Import CSS file

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const AdminDashboard = () => {
  const [userCount, setUserCount] = useState(null);
  const [busCount, setBusCount] = useState(null);
  const [packageCount, setPackageCount] = useState(null);
  const [accommodationsCount, setAccommodationsCount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        console.log("Fetching user count...");
        const userRes = await axios.get("http://localhost:5000/api/users/count");
        console.log("User count response:", userRes.data);

        console.log("Fetching bus count...");
        const busRes = await axios.get("http://localhost:5000/api/buses/count");
        console.log("Bus count response:", busRes.data);

        console.log("Fetching package count...");
        const packageRes = await axios.get("http://localhost:5000/api/packages/count");
        console.log("Package count response:", packageRes.data);

        console.log("Fetching accommodation count...");
        const accommodationsRes = await axios.get("http://localhost:5000/api/accommodations/count");
        console.log("Accommodation count response:", accommodationsRes.data);

        setUserCount(userRes.data.count);
        setBusCount(busRes.data.count);
        setPackageCount(packageRes.data.count);
        setAccommodationsCount(accommodationsRes.data.count);
      } catch (err) {
        setError("Failed to fetch counts");
        console.error("Error fetching counts:", err);
      }
    };

    fetchCounts();
  }, []);

  // Function to generate report as PDF
  const generateReport = () => {
  const doc = new jsPDF(); // Create a new jsPDF instance

  // Add a title
  doc.text("Admin Dashboard Report", 14, 10);

  // Define table headers
  const tableColumn = ["Category", "Count"];
  const tableRows = [
    ["Total Users", userCount],
    ["Total Buses", busCount],
    ["Total Accommodations", accommodationsCount],
    ["Total Packages", packageCount],
  ];

  // Use autoTable function properly
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 20, // Set the start Y position
  });

  // Save the generated PDF
  doc.save("Admin_Dashboard_Report.pdf");
};


  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Admin Dashboard</h2>

      {error ? (
        <p className="error-message">{error}</p>
      ) : (
        <div className="stats-container">
          <div className="stat-card">
            <p className="stat-title">Total Users</p>
            <p className="stat-value">{userCount !== null ? userCount : "Loading..."}</p>
          </div>

          <div className="stat-card">
            <p className="stat-title">Total Buses</p>
            <p className="stat-value">{busCount !== null ? busCount : "Loading..."}</p>
          </div>

          <div className="stat-card">
            <p className="stat-title">Total Accommodations</p>
            <p className="stat-value">{accommodationsCount !== null ? accommodationsCount : "Loading..."}</p>
          </div>

          <div className="stat-card">
            <p className="stat-title">Total Packages</p>
            <p className="stat-value">{packageCount !== null ? packageCount : "Loading..."}</p>
          </div>
        </div>
      )}

      {/* Generate Report Button */}
      <button className="report-button" onClick={generateReport}>
        Generate Report (PDF)
      </button>
    </div>
  );
};

export default AdminDashboard;
