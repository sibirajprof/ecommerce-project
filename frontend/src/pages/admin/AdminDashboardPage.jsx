import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { formatINR } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    orderService.getAdminStats().then(({ data }) => setStats(data)).catch(() => {});
  }, []);

  if (!stats) return <Loader text="Loading dashboard analytics..." />;

  const cards = [
    { label: 'Total Users', value: stats.total_users },
    { label: 'Total Products', value: stats.total_products },
    { label: 'Restaurants', value: stats.total_restaurants },
    { label: 'Food Items', value: stats.total_food_items },
    { label: 'Total Orders', value: stats.total_orders },
    { label: 'Product Orders', value: stats.product_orders },
    { label: 'Restaurant Orders', value: stats.restaurant_orders },
  ];

  return (
    <div>
      <h1 className="section-title" style={{ marginBottom: 20 }}>Dashboard Overview</h1>
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {cards.map((c) => (
          <div key={c.label} className="stat-card">
            <div className="stat-label">{c.label}</div>
            <div className="stat-value">{c.value}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: 14 }}>Recent Orders</h3>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_orders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.order_number}</strong></td>
                <td><span className={`badge ${o.order_type === 'product' ? 'badge-navy' : 'badge-orange'}`}>{o.order_type_display}</span></td>
                <td>{o.customer_name}</td>
                <td><StatusBadge status={o.status} label={o.status_display} /></td>
                <td><strong>{formatINR(o.total_amount)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
