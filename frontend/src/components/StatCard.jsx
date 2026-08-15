// src/components/StatCard.jsx
// Reusable statistic card for the Admin Analytics Dashboard.
function StatCard({ label, value, icon, accent }) {
  return (
    <div className={`stat-card ${accent ? `stat-card-${accent}` : ""}`}>
      <div className="stat-card-icon">{icon}</div>
      <div>
        <p className="stat-card-value">{value}</p>
        <p className="stat-card-label">{label}</p>
      </div>
    </div>
  );
}

export default StatCard;
