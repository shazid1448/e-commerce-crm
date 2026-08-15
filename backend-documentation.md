# Backend Documentation — ShopCRM

## 1. Node.js and Express Integration

The backend is a Node.js application built on Express.js. It exposes a REST
API that the React frontend talks to over HTTP. The general shape of every
request is:

```
React frontend
      │  (fetch/axios HTTP request)
      ▼
Express route            (routes/*.js — matches URL + HTTP method)
      │
      ▼
Middleware (if any)      (authMiddleware verifies JWT, adminMiddleware checks role)
      │
      ▼
Controller               (controllers/*.js — validates input, runs business logic)
      │
      ▼
MySQL database            (via the mysql2 connection pool in config/db.js)
      │
      ▼
Controller                (formats the result into a JSON response)
      │
      ▼
Express response          (res.status(...).json(...))
      │
      ▼
React frontend             (axios receives the response, updates state, re-renders UI)
```

**Architecture layers:**

- **`server.js`** — wires everything together: middleware (`cors`,
  `express.json()`), mounts every route module under `/api/...`, and starts
  the HTTP server.
- **`config/db.js`** — creates a single reusable MySQL connection pool
  (`mysql2/promise`) shared by every controller.
- **`routes/`** — one file per resource. Each route maps an HTTP
  method + path to a controller function, and declares which middleware
  (if any) must run first.
- **`middleware/`** — `authMiddleware.js` verifies the JWT sent in the
  `Authorization` header and attaches the decoded user to `req.user`.
  `adminMiddleware.js` runs after it and rejects the request unless
  `req.user.role === "admin"`.
- **`controllers/`** — all actual business logic and SQL queries. Routes
  stay thin; controllers do the work.

This layered structure means adding a new feature (say, product reviews)
would mean: add a table to `database.sql`, add a controller, add a route
file, and mount it in `server.js` — without touching existing code.

---

## 2. Request / Response Flow Examples

Exactly two complete flows are documented below, as required.

---

### Flow 1 — User Login

**Goal:** A registered user submits their email and password and receives a
JWT token that authenticates all of their future requests.

**Step-by-step:**

1. On `Login.jsx`, the email and password inputs are controlled React state
   (`useState`), updated via `onChange`.
2. The user clicks "Login," triggering the form's `onSubmit` event
   (`handleSubmit`).
3. The frontend calls `login(email, password)` from `AuthContext`, which
   calls `loginUser({ email, password })` in `authService.js`.
4. Axios sends the request:

   ```
   POST http://localhost:5000/api/auth/login
   Content-Type: application/json

   {
     "email": "rahim@example.com",
     "password": "Customer@123"
   }
   ```

5. Express routes this to `authController.login` (via `routes/authRoutes.js`,
   this route has no auth middleware — you must be able to log in while
   logged out).
6. **Authentication controller validates input** — checks that both
   `email` and `password` were provided.
7. **Database query checks the user** —
   `SELECT * FROM users WHERE email = ?` using a parameterized query
   (prevents SQL injection).
8. If no user is found, respond `401 Unauthorized` with
   `{ "message": "Invalid email or password." }`.
9. **bcrypt verifies the password** — `bcrypt.compare(password, user.password)`
   compares the submitted password against the stored bcrypt hash. Plain-text
   passwords are never stored or compared directly.
10. **JWT token is generated** —
    `jwt.sign({ id, name, email, role }, JWT_SECRET, { expiresIn: "7d" })`.
11. Express sends the response:

    ```json
    {
      "message": "Login successful.",
      "token": "eyJhbGciOiJIUzI1NiIs...",
      "user": {
        "id": 2,
        "name": "Rahim Ahmed",
        "email": "rahim@example.com",
        "role": "customer",
        "phone": "01711111111",
        "address": "12 Green Road, Dhaka"
      }
    }
    ```

12. React (`AuthContext.login`) receives the response, stores the token and
    user in `localStorage`, and calls `setUser(loggedInUser)`.
