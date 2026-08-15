// controllers/productController.js
// Handles all product catalog and inventory operations.

const { pool } = require("../config/db");

// GET /api/products
// Supports optional query params: search, category
async function getAllProducts(req, res) {
  try {
    const { search, category } = req.query;

    let query = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (search) {
      query += " AND (name LIKE ? OR description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== "All") {
      query += " AND category = ?";
      params.push(category);
    }

    query += " ORDER BY created_at DESC";

    const [products] = await pool.query(query, params);
    return res.status(200).json({ products });
  } catch (error) {
    console.error("Get products error:", error);
    return res.status(500).json({ message: "Server error while fetching products." });
  }
}

// GET /api/products/:id
async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const [products] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);

    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json({ product: products[0] });
  } catch (error) {
    console.error("Get product by id error:", error);
    return res.status(500).json({ message: "Server error while fetching product." });
  }
}

// POST /api/products  (admin only)
async function createProduct(req, res) {
  try {
    const { name, description, price, category, image_url, stock } = req.body;

    if (!name || !price || !category || stock === undefined) {
      return res.status(400).json({ message: "Name, price, category, and stock are required." });
    }

    if (price < 0 || stock < 0) {
      return res.status(400).json({ message: "Price and stock cannot be negative." });
    }

    const [result] = await pool.query(
      "INSERT INTO products (name, description, price, category, image_url, stock) VALUES (?, ?, ?, ?, ?, ?)",
      [name, description || "", price, category, image_url || "", stock]
    );

    const [newProduct] = await pool.query("SELECT * FROM products WHERE id = ?", [result.insertId]);

    return res.status(201).json({ message: "Product created successfully.", product: newProduct[0] });
  } catch (error) {
    console.error("Create product error:", error);
    return res.status(500).json({ message: "Server error while creating product." });
  }
}

// PUT /api/products/:id  (admin only)
async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, description, price, category, image_url, stock } = req.body;

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    await pool.query(
      `UPDATE products SET
        name = ?, description = ?, price = ?, category = ?, image_url = ?, stock = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        name ?? existing[0].name,
        description ?? existing[0].description,
        price ?? existing[0].price,
        category ?? existing[0].category,
        image_url ?? existing[0].image_url,
        stock ?? existing[0].stock,
        id,
      ]
    );

    const [updated] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    return res.status(200).json({ message: "Product updated successfully.", product: updated[0] });
  } catch (error) {
    console.error("Update product error:", error);
    return res.status(500).json({ message: "Server error while updating product." });
  }
}

// DELETE /api/products/:id  (admin only)
async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    await pool.query("DELETE FROM products WHERE id = ?", [id]);
    return res.status(200).json({ message: "Product deleted successfully." });
  } catch (error) {
    console.error("Delete product error:", error);
    return res.status(500).json({ message: "Server error while deleting product." });
  }
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
