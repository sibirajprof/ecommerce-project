import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  Pizza,
  ClipboardList,
  Users,
  ArrowLeft,
} from 'lucide-react';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.2rem', padding: '0 10px 18px' }}>
          OmniMarket Admin
        </div>
        <NavLink to="/admin-dashboard" end className="admin-nav-link">
          <LayoutDashboard size={18} /> Overview
        </NavLink>
        <NavLink to="/admin-dashboard/products" className="admin-nav-link">
          <Package size={18} /> Products
        </NavLink>
        <NavLink to="/admin-dashboard/restaurants" className="admin-nav-link">
          <UtensilsCrossed size={18} /> Restaurants
        </NavLink>
        <NavLink to="/admin-dashboard/food" className="admin-nav-link">
          <Pizza size={18} /> Food Menu
        </NavLink>
        <NavLink to="/admin-dashboard/orders" className="admin-nav-link">
          <ClipboardList size={18} /> Orders
        </NavLink>
        <NavLink to="/admin-dashboard/users" className="admin-nav-link">
          <Users size={18} /> Users
        </NavLink>
        <Link to="/" className="admin-nav-link" style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 14 }}>
          <ArrowLeft size={18} /> Back to Store
        </Link>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
