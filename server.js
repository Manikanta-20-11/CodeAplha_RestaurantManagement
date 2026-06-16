require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({ message: "🍽️ Restaurant Management API is running!" });
});

// Routes
app.use("/api/menu", require("./routes/menu"));
app.use("/api/tables", require("./routes/tables"));
app.use("/api/inventory", require("./routes/inventory"));
app.use("/api/reservations", require("./routes/reservations"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/admin", require("./routes/admin"));

// Error handler (always last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});