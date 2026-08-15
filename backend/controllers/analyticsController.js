// controllers/analyticsController.js
// Calculates real-time business statistics from the MySQL database
// for the Admin Analytics Dashboard. Nothing here is hard-coded.

const { pool } = require("../config/db");

const LOW_STOCK_THRESHOLD = 5;

// GET /api/admin/analytics
async function getAnalytics(req, res) {
  try {
    // Total sales = sum of total_amount for all non-cancelled orders
    const [salesRows] = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) AS total_sales FROM orders WHERE status != 'Cancelled'"
    );

    // Total number of orders
    const [orderCountRows] = await pool.query("SELECT COUNT(*) AS total_orders FROM orders");

    // Pending orders count
    const [pendingRows] = await pool.query(
      "SELECT COUNT(*) AS pending_orders FROM orders WHERE status = 'Pending'"
    );

    // Total customers (role = customer)
    const [customerRows] = await pool.query(
      "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'"
    );

    // Active users = customers who have placed at least one order
    const [activeRows] = await pool.query(
      "SELECT COUNT(DISTINCT user_id) AS active_users FROM orders"
    );

    // Total products
    const [productRows] = await pool.query("SELECT COUNT(*) AS total_products FROM products");

    // Low stock products
    const [lowStockRows] = await pool.query(
      "SELECT COUNT(*) AS low_stock_products FROM products WHERE stock < ?",
      [LOW_STOCK_THRESHOLD]
    );

    // Recent sales trend (last 7 days) - useful for a simple chart
    const [salesTrend] = await pool.query(
      `SELECT DATE(created_at) AS date, COALESCE(SUM(total_amount), 0) AS total
       FROM orders
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND status != 'Cancelled'
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    );

    // Orders grouped by status - useful for a simple chart
    const [ordersByStatus] = await pool.query(
      "SELECT status, COUNT(*) AS count FROM orders GROUP BY status"
    );

    return res.status(200).json({
      total_sales: parseFloat(salesRows[0].total_sales),
      total_orders: orderCountRows[0].total_orders,
      pending_orders: pendingRows[0].pending_orders,
      total_customers: customerRows[0].total_customers,
      active_users: activeRows[0].active_users,
      total_products: productRows[0].total_products,
      low_stock_products: lowStockRows[0].low_stock_products,
      sales_trend: salesTrend,
      orders_by_status: ordersByStatus,
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    return res.status(500).json({ message: "Server error while fetching analytics." });
  }
}

module.exports = { getAnalytics };
