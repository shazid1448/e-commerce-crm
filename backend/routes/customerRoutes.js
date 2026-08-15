// routes/customerRoutes.js
// Admin-only routes for viewing customer profiles: /api/admin/customers/*
const express = require("express");
const router = express.Router();
const { getAllCustomers, getCustomerById } = require("../controllers/customerController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/", authMiddleware, adminMiddleware, getAllCustomers);
router.get("/:id", authMiddleware, adminMiddleware, getCustomerById);

module.exports = router;
