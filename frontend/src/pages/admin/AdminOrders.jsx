// src/pages/admin/AdminOrders.jsx
import React, { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const STATUS_OPTIONS = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchOrders() {
    try {
      setLoading(true);
      const res = await getAllOrders();
      setOrders(res.data.orders);
    } catch (err) {
      setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    try {
      setUpdatingId(orderId);
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
      );
    } catch (err) {
      setError("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // Filter orders using array filter() based on search term
  const filteredOrders = orders.filter(
    (order) =>
      order.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      String(order.id).includes(search)
  );

  if (loading) return <Loading message="Loading orders..." />;

  return (
    <div>
      <h1>Order Management</h1>
      <ErrorMessage message={error} />

      <input
        type="text"
        className="search-input"
        placeholder="Search by order ID, customer name, or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filteredOrders.length === 0 ? (
        <EmptyState message="No orders found." icon="📦" />
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <React.Fragment key={order.id}>
                  <tr>
                    <td>#{order.id}</td>
                    <td>
                      {order.customer_name}
                      <br />
                      <small>{order.customer_email}</small>
                    </td>
                    <td>${parseFloat(order.total_amount).toFixed(2)}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        disabled={updatingId === order.id}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-outline btn-small"
                        onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                      >
                        {expandedId === order.id ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>
                  {expandedId === order.id && (
                    <tr>
                      <td colSpan="6" className="order-details-row">
                        <strong>Shipping:</strong> {order.shipping_name}, {order.shipping_phone},{" "}
                        {order.shipping_address}
                        {order.notes && (
                          <>
                            <br />
                            <strong>Notes:</strong> {order.notes}
                          </>
                        )}
                        <br />
                        <strong>Items:</strong>
                        <ul>
                          {order.items.map((item) => (
                            <li key={item.id}>
                              {item.product_name} x {item.quantity} — ${(item.price * item.quantity).toFixed(2)}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
