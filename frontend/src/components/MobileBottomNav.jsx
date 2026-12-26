import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, UtensilsCrossed, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function MobileBottomNav() {
  const { isAuthenticated } = useAuth();
  const { cart } = useCart();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <NavLink to="/" end className="bottom-nav-item">
        <Home size={20} />
        <span>Home</span>
      </NavLink>
      <NavLink to="/products" className="bottom-nav-item">
        <ShoppingBag size={20} />
        <span>Products</span>
      </NavLink>
      <NavLink to="/menu" className="bottom-nav-item">
        <UtensilsCrossed size={20} />
        <span>Food</span>
      </NavLink>
      <NavLink to="/cart" className="bottom-nav-item bottom-nav-cart">
        <span className="bottom-nav-icon-wrap">
          <ShoppingCart size={20} />
          {cart.total_items > 0 && (
            <span className="bottom-cart-badge">{cart.total_items > 99 ? '99+' : cart.total_items}</span>
          )}
        </span>
        <span>Cart</span>
      </NavLink>
      <NavLink to={isAuthenticated ? '/profile' : '/login'} className="bottom-nav-item">
        <User size={20} />
        <span>{isAuthenticated ? 'Account' : 'Login'}</span>
      </NavLink>
    </nav>
  );
}
