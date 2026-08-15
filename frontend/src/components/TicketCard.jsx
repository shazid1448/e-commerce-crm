// src/components/TicketCard.jsx
function statusColor(status) {
  const colors = {
    Open: "status-pending",
    "In Progress": "status-processing",
    Resolved: "status-delivered",
    Closed: "status-cancelled",
  };
  return colors[status] || "status-pending";
}

function TicketCard({ ticket }) {
  return (
    <div className="ticket-card">
      <div className="ticket-card-header">
        <h4>{ticket.subject}</h4>
        <span className={`status-badge ${statusColor(ticket.status)}`}>{ticket.status}</span>
      </div>
      <p className="ticket-message">{ticket.message}</p>
      {ticket.admin_reply && (
        <div className="ticket-reply">
          <strong>Admin reply:</strong>
          <p>{ticket.admin_reply}</p>
        </div>
      )}
      <p className="ticket-date">{new Date(ticket.created_at).toLocaleString()}</p>
    </div>
  );
}

export default TicketCard;
