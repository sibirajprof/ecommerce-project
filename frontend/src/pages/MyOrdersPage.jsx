import { useEffect, useState } from 'react';
import { orderService } from '../services/orderService';
import { formatINR, unwrapList } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';

export default function MyOrdersPage() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    const params = filterType ? { order_type: filterType } : {};
    orderService
      .listMyOrders(params)
      .then(({ data }) => setOrders(unwrapList(data)))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [filterType]);

  const handleCancel = async (orderId) => {
    try {
      await orderService.cancelOrder(orderId);
      addToast('Order cancelled.', 'info');
      loadOrders();
    } catch (err) {
      addToast(err.response?.data?.detail || 'Cannot cancel this order.', 'error');
    }
  };

  return (
    <div className="container page-wrapper">
      <div className="section-header">
        <div>
          <h1 className="section-title">My Orders</h1>
          <p className="section-subtitle">Track your product orders and restaurant food orders separately.</p>
        </div>
        <select className="form-select" style={{ width: 200 }} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Order Types</option>
          <option value="product">Product Orders</option>
          <option value="restaurant">Restaurant Orders</option>
        </select>
      </div>

      {loading ? <Loader text="Loading your orders..." /> : orders.length === 0 ? (
        <div className="empty-state"><h3>No orders yet</h3></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={{ padding: 20 }}>
              <div className="row-between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <strong>{order.order_number}</strong>
                  <span className={`badge ${order.order_type === 'product' ? 'badge-navy' : 'badge-orange'}`}>
                    {order.order_type_display}
                  </span>
                  {order.restaurant_name && <span className="muted">{order.restaurant_name}</span>}
                </div>
                <StatusBadge status={order.status} label={order.status_display} />
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12, marginBottom: 12 }}>
                {order.items.map((i) => (
                  <div key={i.id} className="row-between" style={{ fontSize: '0.9rem', marginBottom: 6 }}>
                    <span>{i.quantity} × {i.item_name}</span>
                    <span>{formatINR(i.line_total)}</span>
                  </div>
                ))}
              </div>

              <div className="row-between" style={{ flexWrap: 'wrap' }}>
                <span className="muted" style={{ fontSize: '0.84rem' }}>
                  Placed on {new Date(order.created_at).toLocaleString()} • COD
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <strong className="price">{formatINR(order.total_amount)}</strong>
                  {(order.status === 'pending' || order.status === 'confirmed') && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order.id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
