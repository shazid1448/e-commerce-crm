# ShopCRM — Full-Stack E-Commerce & CRM Application

A university assignment project combining a customer-facing **E-Commerce store**
with an admin-facing **CRM (Customer Relationship Management) system**, built
with React (Vite), Node.js/Express, and MySQL.

---

## 1. Project Overview

ShopCRM lets customers register, browse a product catalog, manage a shopping
cart, check out, and track their orders and support tickets. Administrators
get a separate, role-protected dashboard to manage customers, orders,
inventory, support tickets, and view real-time business analytics — all
backed by a real MySQL database through a REST API.

There is **no fake data or localStorage-as-database** anywhere in this
project. Every piece of persistent data (users, products, orders, tickets)
lives in MySQL and is read/written through the Express backend.

---

## 2. Technologies Used

| Layer          | Technology                                   |
|-----------------|-----------------------------------------------|
| Frontend        | React 18 + Vite, React Router, Plain CSS      |
| HTTP Client     | Axios                                         |
| Backend         | Node.js + Express.js                          |
| Database        | MySQL (via `mysql2`)                          |
| Authentication  | JWT (`jsonwebtoken`) + `bcryptjs` password hashing |
| Dev Environment | VS Code + XAMPP / MySQL / phpMyAdmin          |

---

## 3. Features

### E-Commerce (Customer-facing)
- **Authentication** — Register, Login, Logout with hashed passwords and JWT.
- **Product Catalog** — Browse, search, filter by category/price, view details.
- **Shopping Cart** — Add/remove items, update quantity, live totals, stock limits.
- **Checkout** — Shipping form, order summary, backend transaction that
  creates the order, creates order items, and reduces stock atomically.
- **Order History** — "My Orders" page showing status, items, and totals.
- **Support Tickets** — Create tickets and track their status/replies.

### CRM (Admin-facing, role-protected)
- **Customer Profiles** — View/search all customers, see order history per customer.
- **Order Management** — View all orders, inspect items, update order status.
- **Inventory Control** — Add/Edit/Delete products, low-stock warnings.
- **Support System** — View all tickets, reply, change ticket status.
- **Analytics Dashboard** — Real-time stats (sales, orders, customers,
  products, low stock, pending orders) computed directly from MySQL — nothing
  is hard-coded.

---

## 4. Project Structure

```
ecommerce-crm/
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level pages (customer + admin/)
│   │   ├── context/          # AuthContext, CartContext (React state)
│   │   ├── services/         # Axios API call wrappers
│   │   └── styles/           # Plain CSS design system
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  # Node.js + Express API
│   ├── config/db.js          # MySQL connection pool
│   ├── controllers/          # Business logic per resource
│   ├── routes/                # Express route definitions
│   ├── middleware/            # authMiddleware, adminMiddleware
│   ├── server.js
│   └── .env.example
│
├── database.sql              # Full schema + seed data (import into phpMyAdmin)
├── README.md
├── react-concepts.md          # Explains the 5 required React concepts
└── backend-documentation.md   # Explains the Express architecture + 2 flows
```

---

## 5. Prerequisites

- **Node.js** v18+ and npm — https://nodejs.org
- **XAMPP** (or standalone MySQL Server + phpMyAdmin) — https://www.apachefriends.org
- A code editor such as **VS Code**

---

## 6. Setup Instructions

### Step 1 — Start MySQL

Open XAMPP Control Panel and start the **MySQL** module (Apache is only
needed if you want to use phpMyAdmin's web UI).

### Step 2 — Import the database

1. Open **phpMyAdmin** (usually `http://localhost/phpmyadmin`).
2. Click **Import**.
3. Choose the `database.sql` file from this project's root folder.
4. Click **Go**.

This creates the `ecommerce_crm` database, all 5 tables, and seed data
(1 admin, 3 customers, 12 products, sample orders and tickets).

### Step 3 — Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and fill in your MySQL credentials (XAMPP's default MySQL user
is `root` with an **empty** password):

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ecommerce_crm
DB_PORT=3306

