// src/pages/admin/AdminCustomers.jsx
// Lets admins view all registered customers, search them, and drill into
// a single customer's profile and full order history.

import { useEffect, useState } from "react";
import { getAllCustomers, getCustomerById } from "../../services/adminService";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    async function fetchCustomers() {
      try {
        setLoading(true);
        const params = search ? { search } : {};
        const res = await getAllCustomers(params);
        setCustomers(res.data.customers);
      } catch (err) {
        setError("Could not load customers.");
      } finally {
        setLoading(false);
      }
    }
    const timer = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timer);
  }, [search]);

  async function viewCustomer(id) {
    try {
      setDetailLoading(true);
      const res = await getCustomerById(id);
      setSelected(res.data.customer);
    } catch (err) {
      setError("Could not load customer details.");
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1>Customer Profiles</h1>
      </div>

      <input
        type="text"
        className="search-input"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <ErrorMessage message={error} />

      {loading && <Loading message="Loading customers..." />}

      {!loading && customers.length === 0 && (
        <EmptyState message="No customers found." icon="👥" />
      )}

      {!loading && customers.length > 0 && (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th># Orders</th>
                <th>Total Spent</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td>{c.order_count}</td>
                  <td>${parseFloat(c.total_spent).toFixed(2)}</td>
                  <td>
                    <button className="btn btn-outline btn-small" onClick={() => viewCustomer(c.id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>{selected.name}</h3>
            <p className="text-muted">{selected.email} &middot; {selected.phone}</p>
            <p className="text-muted">{selected.address}</p>
            <p className="text-muted">
              Registered: {new Date(selected.created_at).toLocaleDateString()}
            </p>

            <h4 className="mt-2">Purchase History</h4>
            {detailLoading && <Loading message="Loading history..." />}
            {!detailLoading && selected.orders.length === 0 && (
              <EmptyState message="This customer has no orders yet." icon="📦" />
            )}
            {!detailLoading &&
              selected.orders.map((order) => (
                <div key={order.id} className="order-summary-row">
                  <span>Order #{order.id} ({order.status})</span>
                  <span>${parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
              ))}

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCustomers;
