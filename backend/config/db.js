// config/db.js
// Sets up a MySQL connection pool using mysql2.
// A pool is used instead of a single connection so the server can handle
// multiple requests at the same time without running out of connections.

const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ecommerce_crm",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Simple helper to test the connection when the server starts.
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Connected to MySQL database:", process.env.DB_NAME);
    connection.release();
  } catch (error) {
    console.error("❌ Failed to connect to MySQL database:", error.message);
  }
}

module.exports = { pool, testConnection };
