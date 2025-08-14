require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const { count } = require("console");

const app = express();
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));


const JWT_SECRET = "yourSecretKey"; // Change this in production

// ✅ Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/travel_rental", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ✅ User Schema
const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
});
const User = mongoose.model("User", userSchema);

// ✅ Bus Schema
const busSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: String,
  capacity: { type: Number, required: true },
  price: { type: Number, required: true },
  amenities: { type: [String], required: true },
  availability: { type: Boolean, default: true }, // ✅ Add this field
  bookings: [
    {
      passengerCount: Number,
      totalPrice: Number,
      date: Date,
      username: String, // Stores booked user's name
    },
  ],
});

const Bus = mongoose.model("Bus", busSchema);

// ✅ Package Schema
const packageSchema = new mongoose.Schema({
  name: String,
  destinations: [String],
  duration: String,
  price: Number,
  image: String,
  description: String,
});
const Package = mongoose.model("Package", packageSchema);

// ✅ Accommodation Schema
const accommodationSchema = new mongoose.Schema({
  name: String,
  location: String,
  pricePerNight: Number,
  amenities: String,
  rating: Number,
  image: String,
});
const Accommodation = mongoose.model("Accommodation", accommodationSchema);

// ✅ Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.header("Authorization");
  if (!token) return res.status(403).json({ error: "Access denied, token missing" });

  try {
    const verified = jwt.verify(token.replace("Bearer ", ""), JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ✅ Multer for Image Upload
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ✅ User Authentication
app.post("/register", async (req, res) => {
  const { full_name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ full_name, email, password: hashedPassword });
    await newUser.save();
    res.json({ message: "✅ User registered successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, full_name: user.full_name }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "✅ Login successful!", token, user: { full_name: user.full_name } });
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

//Bus Functinality

app.post("/api/buses", upload.single("image"), verifyToken, async (req, res) => {
  try {
    const { name, capacity, price, amenities, availability } = req.body;

    const newBus = new Bus({
      name,
      capacity,
      price,
      amenities: JSON.parse(amenities), // Ensure it's parsed properly
      availability: availability === "true", // Convert to boolean
      image: req.file ? `/uploads/${req.file.filename}` : "", // Corrected path syntax
    });

    await newBus.save();
    res.status(201).json({ message: "✅ Bus added successfully!", bus: newBus });
  } catch (err) {
    console.error("❌ Error adding bus:", err);
    res.status(500).json({ error: "Failed to add bus", details: err.message });
  }
});



app.get("/api/buses", async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch buses" });
  }
});

// ✅ Update Bus (Edit Bus Details)
app.put("/api/buses/:id", upload.single("image"), verifyToken, async (req, res) => {
  try {
    const { name, capacity, price, amenities, availability } = req.body;

    const updatedBus = await Bus.findByIdAndUpdate(
      req.params.id,
      {
        name,
        capacity,
        price,
        amenities: JSON.parse(amenities), // Parse JSON string
        availability: availability === "true", // Convert string to boolean
        image: req.file ? `/uploads/${req.file.filename}` : undefined,
      },
      { new: true }
    );

    if (!updatedBus) return res.status(404).json({ error: "Bus not found" });

    res.json({ message: "Bus updated successfully", bus: updatedBus });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update bus" });
  }
});


app.delete("/api/buses/:id", verifyToken, async (req, res) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) {
      return res.status(404).json({ error: "Bus not found" });
    }
    res.json({ message: "✅ Bus deleted successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting bus" });
  }
});



// ✅ Package Routes
app.get("/api/packages", async (req, res) => {
  try {
    const packages = await Package.find();
    res.json(packages);
  } catch (error) {
    console.error("Error fetching packages:", error);
    res.status(500).json({ error: "Server error" });
  }
});


