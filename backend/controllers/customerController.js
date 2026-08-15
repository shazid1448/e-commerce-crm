// controllers/customerController.js
// Admin-only operations for viewing and managing customer profiles.

const { pool } = require("../config/db");

// GET /api/admin/customers  (supports optional ?search= query)
async function getAllCustomers(req, res) {
  try {
    const { search } = req.query;

    let query = `
      SELECT u.id, u.name, u.email, u.phone, u.address, u.role, u.created_at,
        COUNT(o.id) AS order_count,
        COALESCE(SUM(o.total_amount), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      WHERE u.role = 'customer'
    `;
    const params = [];

    if (search) {
      query += " AND (u.name LIKE ? OR u.email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " GROUP BY u.id ORDER BY u.created_at DESC";

    const [customers] = await pool.query(query, params);
    return res.status(200).json({ customers });
  } catch (error) {
    console.error("Get all customers error:", error);
    return res.status(500).json({ message: "Server error while fetching customers." });
  }
}

// GET /api/admin/customers/:id
async function getCustomerById(req, res) {
  try {
    const { id } = req.params;

    const [customers] = await pool.query(
      "SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ? AND role = 'customer'",
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({ message: "Customer not found." });
    }

    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [id]
    );

    const customer = customers[0];
    customer.orders = orders;

    return res.status(200).json({ customer });
  } catch (error) {
    console.error("Get customer by id error:", error);
    return res.status(500).json({ message: "Server error while fetching customer." });
  }
}

module.exports = { getAllCustomers, getCustomerById };
