// controllers/ticketController.js
// Handles support ticket creation and management for customers and admins.

const { pool } = require("../config/db");

// POST /api/tickets  (customer creates a ticket)
async function createTicket(req, res) {
  try {
    const userId = req.user.id;
    const { subject, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: "Subject and message are required." });
    }

    const [result] = await pool.query(
      "INSERT INTO support_tickets (user_id, subject, message, status) VALUES (?, ?, ?, 'Open')",
      [userId, subject, message]
    );

    const [newTicket] = await pool.query("SELECT * FROM support_tickets WHERE id = ?", [result.insertId]);

    return res.status(201).json({ message: "Support ticket created successfully.", ticket: newTicket[0] });
  } catch (error) {
    console.error("Create ticket error:", error);
    return res.status(500).json({ message: "Server error while creating ticket." });
  }
}

// GET /api/tickets  (customer views their own tickets)
async function getMyTickets(req, res) {
  try {
    const userId = req.user.id;
    const [tickets] = await pool.query(
      "SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return res.status(200).json({ tickets });
  } catch (error) {
    console.error("Get my tickets error:", error);
    return res.status(500).json({ message: "Server error while fetching tickets." });
  }
}

// GET /api/admin/tickets  (admin views all tickets)
async function getAllTickets(req, res) {
  try {
    const [tickets] = await pool.query(
      `SELECT t.*, u.name AS customer_name, u.email AS customer_email
       FROM support_tickets t
       JOIN users u ON t.user_id = u.id
       ORDER BY t.created_at DESC`
    );
    return res.status(200).json({ tickets });
  } catch (error) {
    console.error("Get all tickets error:", error);
    return res.status(500).json({ message: "Server error while fetching tickets." });
  }
}

// PUT /api/admin/tickets/:id  (admin replies to / updates a ticket)
async function updateTicket(req, res) {
  try {
    const { id } = req.params;
    const { status, admin_reply } = req.body;

    const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid ticket status." });
    }

    const [existing] = await pool.query("SELECT * FROM support_tickets WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Ticket not found." });
    }

    await pool.query(
      "UPDATE support_tickets SET status = ?, admin_reply = ?, updated_at = NOW() WHERE id = ?",
      [status || existing[0].status, admin_reply ?? existing[0].admin_reply, id]
    );

    const [updated] = await pool.query("SELECT * FROM support_tickets WHERE id = ?", [id]);
    return res.status(200).json({ message: "Ticket updated successfully.", ticket: updated[0] });
  } catch (error) {
    console.error("Update ticket error:", error);
    return res.status(500).json({ message: "Server error while updating ticket." });
  }
}

module.exports = { createTicket, getMyTickets, getAllTickets, updateTicket };
