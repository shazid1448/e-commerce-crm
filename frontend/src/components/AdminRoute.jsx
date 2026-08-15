// src/components/AdminRoute.jsx
// Wraps CRM/admin pages. Only users with role "admin" may access.
// Customers attempting to access are redirected to an Unauthorized page.

import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Loading from "./Loading";

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useContext(AuthContext);

  if (loading) return <Loading message="Checking authentication..." />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default AdminRoute;
