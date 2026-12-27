
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminDashboard } from "../services/adminService";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setError("");

        const data = await getAdminDashboard();

        if (isMounted) {
          setDashboard(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load admin dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const refreshDashboard = () => {
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  const formatCurrency = (amount = 0) =>
    `Rs. ${Number(amount).toLocaleString("en-PK")}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <section className="dashboard-page">
        <p className="dashboard-loading">Loading dashboard...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-error">
          <p>{error}</p>
          <button onClick={refreshDashboard}>Try Again</button>
        </div>
      </section>
    );
  }

  if (!dashboard) return null;

  const { stats, orderStatuses, recentOrders } = dashboard;

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "📦",
      color: "blue",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: "👥",
      color: "purple",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: "🛍️",
      color: "orange",
    },
    {
      title: "Paid Revenue",
      value: formatCurrency(stats.paidRevenue),
      icon: "💰",
      color: "green",
    },
    {
      title: "Order Value",
      value: formatCurrency(stats.orderValue),
      icon: "📊",
      color: "cyan",
    },
    {
      title: "Low Stock Products",
      value: stats.lowStockProducts,
      icon: "⚠️",
      color: "red",
    },
  ];

  const statusItems = [
    ["Processing", orderStatuses.Processing],
    ["Confirmed", orderStatuses.Confirmed],
    ["Shipped", orderStatuses.Shipped],
    ["Delivered", orderStatuses.Delivered],
    ["Cancelled", orderStatuses.Cancelled],
  ];

  return (
    <main className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">SHOPSPHERE ADMINISTRATION</p>
          <h1>Admin Dashboard</h1>
          <p>Manage your store and monitor its performance.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={refreshDashboard}
          disabled={loading}
        >
          ↻ Refresh Data
        </button>
      </div>

      <section className="dashboard-stats">
        {statCards.map((card) => (
          <article
            className={`dashboard-stat-card ${card.color}`}
            key={card.title}
          >
            <div className="dashboard-stat-top">
              <span>{card.title}</span>
              <span className="dashboard-stat-icon">{card.icon}</span>
            </div>
            <h2>{card.value}</h2>
          </article>
        ))}
      </section>

      <section className="dashboard-content-grid">
        <article className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Order Overview</h2>
              <p>Current order status breakdown</p>
            </div>
            <span className="dashboard-panel-icon">📈</span>
          </div>

          <div className="dashboard-status-list">
            {statusItems.map(([status, count]) => (
              <div className="dashboard-status-item" key={status}>
                <div className="dashboard-status-info">
                  <span className={`status-dot ${status.toLowerCase()}`} />
                  <span>{status}</span>
                </div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-quick-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your store</p>
            </div>
            <span className="dashboard-panel-icon">⚡</span>
          </div>

          <div className="dashboard-quick-links">
            <Link to="/admin/products">
              <span>📦</span>
              <div>
                <strong>Manage Products</strong>
                <small>Add, edit and delete products</small>
              </div>
              <span className="quick-arrow">→</span>
            </Link>

            <Link to="/admin/orders">
              <span>🛒</span>
              <div>
                <strong>Manage Orders</strong>
                <small>View and update customer orders</small>
              </div>
              <span className="quick-arrow">→</span>
            </Link>

            <Link to="/admin/categories">
              <span>🗂️</span>
              <div>
                <strong>Manage Categories</strong>
                <small>Organize store categories</small>
              </div>
              <span className="quick-arrow">→</span>
            </Link>
          </div>
        </article>
      </section>

      <section className="dashboard-panel dashboard-recent-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>Your latest customer orders</p>
          </div>
          <Link to="/admin/orders" className="dashboard-view-all">
            View All →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="dashboard-empty">No orders found yet.</p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>#{order._id.slice(-7).toUpperCase()}</td>
                    <td>
                      <strong>{order.user?.name || "Unknown"}</strong>
                      <small className="dashboard-customer-email">
                        {order.user?.email || "N/A"}
                      </small>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <span className="dashboard-payment">
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`dashboard-order-status ${order.orderStatus
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/orders/${order._id}`}
                        className="dashboard-details-link"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
