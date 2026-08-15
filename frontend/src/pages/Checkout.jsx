// src/pages/Checkout.jsx
import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { placeOrder } from "../services/orderService";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

function Checkout() {
  const { cart, totalPrice, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Controlled checkout form
  const [formData, setFormData] = useState({
    shipping_name: user?.name || "",
    shipping_phone: user?.phone || "",
    shipping_address: user?.address || "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError("");

    const { shipping_name, shipping_phone, shipping_address } = formData;
    if (!shipping_name || !shipping_phone || !shipping_address) {
      setError("Please fill in all required shipping fields.");
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const orderPayload = {
      items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity })),
      ...formData,
    };

    try {
      setPlacing(true);
      await placeOrder(orderPayload);
      clearCart();
      navigate("/orders", { state: { orderSuccess: true } });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="page-container">
        <h1>Checkout</h1>
        <EmptyState message="Your cart is empty." icon="🛒" />
        <div className="center-btn">
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h3>Shipping Details</h3>
          <ErrorMessage message={error} />

          <label>Customer Name</label>
          <input type="text" name="shipping_name" value={formData.shipping_name} onChange={handleChange} required />

          <label>Phone</label>
          <input type="tel" name="shipping_phone" value={formData.shipping_phone} onChange={handleChange} required />

          <label>Shipping Address</label>
          <textarea name="shipping_address" value={formData.shipping_address} onChange={handleChange} required></textarea>

          <label>Delivery Notes (optional)</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange}></textarea>

          <button type="submit" className="btn btn-primary btn-block" disabled={placing}>
            {placing ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <div className="order-summary">
          <h3>Order Summary</h3>
          {cart.map((item) => (
            <div key={item.id} className="order-summary-row">
              <span>{item.name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="order-summary-row order-summary-total">
            <span>Total</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