13. **User authentication state is updated** — every component reading
    `AuthContext` (Navbar, ProtectedRoute, AdminRoute) instantly re-renders
    with the new logged-in state.
14. **User is redirected** — `Login.jsx` checks `loggedInUser.role`: admins
    are sent to `/admin`, everyone else to `/`.

From this point on, `services/api.js`'s Axios interceptor automatically
attaches `Authorization: Bearer <token>` to every future request.

---

### Flow 2 — Place Order (Checkout)

**Goal:** A logged-in customer converts their cart into a real order, saved
in MySQL, with stock correctly reduced.

**Step-by-step:**

1. On `Checkout.jsx`, the shipping form (name, phone, address, notes) is a
   controlled form backed by `formData` state.
2. The user clicks "Place Order," firing the form's `onSubmit`
   (`handlePlaceOrder`). **React validates the checkout form** — it checks
   that shipping name/phone/address are filled in and that the cart isn't
   empty before sending anything to the server.
3. The frontend builds a request body from the `CartContext` cart array and
   calls `placeOrder(orderPayload)`:

   ```
   POST http://localhost:5000/api/orders
   Content-Type: application/json
   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

   {
     "items": [
       { "product_id": 1, "quantity": 1 },
       { "product_id": 6, "quantity": 2 }
     ],
     "shipping_name": "Rahim Ahmed",
     "shipping_phone": "01711111111",
     "shipping_address": "12 Green Road, Dhaka",
     "notes": "Please deliver in the evening."
   }
   ```

4. Express routes this to `orderController.createOrder`
   (`routes/orderRoutes.js`), which runs `authMiddleware` first.
5. **Authentication middleware verifies the JWT** — `authMiddleware`
   decodes and validates the token; if it's missing/invalid/expired, it
   responds `401 Unauthorized` immediately and the controller never runs.
   The decoded `{ id, role }` is attached to `req.user`.
6. **Order controller validates the order** — confirms `items` is a
   non-empty array and that shipping fields were provided.
7. A MySQL **transaction** begins (`connection.beginTransaction()`) so that
   order creation, order items, and stock updates either all succeed or all
   roll back together.
8. **Backend checks product stock** — for each cart item, it runs
   `SELECT * FROM products WHERE id = ? FOR UPDATE` (locks the row) and
   confirms `product.stock >= item.quantity`. If any item is out of stock,
   the transaction is rolled back and a `400 Bad Request` is returned
   naming the specific product.
9. **Backend calculates/validates the total** server-side from the actual
   database prices (`price * quantity` for every item) — it never trusts a
   total sent from the frontend.
10. **Order is inserted into MySQL** —
    `INSERT INTO orders (user_id, total_amount, shipping_name, ...) VALUES (...)`
    with `status` defaulting to `'Pending'`.
11. **Order items are inserted** — one `INSERT INTO order_items (...)` row
    per cart item, linked to the new `order_id`.
12. **Product stock is reduced** — for each item,
    `UPDATE products SET stock = stock - ? WHERE id = ?`.
13. The transaction is committed (`connection.commit()`).
14. **Backend sends a success response**:

    ```json
    {
      "message": "Order placed successfully.",
      "order": {
        "id": 15,
        "total_amount": "78.73",
        "status": "Pending"
      }
    }
    ```

15. **React receives the response** in `Checkout.jsx`'s `try` block.
16. **Cart is cleared** — `clearCart()` from `CartContext` empties the cart
    state (and its `localStorage` mirror).
17. **User is redirected to Order History** —
    `navigate("/orders", { state: { orderSuccess: true } })`, where
    `Orders.jsx` fetches `GET /api/orders/my-orders` and shows the new order,
    including a "your order was placed successfully" banner.

If any step in the backend fails (out of stock, invalid product, database
error), the transaction is rolled back so the database is never left in a
half-updated state — no order without items, no reduced stock without a
matching order.
