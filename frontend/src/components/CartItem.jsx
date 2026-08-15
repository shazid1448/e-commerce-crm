// src/components/CartItem.jsx
import { useContext } from "react";
import { CartContext } from "../context/CartContext";

function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useContext(CartContext);

  const subtotal = item.price * item.quantity;

  function handleIncrease() {
    updateQuantity(item.id, item.quantity + 1);
  }

  function handleDecrease() {
    updateQuantity(item.id, item.quantity - 1);
  }

  function handleRemove() {
    removeFromCart(item.id);
  }

  return (
    <div className="cart-item">
      <img
        src={item.image_url || "https://via.placeholder.com/80"}
        alt={item.name}
        className="cart-item-image"
      />
      <div className="cart-item-details">
        <h4>{item.name}</h4>
        <p className="cart-item-price">${parseFloat(item.price).toFixed(2)} each</p>
        {item.quantity >= item.stock && (
          <p className="cart-item-warning">Max stock reached ({item.stock} available)</p>
        )}
      </div>

      <div className="cart-item-quantity">
        <button className="qty-btn" onClick={handleDecrease} disabled={item.quantity <= 1}>
          -
        </button>
        <span>{item.quantity}</span>
        <button className="qty-btn" onClick={handleIncrease} disabled={item.quantity >= item.stock}>
          +
        </button>
      </div>

      <div className="cart-item-subtotal">${subtotal.toFixed(2)}</div>

      <button className="btn btn-danger btn-small" onClick={handleRemove}>
        Remove
      </button>
    </div>
  );
}

export default CartItem;
