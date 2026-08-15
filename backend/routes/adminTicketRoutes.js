// routes/adminTicketRoutes.js
// Admin-only ticket management routes: /api/admin/tickets/*
const express = require("express");
const router = express.Router();
const { getAllTickets, updateTicket } = require("../controllers/ticketController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/", authMiddleware, adminMiddleware, getAllTickets);
router.put("/:id", authMiddleware, adminMiddleware, updateTicket);

module.exports = router;
