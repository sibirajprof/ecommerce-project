import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  UtensilsCrossed,
  Pizza,
  ClipboardList,
  Users,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-shell">
      <div className="admin-mobile-bar">
        <span className="admin-mobile-title">OmniMarket Admin</span>
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {sidebarOpen && <div className="admin-backdrop" onClick={closeSidebar} />}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand">OmniMarket Admin</div>
        <NavLink to="/admin-dashboard" end className="admin-nav-link" onClick={closeSidebar}>
          <LayoutDashboard size={18} /> Overview
        </NavLink>
        <NavLink to="/admin-dashboard/products" className="admin-nav-link" onClick={closeSidebar}>
          <Package size={18} /> Products
        </NavLink>
        <NavLink to="/admin-dashboard/restaurants" className="admin-nav-link" onClick={closeSidebar}>
          <UtensilsCrossed size={18} /> Restaurants
        </NavLink>
        <NavLink to="/admin-dashboard/food" className="admin-nav-link" onClick={closeSidebar}>
          <Pizza size={18} /> Food Menu
        </NavLink>
        <NavLink to="/admin-dashboard/orders" className="admin-nav-link" onClick={closeSidebar}>
          <ClipboardList size={18} /> Orders
        </NavLink>
        <NavLink to="/admin-dashboard/users" className="admin-nav-link" onClick={closeSidebar}>
          <Users size={18} /> Users
        </NavLink>
        <Link to="/" className="admin-nav-link admin-back-link" onClick={closeSidebar}>
          <ArrowLeft size={18} /> Back to Store
        </Link>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
