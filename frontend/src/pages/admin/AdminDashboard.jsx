// src/pages/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { getAnalytics } from "../../services/adminService";
import StatCard from "../../components/StatCard";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await getAnalytics();
        setStats(res.data);
      } catch (err) {
        setError("Could not load analytics data.");
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  if (loading) return <Loading message="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!stats) return null;

  // Find the highest value in the sales trend to scale the simple bar chart
  const maxSales = Math.max(...stats.sales_trend.map((d) => parseFloat(d.total)), 1);

  return (
    <div>
      <h1>Analytics Dashboard</h1>

      <div className="stats-grid">
        <StatCard label="Total Sales" value={`$${stats.total_sales.toFixed(2)}`} icon="💰" accent="green" />
        <StatCard label="Total Orders" value={stats.total_orders} icon="📦" accent="blue" />
        <StatCard label="Total Customers" value={stats.total_customers} icon="👥" accent="purple" />
        <StatCard label="Active Users" value={stats.active_users} icon="🟢" accent="teal" />
        <StatCard label="Total Products" value={stats.total_products} icon="🛍️" accent="orange" />
        <StatCard label="Low Stock Products" value={stats.low_stock_products} icon="⚠️" accent="red" />
        <StatCard label="Pending Orders" value={stats.pending_orders} icon="⏳" accent="yellow" />
      </div>

      <div className="charts-row">
        <div className="chart-box">
          <h3>Sales - Last 7 Days</h3>
          {stats.sales_trend.length === 0 ? (
            <p className="chart-empty">No sales data yet.</p>
          ) : (
            <div className="simple-bar-chart">
              {stats.sales_trend.map((day) => (
                <div key={day.date} className="bar-column">
                  <div
                    className="bar"
                    style={{ height: `${(parseFloat(day.total) / maxSales) * 100}%` }}
                    title={`$${parseFloat(day.total).toFixed(2)}`}
                  ></div>
                  <span className="bar-label">{new Date(day.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="chart-box">
          <h3>Orders by Status</h3>
          {stats.orders_by_status.length === 0 ? (
            <p className="chart-empty">No orders yet.</p>
          ) : (
            <ul className="status-breakdown">
              {stats.orders_by_status.map((row) => (
                <li key={row.status}>
                  <span>{row.status}</span>
                  <span>{row.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
