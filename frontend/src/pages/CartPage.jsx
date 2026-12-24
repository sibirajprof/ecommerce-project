import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../services/api';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cart, updateQuantity, removeItem } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="container page-wrapper">
        <div className="empty-state">
          <ShoppingCart size={44} color="#64748b" style={{ marginBottom: 12 }} />
          <h3>Sign in to view your cart</h3>
          <p className="muted" style={{ margin: '8px 0 20px' }}>Your products and restaurant dishes stay synced to your account.</p>
          <Link to="/login" className="btn btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  if (!cart.items?.length) {
    return (
      <div className="container page-wrapper">
        <div className="empty-state">
          <ShoppingCart size={44} color="#64748b" style={{ marginBottom: 12 }} />
          <h3>Your cart is empty</h3>
          <p className="muted" style={{ margin: '8px 0 20px' }}>Explore products or order fresh dishes from nearby restaurants.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
            <Link to="/restaurants" className="btn btn-accent">Order Food</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper">
      <h1 className="section-title" style={{ marginBottom: 24 }}>Shopping Cart ({cart.total_items} items)</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.8fr', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {cart.items.map((item) => (
            <div key={item.id} className="card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <span className={`badge ${item.item_type === 'product' ? 'badge-navy' : 'badge-orange'}`} style={{ marginBottom: 6 }}>
                  {item.item_type === 'product' ? 'Product' : item.restaurant_name || 'Food'}
                </span>
                <h3 style={{ fontSize: '1rem' }}>{item.name}</h3>
                <span className="muted">{formatINR(item.unit_price)} each</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                  <Minus size={14} />
                </button>
                <strong style={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</strong>
                <button className="btn btn-outline btn-sm" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                  <Plus size={14} />
                </button>
              </div>
              <strong className="price" style={{ minWidth: 92, textAlign: 'right' }}>{formatINR(item.line_total)}</strong>
              <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.id)} aria-label="Remove">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Order Summary</h3>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <span className="muted">Products Subtotal</span>
            <span>{formatINR(cart.product_subtotal)}</span>
          </div>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <span className="muted">Restaurant Subtotal</span>
            <span>{formatINR(cart.food_subtotal)}</span>
          </div>
          <div className="row-between" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 12, marginTop: 12 }}>
            <strong>Estimated Total</strong>
            <strong className="price">{formatINR(cart.subtotal)}</strong>
          </div>
          <p className="muted" style={{ fontSize: '0.8rem', margin: '10px 0 18px' }}>
            Product &amp; restaurant orders are placed as separate trackable orders. Delivery fees calculated at checkout.
          </p>
          <Link to="/checkout" className="btn btn-accent btn-lg" style={{ width: '100%' }}>
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
