// src/pages/admin/AdminLayout.jsx
// Shared layout for all Admin/CRM pages: a sidebar for navigation plus
// the page content on the right. Uses NavLink so the active route is highlighted.

import { NavLink } from "react-router-dom";

const links = [
  { to: "/admin", label: "📊 Dashboard", end: true },
  { to: "/admin/products", label: "📦 Products / Inventory" },
  { to: "/admin/orders", label: "🧾 Orders" },
  { to: "/admin/customers", label: "👥 Customers" },
  { to: "/admin/tickets", label: "🎫 Support Tickets" },
];

function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h3>CRM Admin</h3>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            {link.label}
          </NavLink>
        ))}
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}

export default AdminLayout;
