// src/pages/Orders.jsx
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getMyOrders } from "../services/orderService";
import OrderCard from "../components/OrderCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();
  const orderSuccess = location.state?.orderSuccess;

  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        const res = await getMyOrders();
        setOrders(res.data.orders);
      } catch (err) {
        setError("Could not load your orders.");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  return (
    <div className="page-container">
      <h1>My Orders</h1>

      {orderSuccess && (
        <div className="success-message">✅ Your order was placed successfully!</div>
      )}

      {loading && <Loading message="Loading your orders..." />}
      <ErrorMessage message={error} />

      {!loading && !error && orders.length === 0 && (
        <EmptyState message="You have no orders yet." icon="📦" />
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