app.post("/api/packages", upload.single("image"), async (req, res) => {
  try {
    const { name, destinations, duration, price, description } = req.body;
    const newPackage = new Package({
      name,
      destinations: JSON.parse(destinations),
      duration,
      price,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      description,
    });
    await newPackage.save();
    res.json({ message: "✅ Package added!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ✅ Update Package (Edit Package Details)
app.put("/api/packages/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, destinations, duration, price, description } = req.body;
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ error: "Package not found" });

    const imagePath = req.file ? `/uploads/${req.file.filename}` : pkg.image;

    pkg.name = name || pkg.name;
    pkg.destinations = destinations ? JSON.parse(destinations) : pkg.destinations;
    pkg.duration = duration || pkg.duration;
    pkg.price = price || pkg.price;
    pkg.image = imagePath;
    pkg.description = description || pkg.description;

    await pkg.save();
    res.json({ message: "✅ Package updated successfully!", pkg });
  } catch (error) {
    res.status(500).json({ error: "Error updating package" });
  }
});

// ✅ Delete Package
app.delete("/api/packages/:id", async (req, res) => {
  try {
    const pkg = await Package.findByIdAndDelete(req.params.id);
    if (!pkg) return res.status(404).json({ error: "Package not found" });

    res.json({ message: "✅ Package deleted successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting package" });
  }
});




// ✅ Accommodation Routes
app.get("/api/accommodations", async (req, res) => {
  try {
    const accommodations = await Accommodation.find();
    res.json(accommodations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/accommodations/add", upload.single("image"), async (req, res) => {
  try {
    const { name, location, pricePerNight, amenities, rating } = req.body;
    const newAccommodation = new Accommodation({
      name,
      location,
      pricePerNight,
      amenities,
      rating,
      image: req.file ? `/uploads/${req.file.filename}` : null,
    });
    await newAccommodation.save();
    res.json({ message: "✅ Accommodation added!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





app.get("/api/accommodations", async (req, res) => {
  try {
    const accommodations = await Accommodation.find();
    const modifiedAccommodations = accommodations.map(acc => {
      const imageUrl = `http://localhost:5000/uploads/${acc.image}`;
      console.log("Image URL:", imageUrl);  // Debugging image URL
      return {
        ...acc.toObject(),
        image: imageUrl,
      };
    });
    res.json(modifiedAccommodations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





// ✅ Update Accommodation (Edit Accommodation Details)
app.put("/api/accommodations/:id", upload.single("image"), async (req, res) => {
  try {
    const { name, location, pricePerNight, amenities, rating } = req.body;
    const accommodation = await Accommodation.findById(req.params.id);
    if (!accommodation) return res.status(404).json({ error: "Accommodation not found" });

    const imagePath = req.file ? `/uploads/${req.file.filename}` : accommodation.image;

    accommodation.name = name || accommodation.name;
    accommodation.location = location || accommodation.location;
    accommodation.pricePerNight = pricePerNight || accommodation.pricePerNight;
    accommodation.amenities = amenities || accommodation.amenities;
    accommodation.rating = rating || accommodation.rating;
    accommodation.image = imagePath;

    await accommodation.save();
    res.json({ message: "✅ Accommodation updated successfully!", accommodation });
  } catch (error) {
    res.status(500).json({ error: "Error updating accommodation" });
  }
});

// ✅ Delete Accommodation
// Assuming you are using Express and Mongoose
app.delete('/api/accommodations/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedAccommodation = await Accommodation.findByIdAndDelete(id);
    if (!deletedAccommodation) {
      return res.status(404).json({ error: 'Accommodation not found' });
    }
    res.status(200).json({ message: 'Accommodation deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting accommodation' });
  }
});




const bookingSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    packageId: { type: String, required: true },
    packageName: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    duration: { type: String, required: true },
    passengers: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    paymentDetails: { type: Object, required: true },
    destination: { type: String, required: true },
    tripDate: { type: Date, required: true }, // Store selected trip date
    startDate: { type: Date, required: true },
   
  },
  { timestamps: true } // Auto-add createdAt and updatedAt
);

const Booking = mongoose.model("Booking", bookingSchema);


// API Route for Booking
app.post("/api/bookings", async (req, res) => {
  try {
    const { bookings } = req.body;

    if (!Array.isArray(bookings) || bookings.length === 0) {
      return res.status(400).json({ message: "Invalid booking data." });
    }

    // Validate each booking object
    for (let booking of bookings) {
      if (
        !booking.user ||
        !booking.packageId ||
        !booking.packageName ||
        !booking.category ||
        typeof booking.price !== "number" ||
        !booking.passengers ||
        !booking.paymentMethod ||
        !booking.paymentDetails ||
        !booking.tripDate ||
        !booking.startDate ||
        !booking.endDate
      ) {
        return res.status(400).json({ message: "Missing required fields in booking data." });
      }
    }

    const savedBookings = await Booking.insertMany(bookings);
    res.status(201).json({ message: "Booking successful!", savedBookings });
  } catch (error) {
    console.error("Error processing booking:", error);
    res.status(500).json({ message: "Server error, please try again later." });
  }
});

// API Route to Fetch User's Bookings
app.get("/api/bookings/:username", async (req, res) => {
  try {
    const { username } = req.params;
    if (!username) {
      return res.status(400).json({ message: "Username is required." });
    }

    const userBookings = await Booking.find({ user: username }).sort({ createdAt: -1 });
    res.json(userBookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ message: "Server error, please try again later." });
  }
});

// DELETE /api/bookings/:id - Delete a booking by ID
app.delete("/api/bookings/:id", async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found!" });
    }
    res.json({ message: "Booking canceled successfully!", deletedBooking: booking });
  } catch (error) {
    console.error("Error canceling booking:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find(); // Fetch all bookings from the database

    const allBookings = bookings.map(booking => ({
      user: booking.user || "N/A",
      packageId: booking.packageId || "N/A",
      packageName: booking.packageName || "N/A",
      category: booking.category || "N/A",
      price: booking.price || 0,
      duration: booking.duration || "N/A",
      passengers: booking.passengers || 0,
      paymentMethod: booking.paymentMethod || "N/A",
      paymentProvider: booking.paymentDetails?.provider || "N/A",
      paymentId: booking.paymentDetails?.id || "N/A",
      destination: booking.destination || "N/A",
      tripDate: booking.tripDate ? new Date(booking.tripDate).toISOString() : "N/A",
    
    }));

    res.json(allBookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

app.get("/api/user-bookings", verifyToken, async (req, res) => {
  try {
      const { type, date } = req.query;
      if (!date) return res.status(400).json({ success: false, message: "Travel date is required." });

      console.log("Received request:", { userId: req.userId, type, date });

      const formattedDate = new Date(date);
      formattedDate.setHours(0, 0, 0, 0); // Normalize to start of the day

      const nextDay = new Date(formattedDate);
      nextDay.setDate(nextDay.getDate() + 1); // End of the day range

      const bookings = await BookingModel.find({
          user: req.userId.toString(), // Convert ObjectId to string
          tripDate: { $gte: formattedDate, $lt: nextDay }
      });

      if (!bookings || bookings.length === 0) {
          return res.status(200).json({ success: false, message: "No bookings found for that date." });
      }

      res.status(200).json({ success: true, bookings });
  } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

app.get('/api/users/count', async (req, res) => {
  try {
    const users = await User.find(); // Fetch all users for debugging
    console.log("Users in DB:", users); // Log users in terminal
    const count = await User.countDocuments();
    console.log("User Count:", count);
    res.json({ count });
  } catch (error) {
    console.error("Error fetching user count:", error);
    res.status(500).json({ error: error.message, count: 0 });
  }
});




// API to get bus count
app.get("/api/buses/count", async (req, res) => {
  try {
    const count = await Bus.countDocuments();
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error("Error fetching bus count:", error);
    res.status(500).json({ success: false, message: "Failed to fetch bus count" });
  }
});

app.get("/api/packages/count", async (req, res) => {
  try {
    const count = await Package.countDocuments();
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error("Error fetching accommodation count:", error);
    res.status(500).json({ success: false, message: "Failed to fetch packages count" });
  }
});



app.get("/api/bookings/count", async (req, res) => {
  try {
    const count = await Booking.find();
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error("Error fetching booking count:", error);
    res.status(500).json({ success: false, message: "Failed to fetch booking count" });
  }
});



app.get("/api/accommodations/count", async (req, res) => {
  try {
    const count = await Accommodation.countDocuments();
    res.status(200).json({ success: true, count });
  } catch (error) {
    console.error("Error fetching accommodation count:", error);
    res.status(500).json({ success: false, message: "Failed to fetch accommodation count" });
  }
});


app.get("/api/bookedDates", async (req, res) => {
  try {
    const bookings = await Booking.find({}, "tripDate user"); // Fetch only tripDate & user
    const bookedDates = bookings.map(b => b.tripDate);
    const bookedUsers = bookings.map(b => b.user);
    res.json({ bookedDates, bookedUsers });
  } catch (err) {
    console.error("Error fetching booked dates:", err);
    res.status(500).json({ error: "Failed to fetch booked dates." });
  }
});



app.get("/api/user-bookings", async (req, res) => {
  try {
    const { type, date } = req.query;
    const userId = req.user.id; // ✅ Ensure user authentication middleware extracts `user.id`

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const bookings = await Booking.find({ userId, type, travelDate: date }); // ✅ Fetch user's bookings
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Error fetching user bookings:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
