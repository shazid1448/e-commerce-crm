// server.js
// Entry point for the Express backend.
// Wires together middleware, routes, and the MySQL connection.

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { testConnection } = require("./config/db");

// Route imports
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const adminOrderRoutes = require("./routes/adminOrderRoutes");
const adminTicketRoutes = require("./routes/adminTicketRoutes");

const app = express();

// ---- Middleware ----
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Health check ----
app.get("/", (req, res) => {
  res.json({ message: "E-Commerce & CRM API is running." });
});

// ---- Customer-facing routes ----
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/tickets", ticketRoutes);

// ---- Admin-only routes ----
app.use("/api/admin/customers", customerRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin/tickets", adminTicketRoutes);
app.use("/api/admin/analytics", analyticsRoutes);

// ---- 404 handler ----
app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// ---- Global error handler ----
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error." });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  await testConnection();
});
