// src/pages/admin/AdminTickets.jsx
// Lets admins view every customer's support tickets, reply, and change status.

import { useEffect, useState } from "react";
import { getAllTickets, updateTicket } from "../../services/ticketService";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import EmptyState from "../../components/EmptyState";

const STATUS_OPTIONS = ["Open", "In Progress", "Resolved", "Closed"];

function AdminTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("Open");
  const [saving, setSaving] = useState(false);

  async function fetchTickets() {
    try {
      setLoading(true);
      const res = await getAllTickets();
      setTickets(res.data.tickets);
    } catch (err) {
      setError("Could not load support tickets.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();
  }, []);

  function openTicket(ticket) {
    setActiveId(ticket.id);
    setReplyDraft(ticket.admin_reply || "");
    setStatusDraft(ticket.status);
  }

  async function handleSave(ticketId) {
    try {
      setSaving(true);
      await updateTicket(ticketId, { status: statusDraft, admin_reply: replyDraft });
      setActiveId(null);
      fetchTickets();
    } catch (err) {
      setError("Failed to update ticket.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading message="Loading support tickets..." />;

  return (
    <div>
      <div className="admin-page-header">
        <h1>Support Tickets</h1>
      </div>

      <ErrorMessage message={error} />

      {tickets.length === 0 ? (
        <EmptyState message="No support tickets found." icon="🎫" />
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Created</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    {ticket.customer_name}
                    <br />
                    <small className="text-muted">{ticket.customer_email}</small>
                  </td>
                  <td>{ticket.subject}</td>
                  <td>
                    <span className={`status-badge status-${ticket.status.toLowerCase().replace(" ", "")}`}>
                      {ticket.status}
                    </span>
                  </td>
                  <td>{new Date(ticket.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-outline btn-small" onClick={() => openTicket(ticket)}>
                      Reply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeId && (
        <div className="modal-overlay" onClick={() => setActiveId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Reply to Ticket</h3>
            {(() => {
              const ticket = tickets.find((t) => t.id === activeId);
              if (!ticket) return null;
              return (
                <>
                  <p className="text-muted"><strong>{ticket.subject}</strong></p>
                  <p>{ticket.message}</p>
                </>
              );
            })()}

            <label>Status</label>
            <select
              className="status-select"
              value={statusDraft}
              onChange={(e) => setStatusDraft(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <label>Admin Reply</label>
            <textarea
              rows="4"
              value={replyDraft}
              onChange={(e) => setReplyDraft(e.target.value)}
              placeholder="Type your reply to the customer..."
            ></textarea>

            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setActiveId(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={() => handleSave(activeId)} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTickets;
