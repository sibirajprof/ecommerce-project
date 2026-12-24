import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  LayoutDashboard,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-dot"><ShoppingBag size={18} /></span>
          <span>OmniMarket</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/products" className="nav-link">Products</NavLink>
          <NavLink to="/restaurants" className="nav-link">Restaurants</NavLink>
          <NavLink to="/menu" className="nav-link">Food Menu</NavLink>
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-btn" aria-label="Shopping Cart">
            <ShoppingCart size={18} />
            {cart.total_items > 0 && <span className="cart-badge">{cart.total_items}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="dropdown">
              <button className="btn btn-outline btn-sm" onClick={() => setMenuOpen((o) => !o)}>
                <User size={16} />
                <span>{user?.first_name || user?.username}</span>
              </button>
              {menuOpen && (
                <div className="dropdown-menu" onMouseLeave={() => setMenuOpen(false)}>
                  <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    <User size={16} /> Profile
                  </Link>
                  <Link to="/orders" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    <Package size={16} /> My Orders
                  </Link>
                  {isAdmin && (
                    <Link to="/admin-dashboard" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={16} /> Admin Dashboard
                    </Link>
                  )}
                  <button className="dropdown-item" onClick={handleLogout}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-accent btn-sm">Register</Link>
            </div>
          )}

          <button className="mobile-toggle" onClick={() => setMobileOpen((o) => !o)} aria-label="Toggle Menu">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)}>Products</Link>
          <Link to="/restaurants" onClick={() => setMobileOpen(false)}>Restaurants</Link>
          <Link to="/menu" onClick={() => setMobileOpen(false)}>Food Menu</Link>
          {isAuthenticated && <Link to="/orders" onClick={() => setMobileOpen(false)}>My Orders</Link>}
          {isAuthenticated && <Link to="/profile" onClick={() => setMobileOpen(false)}>Profile</Link>}
          {isAdmin && <Link to="/admin-dashboard" onClick={() => setMobileOpen(false)}>Admin Dashboard</Link>}
          {isAuthenticated && (
            <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
          )}
        </div>
      )}
    </header>
  );
}
