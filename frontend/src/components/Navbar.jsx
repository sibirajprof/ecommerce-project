import { useEffect, useRef, useState } from 'react';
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
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-dot"><ShoppingBag size={18} /></span>
          <span>OmniMarket</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/products" className="nav-link">Products</NavLink>
          <NavLink to="/restaurants" className="nav-link">Restaurants</NavLink>
          <NavLink to="/menu" className="nav-link">Food Menu</NavLink>
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-btn" aria-label="Shopping Cart">
            <ShoppingCart size={18} />
            {cart.total_items > 0 && (
              <span className="cart-badge">{cart.total_items > 99 ? '99+' : cart.total_items}</span>
            )}
          </Link>

          <div className="desktop-auth">
            {isAuthenticated ? (
              <div className="dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <User size={16} />
                  <span className="nav-user-name">{user?.first_name || user?.username}</span>
                </button>
                {menuOpen && (
                  <div className="dropdown-menu" role="menu">
                    <Link to="/profile" className="dropdown-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                      <User size={16} /> Profile
                    </Link>
                    <Link to="/orders" className="dropdown-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                      <Package size={16} /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin-dashboard" className="dropdown-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    )}
                    <button type="button" className="dropdown-item" role="menuitem" onClick={handleLogout}>
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="desktop-auth-buttons">
                <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
                <Link to="/register" className="btn btn-accent btn-sm">Register</Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" role="navigation" aria-label="Mobile Drawer">
          <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)}>Products</Link>
          <Link to="/restaurants" onClick={() => setMobileOpen(false)}>Restaurants</Link>
          <Link to="/menu" onClick={() => setMobileOpen(false)}>Food Menu</Link>
          <div className="drawer-divider" />
          {isAuthenticated ? (
            <>
              <Link to="/orders" onClick={() => setMobileOpen(false)}>My Orders</Link>
              <Link to="/profile" onClick={() => setMobileOpen(false)}>Profile</Link>
              {isAdmin && (
                <Link to="/admin-dashboard" onClick={() => setMobileOpen(false)}>Admin Dashboard</Link>
              )}
              <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div className="drawer-auth-row">
              <Link to="/login" className="btn btn-outline" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-accent" onClick={() => setMobileOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
