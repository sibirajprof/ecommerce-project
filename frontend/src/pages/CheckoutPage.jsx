import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { formatINR } from '../services/api';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    delivery_address: '',
    city: '',
    state: '',
    postal_code: '',
    notes: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        customer_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
        customer_phone: user.profile?.phone || '',
        delivery_address: user.profile?.address_line || '',
        city: user.profile?.city || '',
        state: user.profile?.state || '',
        postal_code: user.profile?.postal_code || '',
        notes: '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await orderService.createOrder(form);
      await fetchCart();
      addToast('Order placed successfully!', 'success');
      navigate('/order-confirmation', { state: { orders: data } });
    } catch (err) {
      addToast(err.response?.data?.detail || 'Failed to place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.items?.length) {
    return (
      <div className="container page-wrapper">
        <div className="empty-state"><h3>Your cart is empty</h3></div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper">
      <h1 className="section-title" style={{ marginBottom: 24 }}>Checkout</h1>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card" style={{ padding: 26 }} onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: 18 }}>Delivery Details</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-input" required value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Delivery Address</label>
            <textarea className="form-textarea" required value={form.delivery_address} onChange={(e) => setForm({ ...form, delivery_address: e.target.value })} />
          </div>
          <div className="grid-3" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Postal Code</label>
              <input className="form-input" required value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Order Notes (optional)</label>
            <input className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Delivery instructions..." />
          </div>
          <div style={{ padding: 14, background: 'var(--color-bg)', borderRadius: 10, marginBottom: 18 }}>
            <strong>Payment Method:</strong> Cash on Delivery / Pay Later
          </div>
          <button type="submit" className="btn btn-accent btn-lg" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>

        <div className="card" style={{ padding: 26 }}>
          <h3 style={{ marginBottom: 16 }}>Order Summary</h3>
          {cart.items.map((item) => (
            <div key={item.id} className="row-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <span className="muted" style={{ fontSize: '0.8rem' }}>
                  {item.item_type === 'product' ? 'Product' : item.restaurant_name} • Qty {item.quantity}
                </span>
              </div>
              <strong>{formatINR(item.line_total)}</strong>
            </div>
          ))}
          <div className="row-between" style={{ paddingTop: 16, fontSize: '1.15rem' }}>
            <strong>Subtotal</strong>
            <strong className="price">{formatINR(cart.subtotal)}</strong>
          </div>
          <p className="muted" style={{ fontSize: '0.82rem', marginTop: 10 }}>
            Final totals and delivery fees are verified on the server when your order is created.
          </p>
        </div>
      </div>
    </div>
  );
}