JWT_SECRET=replace_this_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d

PORT=5000
```

### Step 4 — Install & run the backend

```bash
cd backend
npm install
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ Connected to MySQL database: ecommerce_crm
```

### Step 5 — Configure the frontend

```bash
cd frontend
cp .env.example .env
```

The default `.env` already points to the local backend:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 6 — Install & run the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
npm run dev
```

Visit **http://localhost:5173** in your browser.

---

## 7. Demo Login Credentials

> ⚠️ These are demo/development credentials seeded by `database.sql`.
> Do not reuse them in a real deployment.

| Role     | Email                | Password      |
|----------|-----------------------|----------------|
| Admin    | admin@example.com     | Admin@123      |
| Customer | rahim@example.com     | Customer@123   |
| Customer | karim@example.com     | Customer@123   |
| Customer | fatima@example.com    | Customer@123   |

You can also register a brand-new customer account from `/register`.

---

## 8. API Overview

Base URL: `http://localhost:5000/api`

| Method | Endpoint                          | Description                    | Auth        |
|--------|------------------------------------|---------------------------------|-------------|
| POST   | `/auth/register`                  | Register a new customer         | Public      |
| POST   | `/auth/login`                     | Log in                          | Public      |
| GET    | `/auth/me`                        | Get current user                | Token       |
| GET    | `/products`                       | List products (search/category) | Public      |
| GET    | `/products/:id`                   | Get one product                 | Public      |
| POST   | `/products`                       | Create product                  | Admin       |
| PUT    | `/products/:id`                   | Update product                  | Admin       |
| DELETE | `/products/:id`                   | Delete product                  | Admin       |
| POST   | `/orders`                         | Place an order (checkout)       | Token       |
| GET    | `/orders/my-orders`               | Customer's own orders           | Token       |
| GET    | `/orders/:id`                     | Get single order                | Token       |
| GET    | `/admin/orders`                   | All orders                      | Admin       |
| PUT    | `/admin/orders/:id/status`        | Update order status             | Admin       |
| GET    | `/admin/customers`                | All customers                   | Admin       |
| GET    | `/admin/customers/:id`            | Single customer + history       | Admin       |
| POST   | `/tickets`                        | Create support ticket           | Token       |
| GET    | `/tickets`                        | Customer's own tickets          | Token       |
| GET    | `/admin/tickets`                  | All tickets                     | Admin       |
| PUT    | `/admin/tickets/:id`               | Reply / update ticket status    | Admin       |
| GET    | `/admin/analytics`                | Dashboard statistics            | Admin       |

"Token" means the request must include `Authorization: Bearer <jwt>`.
"Admin" means the token must belong to a user with `role = "admin"`.

---

## 9. Registering & Logging In as a Customer

1. Go to `/register`.
2. Fill in Full Name, Email, Password, Phone, and Address.
3. Submit — you're automatically logged in and redirected home.
4. Browse `/products`, add items to your cart, and check out.

---

## 10. Troubleshooting

- **"Failed to connect to MySQL database"** — Confirm XAMPP's MySQL module
  is running and that `backend/.env` credentials match your local setup.
- **CORS / Network errors in the browser** — Confirm the backend is running
  on port 5000 and `frontend/.env`'s `VITE_API_BASE_URL` matches it.
- **"Route not found" on API calls** — Double check you're hitting
  `http://localhost:5000/api/...` and not just `http://localhost:5000/...`.

---

## 11. Further Documentation

- [`react-concepts.md`](./react-concepts.md) — explains the 5 required React
  concepts (Components, Events, State, List Operations, Form Control) and
  where each is demonstrated in the codebase.
- [`backend-documentation.md`](./backend-documentation.md) — explains the
  Express architecture and walks through exactly two full request/response
  flows (Login, Place Order).
