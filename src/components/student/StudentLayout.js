import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import Cart from './Cart';

function CartTotal() {
  const { items } = useCart();
  return items.reduce((s, i) => s + i.price * i.quantity, 0);
}

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { count, setIsOpen, isOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🍽️</div>
          <div>
            <div className="logo-text">Canteen</div>
            <div className="logo-sub">Pre-Order System</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/menu" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">🍜</span> Menu
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📋</span> My Orders
          </NavLink>
          <button className="nav-link" onClick={() => setIsOpen(true)}>
            <span className="nav-icon">🛒</span> Cart
            {count > 0 && <span className="notif-badge">{count}</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.studentId || 'Student'}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>← Sign Out</button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      {count > 0 && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed', bottom: '1.5rem', right: isOpen ? '360px' : '1.5rem',
            background: 'var(--accent)', color: 'white', border: 'none',
            borderRadius: '50px', padding: '0.75rem 1.25rem',
            fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 20px var(--accent-glow)',
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            zIndex: 99, fontFamily: 'DM Sans, sans-serif',
            transition: 'right 0.3s ease',
          }}
        >
          🛒 {count} item{count > 1 ? 's' : ''} · ₹<CartTotal />
        </button>
      )}

      <Cart />
      {isOpen && <div className="overlay" onClick={() => setIsOpen(false)} />}
    </div>
  );
}