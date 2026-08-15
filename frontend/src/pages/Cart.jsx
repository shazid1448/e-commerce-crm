// src/pages/Cart.jsx
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import CartItem from "../components/CartItem";
import EmptyState from "../components/EmptyState";

function Cart() {
  const { cart, totalItems, totalPrice, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  function handleCheckout() {
    navigate("/checkout");
  }

  if (cart.length === 0) {
    return (
      <div className="page-container">
        <h1>Shopping Cart</h1>
        <EmptyState message="Your cart is empty." icon="🛒" />
        <div className="center-btn">
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Shopping Cart</h1>

      <div className="cart-list">
        {cart.map((item) => (
          <CartItem key={item.id} item={item} />
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-summary-row">
          <span>Total Items:</span>
          <span>{totalItems}</span>
        </div>
        <div className="cart-summary-row cart-summary-total">
          <span>Total Price:</span>
          <span>${totalPrice.toFixed(2)}</span>
        </div>

        <div className="cart-actions">
          <Link to="/products" className="btn btn-outline">
            Continue Shopping
          </Link>
          <button className="btn btn-danger" onClick={clearCart}>
            Clear Cart
          </button>
          <button className="btn btn-primary" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
