# React Concepts — ShopCRM

This document identifies where each of the five required React concepts is
demonstrated in the codebase and explains why it was used.

---

## 1. Components

**Where:** `frontend/src/components/` and `frontend/src/pages/`

The application is broken into small, reusable, single-purpose components
instead of one giant `App.jsx`. Examples:

- `Navbar.jsx`, `Footer.jsx` — shared layout across every page.
- `ProductCard.jsx` — renders one product; reused on the Home page, the
  Product Catalog page, and anywhere else products are listed.
- `CartItem.jsx` — renders one cart row; reused for every item in the cart.
- `OrderCard.jsx`, `TicketCard.jsx`, `StatCard.jsx` — reusable "card" UI
  used across customer and admin pages.
- `ProtectedRoute.jsx` / `AdminRoute.jsx` — wrapper components that gate
  access to certain routes based on authentication/role.
- `AdminLayout.jsx` — a shared sidebar + content layout used by every
  admin/CRM page.

**Why it helps:** Each component owns one job. `ProductCard` doesn't need to
know about the cart's internals — it just calls `addToCart()` from context.
This makes the codebase easy to navigate, test, and explain, and avoids
copy-pasting the same JSX in multiple places.

---

## 2. Events

**Where:** Throughout `pages/` and `components/`

Examples of event handling (`onClick`, `onChange`, `onSubmit`):

- `Login.jsx` / `Register.jsx` — `onSubmit={handleSubmit}` on the `<form>`,
  `onChange={(e) => setEmail(e.target.value)}` on inputs.
- `ProductCard.jsx` — `onClick={handleAddToCart}` on the "Add to Cart" button.
- `CartItem.jsx` — `onClick={handleIncrease}` / `handleDecrease` for
  quantity `+`/`-` buttons, `onClick={handleRemove}` to remove an item.
- `Products.jsx` (catalog) — `onChange` on the search box and category
  `<select>` to filter products live.
- `AdminOrders.jsx` — `onChange={(e) => handleStatusChange(order.id, e.target.value)}`
  on the status `<select>` to update an order's status.
- `AdminProducts.jsx` — `onClick` for Add/Edit/Delete buttons, `onSubmit`
  for the product form.

**Why it helps:** Events are how the UI responds to what the user actually
does. Every meaningful user action in this app — logging in, adding to cart,
searching, checking out, managing inventory — is wired through an explicit
event handler function, which keeps the logic readable and testable.

---

## 3. State

**Where:** `context/AuthContext.jsx`, `context/CartContext.jsx`, and local
`useState` in nearly every page/component.

Examples:

```jsx
const [products, setProducts] = useState([]);
const [cart, setCart] = useState([]);
const [user, setUser] = useState(null);
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(false);
```

- **`CartContext`** holds the shopping cart as state (`cart` array) shared
  across the whole app via React Context, so the Navbar cart badge, the Cart
  page, and Checkout page all stay in sync automatically when state changes.
- **`AuthContext`** holds the logged-in `user` object and derives
  `isAuthenticated` / `isAdmin` from it, which `ProtectedRoute` and
  `AdminRoute` use to guard pages.
- Local component state manages loading spinners, form field values, error
  messages, and modal visibility (e.g. `AdminProducts.jsx`'s `showForm`,
  `editingId`, `deleteTarget` state).

**Why it helps:** State is what makes the UI dynamic — instead of manually
touching the DOM, the app just updates state (e.g. `setCart(...)`) and React
re-renders whatever depends on it. Lifting cart/auth state into Context
means any component in the tree can read or update it without prop drilling.

---

## 4. List Operations

**Where:** Throughout, especially `CartContext.jsx`, `Products.jsx`,
`AdminOrders.jsx`, and every page that renders a list.

Examples:

```jsx
// map() — render a product grid
products.map((product) => <ProductCard key={product.id} product={product} />)

// filter() — client-side price filter, admin order search
products.filter((p) => parseFloat(p.price) <= parseFloat(maxPrice))
orders.filter((o) => o.customer_name.toLowerCase().includes(search.toLowerCase()))

// find() — locate an item already in the cart
prevCart.find((item) => item.id === product.id)

// reduce() — compute cart totals
cart.reduce((sum, item) => sum + item.quantity, 0)
cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
```

Also used for: rendering the orders list (`orders.map`), tickets list
(`tickets.map`), customer table rows (`customers.map`), building a dynamic
category dropdown from loaded products (`new Set(products.map(p => p.category))`),
and rendering order items inside an order (`order.items.map`).

**Why it helps:** Nearly all UI in this app is "take an array from the
backend and turn it into rows/cards." `map`, `filter`, `find`, and `reduce`
are the standard, readable way to do that without manual loops, and they
compose well with JSX.

---

## 5. Form Control

**Where:** `Login.jsx`, `Register.jsx`, `Checkout.jsx`, `Support.jsx`,
`AdminProducts.jsx` (Add/Edit Product modal).

Every form input's value is driven by React state and updated through
`onChange`, e.g.:

```jsx
<input
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  required
/>
```

`Register.jsx` and `Checkout.jsx` use a single object in state
(`formData`) with one shared `handleChange` function that updates the
correct field by `name`:

```jsx
function handleChange(e) {
  const { name, value } = e.target;
  setFormData((prev) => ({ ...prev, [name]: value }));
}
```

**Why it helps:** Controlled forms mean React always knows the current value
of every field, which makes validation (e.g. "all fields required", email
format, password length) straightforward before the request is even sent to
the backend, and lets the form be reset or pre-filled programmatically (e.g.
pre-filling the checkout form with the logged-in user's saved name/phone/address).
