// controllers/orderController.js
// Handles order creation (checkout), customer order history, and admin order management.

const { pool } = require("../config/db");

// POST /api/orders  (customer places a new order - checkout)
async function createOrder(req, res) {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const { items, shipping_name, shipping_phone, shipping_address, notes } = req.body;

    // 1. Validate the order
    if (!items || !Array.isArray(items) || items.length === 0) {
      connection.release();
      return res.status(400).json({ message: "Your cart is empty." });
    }

    if (!shipping_name || !shipping_phone || !shipping_address) {
      connection.release();
      return res.status(400).json({ message: "Shipping name, phone, and address are required." });
    }

    // Start a transaction so that order creation, order items, and stock
    // updates either all succeed together or all fail together.
    await connection.beginTransaction();

    let totalAmount = 0;
    const validatedItems = [];

    // 2. Check product availability and calculate the verified total
    for (const item of items) {
      const [products] = await connection.query(
        "SELECT * FROM products WHERE id = ? FOR UPDATE",
        [item.product_id]
      );

      if (products.length === 0) {
        await connection.rollback();
        connection.release();
        return res.status(404).json({ message: `Product with id ${item.product_id} not found.` });
      }

      const product = products[0];

      if (item.quantity <= 0) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({ message: `Invalid quantity for ${product.name}.` });
      }

      if (product.stock < item.quantity) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          message: `Not enough stock for "${product.name}". Available: ${product.stock}.`,
        });
      }

      const itemPrice = parseFloat(product.price);
      totalAmount += itemPrice * item.quantity;

      validatedItems.push({
        product_id: product.id,
        quantity: item.quantity,
        price: itemPrice,
      });
    }

    // 3. Create the order
    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, shipping_name, shipping_phone, shipping_address, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [userId, totalAmount.toFixed(2), shipping_name, shipping_phone, shipping_address, notes || ""]
    );

    const orderId = orderResult.insertId;

    // 4. Create order items and 5. reduce product stock
    for (const item of validatedItems) {
      await connection.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product_id, item.quantity, item.price]
      );

      await connection.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    // Everything succeeded - commit the transaction
    await connection.commit();
    connection.release();

    return res.status(201).json({
      message: "Order placed successfully.",
      order: {
        id: orderId,
        total_amount: totalAmount.toFixed(2),
        status: "Pending",
      },
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("Create order error:", error);
    return res.status(500).json({ message: "Server error while placing order." });
  }
}

// GET /api/orders/my-orders  (customer views their own orders)
async function getMyOrders(req, res) {
  try {
    const userId = req.user.id;

    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    // Attach order items to each order
    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT oi.*, p.name AS product_name, p.image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    return res.status(200).json({ orders });
  } catch (error) {
    console.error("Get my orders error:", error);
    return res.status(500).json({ message: "Server error while fetching orders." });
  }
}

// GET /api/orders/:id  (customer views a single order - must be their own)
async function getOrderById(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [orders] = await pool.query("SELECT * FROM orders WHERE id = ?", [id]);
    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    const order = orders[0];

    // Customers may only view their own orders; admins may view any order
    if (req.user.role !== "admin" && order.user_id !== userId) {
      return res.status(403).json({ message: "Access denied." });
    }

    const [items] = await pool.query(
      `SELECT oi.*, p.name AS product_name, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );
    order.items = items;

    return res.status(200).json({ order });
  } catch (error) {
    console.error("Get order by id error:", error);
    return res.status(500).json({ message: "Server error while fetching order." });
  }
}

// GET /api/admin/orders  (admin views all orders)
async function getAllOrders(req, res) {
  try {
    const [orders] = await pool.query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT oi.*, p.name AS product_name
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );
      order.items = items;
    }

    return res.status(200).json({ orders });
  } catch (error) {
    console.error("Get all orders error:", error);
    return res.status(500).json({ message: "Server error while fetching orders." });
  }
}

// PUT /api/admin/orders/:id/status  (admin updates order status)
async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const [existing] = await pool.query("SELECT * FROM orders WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

    return res.status(200).json({ message: "Order status updated successfully." });
  } catch (error) {
    console.error("Update order status error:", error);
    return res.status(500).json({ message: "Server error while updating order status." });
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
