import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ color: '#fff', marginBottom: 12 }}>
              <span className="brand-dot" style={{ background: '#f97316' }}><ShoppingBag size={18} /></span>
              <span>OmniMarket</span>
            </div>
            <p style={{ fontSize: '0.9rem', maxWidth: 320 }}>
              One unified platform for everyday product shopping and fresh restaurant food delivery with Cash on Delivery.
            </p>
          </div>
          <div>
            <h4>Shop &amp; Order</h4>
            <ul className="footer-links">
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/restaurants">Restaurants</Link></li>
              <li><Link to="/menu">Food Menu</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul className="footer-links">
              <li><Link to="/profile">My Profile</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul className="footer-links">
              <li>Cash on Delivery / Pay Later</li>
              <li>support@omnimarket.local</li>
              <li>Mon – Sun, 8:00 AM – 10:00 PM</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} OmniMarket. Built with React, Django &amp; MySQL.</span>
          <span>Secure JWT Auth • Separate Product &amp; Food Order Tracking</span>
        </div>
      </div>
    </footer>
  );
}
