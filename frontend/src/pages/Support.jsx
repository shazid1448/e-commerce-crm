// src/pages/Support.jsx
import { useEffect, useState } from "react";
import { createTicket, getMyTickets } from "../services/ticketService";
import TicketCard from "../components/TicketCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

function Support() {
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  async function fetchTickets() {
    try {
      setLoading(true);
      const res = await getMyTickets();
      setTickets(res.data.tickets);
    } catch (err) {
      setError("Could not load your support tickets.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!subject || !message) {
      setFormError("Please enter both a subject and a message.");
      return;
    }

    try {
      setSubmitting(true);
      await createTicket({ subject, message });
      setSubject("");
      setMessage("");
      fetchTickets();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create ticket.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <h1>Support Tickets</h1>

      <div className="support-layout">
        <form className="ticket-form" onSubmit={handleSubmit}>
          <h3>Create a New Ticket</h3>
          <ErrorMessage message={formError} />

          <label>Subject</label>
          <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} required />

          <label>Message</label>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows="5" required></textarea>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>

        <div className="ticket-list-section">
          <h3>Your Tickets</h3>

          {loading && <Loading message="Loading tickets..." />}
          <ErrorMessage message={error} />

          {!loading && !error && tickets.length === 0 && (
            <EmptyState message="No support tickets found." icon="🎫" />
          )}

          {!loading && !error && tickets.length > 0 && (
            <div className="ticket-list">
              {tickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Support;
