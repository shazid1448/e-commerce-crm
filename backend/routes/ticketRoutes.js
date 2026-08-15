// routes/ticketRoutes.js
// Customer-facing ticket routes: /api/tickets/*
const express = require("express");
const router = express.Router();
const { createTicket, getMyTickets } = require("../controllers/ticketController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createTicket);
router.get("/", authMiddleware, getMyTickets);

module.exports = router;
