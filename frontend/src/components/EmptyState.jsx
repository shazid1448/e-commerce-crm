// src/components/EmptyState.jsx
// Reusable "nothing here" message used across the app.
function EmptyState({ message = "Nothing found.", icon = "📭" }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <p>{message}</p>
    </div>
  );
}

export default EmptyState;
