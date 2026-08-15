// src/pages/Unauthorized.jsx
import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div className="page-container centered-page">
      <h1>🚫 Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link to="/" className="btn btn-primary">
        Go Home
      </Link>
    </div>
  );
}

export default Unauthorized;
