// src/components/OrderCard.jsx
function statusColor(status) {
  const colors = {
    Pending: "status-pending",
    Processing: "status-processing",
    Shipped: "status-shipped",
    Delivered: "status-delivered",
    Cancelled: "status-cancelled",
  };
  return colors[status] || "status-pending";
}

function OrderCard({ order }) {
  return (
    <div className="order-card">
      <div className="order-card-header">
        <div>
          <h4>Order #{order.id}</h4>
          <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
        </div>
        <span className={`status-badge ${statusColor(order.status)}`}>{order.status}</span>
      </div>

      <div className="order-card-items">
        {order.items &&
          order.items.map((item) => (
            <div key={item.id} className="order-item-row">
              <span>{item.product_name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
      </div>

      <div className="order-card-footer">
        <span>Shipping to: {order.shipping_address}</span>
        <strong>Total: ${parseFloat(order.total_amount).toFixed(2)}</strong>
      </div>
    </div>
  );
}

export default OrderCard;
