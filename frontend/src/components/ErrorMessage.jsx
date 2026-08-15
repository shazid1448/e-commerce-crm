// src/components/ErrorMessage.jsx
// Reusable error banner. Never shows raw server errors - only friendly text.
function ErrorMessage({ message }) {
  if (!message) return null;
  return <div className="error-message">⚠️ {message}</div>;
}

export default ErrorMessage;
