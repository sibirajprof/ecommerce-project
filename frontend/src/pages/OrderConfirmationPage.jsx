import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatINR } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const orders = state?.orders || [];

  return (
    <div className="container page-wrapper">
      <div className="card" style={{ maxWidth: 680, margin: '0 auto', padding: 36, textAlign: 'center' }}>
        <CheckCircle2 size={54} color="#16a34a" style={{ marginBottom: 14 }} />
        <h1 style={{ marginBottom: 8 }}>Order Confirmed!</h1>
        <p className="muted" style={{ marginBottom: 24 }}>
          Thank you for ordering with OmniMarket. Payment method: Cash on Delivery / Pay Later.
        </p>

        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 26 }}>
          {orders.map((order) => (
            <div key={order.id} style={{ border: '1px solid var(--color-border)', borderRadius: 12, padding: 16 }}>
              <div className="row-between" style={{ marginBottom: 8 }}>
                <strong>{order.order_number}</strong>
                <StatusBadge status={order.status} label={order.status_display} />
              </div>
              <div className="row-between muted" style={{ fontSize: '0.88rem' }}>
                <span>{order.order_type_display}{order.restaurant_name ? ` • ${order.restaurant_name}` : ''}</span>
                <strong className="price">{formatINR(order.total_amount)}</strong>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn btn-primary">View My Orders</Link>
          <Link to="/" className="btn btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
