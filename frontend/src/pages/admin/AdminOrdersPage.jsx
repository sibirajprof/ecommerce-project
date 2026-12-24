import { useEffect, useState } from 'react';
import { orderService } from '../../services/orderService';
import { formatINR, unwrapList } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrdersPage() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filterType, setFilterType] = useState('');

  const load = () => {
    const params = filterType ? { order_type: filterType } : {};
    orderService.listAllOrders(params).then(({ data }) => setOrders(unwrapList(data)));
  };

  useEffect(() => { load(); }, [filterType]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      addToast('Order status updated.', 'success');
      load();
    } catch {
      addToast('Failed to update status.', 'error');
    }
  };

  return (
    <div>
      <div className="row-between" style={{ marginBottom: 20 }}>
        <h1 className="section-title">Order Management</h1>
        <select className="form-select" style={{ width: 200 }} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Order Types</option>
          <option value="product">Product Orders</option>
          <option value="restaurant">Restaurant Orders</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.order_number}</strong></td>
                <td><span className={`badge ${o.order_type === 'product' ? 'badge-navy' : 'badge-orange'}`}>{o.order_type_display}</span></td>
                <td>
                  <div>{o.customer_name}</div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>{o.customer_phone}</span>
                </td>
                <td>{o.items?.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}</td>
                <td><strong>{formatINR(o.total_amount)}</strong></td>
                <td><StatusBadge status={o.status} label={o.status_display} /></td>
                <td>
                  <select className="form-select" style={{ minWidth: 135, padding: '6px 10px' }} value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
