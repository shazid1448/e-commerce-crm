// src/components/Navbar.jsx
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";

function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const navigate = useNavigate();

  // Event handler example: onClick
  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🛍️ ShopCRM
        </Link>

        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>

          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/orders">My Orders</Link>
              <Link to="/support">Support</Link>
            </>
          )}

          {isAdmin && <Link to="/admin">Admin Dashboard</Link>}

          <Link to="/cart" className="navbar-cart">
            🛒 Cart {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="navbar-user">
              <span className="navbar-username">Hi, {user.name.split(" ")[0]}</span>
              <button className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/login" className="btn btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
