-- ============================================================
-- database.sql
-- Full-Stack E-Commerce & CRM Application
-- Import this file directly into phpMyAdmin (or run via MySQL CLI)
-- ============================================================

-- 1. Create the database
CREATE DATABASE IF NOT EXISTS ecommerce_crm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ecommerce_crm;

-- ============================================================
-- 2. Create Tables
-- ============================================================

-- ---------- users ----------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ---------- products ----------
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  image_url VARCHAR(500),
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_products_category (category),
  INDEX idx_products_name (name)
) ENGINE=InnoDB;

-- ---------- orders ----------
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  shipping_name VARCHAR(150) NOT NULL,
  shipping_phone VARCHAR(30) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  notes VARCHAR(500),
  status ENUM('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB;

-- ---------- order_items ----------
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  INDEX idx_order_items_order (order_id),
  INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB;

-- ---------- support_tickets ----------
CREATE TABLE IF NOT EXISTS support_tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('Open', 'In Progress', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
  admin_reply TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_tickets_user (user_id),
  INDEX idx_tickets_status (status)
) ENGINE=InnoDB;

-- ============================================================
-- 3. Sample / Seed Data
-- ============================================================

-- Admin account
-- Demo login: admin@example.com / Admin@123
-- (password below is a bcrypt hash of "Admin@123")
INSERT INTO users (name, email, password, phone, address, role) VALUES
('Site Administrator', 'admin@example.com', '$2a$10$1jkZqMw5eoKJcTfBc5RuzuWKu.XXydZRZktTc08kuZKde3slQEmlO', '01700000000', 'Head Office, Dhaka', 'admin');

-- Sample customers
-- All demo customers use password: Customer@123
INSERT INTO users (name, email, password, phone, address, role) VALUES
('Rahim Ahmed', 'rahim@example.com', '$2a$10$86g4xbfXxD0mjiN2RINeE.Dp9oJXHLkGUFmrPiAhAgYqz5V7QTwWm', '01711111111', '12 Green Road, Dhaka', 'customer'),
('Karim Hasan', 'karim@example.com', '$2a$10$86g4xbfXxD0mjiN2RINeE.Dp9oJXHLkGUFmrPiAhAgYqz5V7QTwWm', '01722222222', '45 Lake View, Chittagong', 'customer'),
('Fatima Noor', 'fatima@example.com', '$2a$10$86g4xbfXxD0mjiN2RINeE.Dp9oJXHLkGUFmrPiAhAgYqz5V7QTwWm', '01733333333', '7 Hill Street, Sylhet', 'customer');

-- Sample products
INSERT INTO products (name, description, price, category, image_url, stock) VALUES
('Wireless Bluetooth Headphones', 'Over-ear headphones with noise cancellation and 30-hour battery life.', 59.99, 'Electronics', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 25),
('Smartphone Stand', 'Adjustable aluminum stand compatible with most phones and tablets.', 14.99, 'Accessories', 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=500', 40),
('Mechanical Keyboard', 'RGB backlit mechanical keyboard with blue switches.', 79.99, 'Electronics', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500', 15),
('Cotton T-Shirt', 'Comfortable 100% cotton crew neck t-shirt, unisex fit.', 12.50, 'Clothing', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 60),
('Running Shoes', 'Lightweight breathable running shoes for daily training.', 45.00, 'Footwear', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', 4),
('Stainless Steel Water Bottle', 'Insulated 750ml bottle that keeps drinks cold for 24 hours.', 18.75, 'Home & Kitchen', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500', 50),
('Yoga Mat', 'Non-slip 6mm thick yoga mat with carrying strap.', 22.00, 'Sports', 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=500', 30),
('LED Desk Lamp', 'Touch-control desk lamp with 3 brightness levels.', 27.99, 'Home & Kitchen', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500', 3),
('Backpack', 'Water-resistant 20L backpack with laptop compartment.', 34.99, 'Accessories', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500', 18),
('Coffee Mug', 'Ceramic 350ml coffee mug, dishwasher safe.', 8.99, 'Home & Kitchen', 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500', 2),
('Wireless Mouse', 'Ergonomic wireless mouse with adjustable DPI.', 16.49, 'Electronics', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500', 35),
('Denim Jacket', 'Classic fit denim jacket for all seasons.', 39.99, 'Clothing', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500', 12);

-- Sample orders (placed by Rahim Ahmed, user id 2)
INSERT INTO orders (user_id, total_amount, shipping_name, shipping_phone, shipping_address, notes, status) VALUES
(2, 74.98, 'Rahim Ahmed', '01711111111', '12 Green Road, Dhaka', 'Please deliver in the evening.', 'Delivered'),
(2, 18.75, 'Rahim Ahmed', '01711111111', '12 Green Road, Dhaka', '', 'Pending');

-- Sample order items for order 1 (Wireless Bluetooth Headphones + Smartphone Stand)
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(1, 1, 1, 59.99),
(1, 2, 1, 14.99);

-- Sample order items for order 2 (Stainless Steel Water Bottle)
INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
(2, 6, 1, 18.75);

-- Sample support tickets
INSERT INTO support_tickets (user_id, subject, message, status, admin_reply) VALUES
(2, 'Delayed delivery', 'My order was supposed to arrive yesterday but I have not received it yet.', 'Resolved', 'Sorry for the delay! Your package has been delivered as of today.'),
(3, 'Wrong item received', 'I ordered a mechanical keyboard but received a mouse instead.', 'Open', NULL);

-- ============================================================
-- End of database.sql
-- ============================================================
