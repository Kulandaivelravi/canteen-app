import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const STATUS_CONFIG = {
  Pending:   { cls: 'badge-pending',   icon: '⏳' },
  Preparing: { cls: 'badge-preparing', icon: '👨‍🍳' },
  Ready:     { cls: 'badge-ready',     icon: '🔔' },
  Completed: { cls: 'badge-completed', icon: '✅' },
  Cancelled: { cls: 'badge-cancelled', icon: '❌' },
};

// Request browser notification permission
const requestNotificationPermission = async () => {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
};

// Show browser notification
const showNotification = (orderId, items) => {
  if (Notification.permission === 'granted') {
    const notification = new Notification('🔔 Your Order is Ready!', {
      body: `Order ${orderId} is ready for pickup!\n${items.map(i => i.name).join(', ')}`,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: orderId, // prevents duplicate notifications
      requireInteraction: true, // stays until user clicks
    });

    // Auto close after 10 seconds
    setTimeout(() => notification.close(), 10000);

    // Focus window when clicked
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [notifPermission, setNotifPermission] = useState(Notification.permission);
  const prevOrdersRef = useRef([]);

  useEffect(() => {
    // Request permission on load
    requestNotificationPermission().then(granted => {
      setNotifPermission(granted ? 'granted' : Notification.permission);
    });

    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders/my');

      // Check if any order changed to Ready
      const prevOrders = prevOrdersRef.current;
      if (prevOrders.length > 0) {
        data.forEach(order => {
          const prevOrder = prevOrders.find(o => o._id === order._id);
          if (prevOrder && prevOrder.status !== 'Ready' && order.status === 'Ready') {
            // Status just changed to Ready — notify!
            showNotification(order.orderId, order.items);
            toast.success(`🔔 Order ${order.orderId} is ready for pickup!`, {
              duration: 6000,
              style: {
                background: 'rgba(168, 85, 247, 0.2)',
                border: '1px solid #a855f7',
                color: '#f0f0ff',
              },
            });
          }
        });
      }

      prevOrdersRef.current = data;
      setOrders(data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    setNotifPermission(granted ? 'granted' : 'denied');
    if (granted) {
      toast.success('Notifications enabled! You will be notified when your order is ready.');
    } else {
      toast.error('Notification permission denied. Please enable it in browser settings.');
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', paddingTop: '3rem' }}>
      <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">{orders.length} orders total</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchOrders}>↻ Refresh</button>
      </div>

      {/* Notification permission banner */}
      {notifPermission !== 'granted' && (
        <div style={{
          background: 'rgba(168, 85, 247, 0.1)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: 'var(--radius)',
          padding: '1rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}>
          <div>
            <p style={{ fontWeight: 600, color: 'var(--purple)' }}>🔔 Enable Notifications</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text3)', marginTop: '0.2rem' }}>
              Get notified instantly when your order is ready for pickup
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleEnableNotifications}
            style={{ background: 'var(--purple)' }}
          >
            Enable Notifications
          </button>
        </div>
      )}

      {notifPermission === 'granted' && (
        <div style={{
          background: 'var(--green-bg)',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem 1rem',
          marginBottom: '1.5rem',
          fontSize: '0.85rem',
          color: 'var(--green)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          ✅ Notifications are enabled — you'll be alerted when your order is ready
        </div>
      )}

      {/* Filters */}
      <div className="tabs">
        {['all', 'Pending', 'Preparing', 'Ready', 'Completed'].map(s => (
          <button
            key={s}
            className={`tab ${filter === s ? 'active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No orders found</div>
          <div className="empty-text">
            {filter === 'all' ? 'Place your first order from the menu!' : `No ${filter} orders`}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
            const isReady = order.status === 'Ready';
            return (
              <div
                key={order._id}
                className="order-card"
                style={isReady ? {
                  borderColor: 'var(--purple)',
                  boxShadow: '0 0 0 1px var(--purple)',
                  animation: 'pulse 2s infinite',
                } : {}}
              >
                {isReady && (
                  <div style={{
                    background: 'rgba(168,85,247,0.1)',
                    color: 'var(--purple)',
                    padding: '0.5rem 1rem',
                    margin: '-1.25rem -1.25rem 1rem',
                    borderRadius: 'var(--radius) var(--radius) 0 0',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <span>🔔 Your order is ready for pickup!</span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>Go to counter now</span>
                  </div>
                )}

                <div className="order-meta" style={{ marginBottom: '0.75rem' }}>
                  <span className="order-id">{order.orderId}</span>
                  <span className={`badge ${cfg.cls}`}>{cfg.icon} {order.status}</span>
                  <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-paid' : 'badge-pending'}`}>
                    {order.paymentStatus === 'Paid' ? '✓ Paid' : '⏳ Pending'}
                  </span>
                  <span className="order-time">{formatDate(order.createdAt)}</span>
                </div>

                <div className="order-items-list">
                  {order.items.map((item, i) => (
                    <div className="order-item-row" key={i}>
                      <span className="order-item-name">{item.name} × {item.quantity}</span>
                      <span className="order-item-price">₹{item.subtotal}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text3)', flexWrap: 'wrap' }}>
                    <span>💳 {order.paymentMethod}</span>
                    <span>🧾 {order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                    {order.notes && <span>📝 {order.notes}</span>}
                  </div>
                  <div className="order-total" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>
                    ₹{order.totalAmount}
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '0.4rem' }}>
                    {['Pending', 'Preparing', 'Ready', 'Completed'].map((s, idx) => (
                      <span key={s} style={{
                        color: ['Pending', 'Preparing', 'Ready', 'Completed'].indexOf(order.status) >= idx
                          ? 'var(--accent)' : 'var(--text3)',
                        fontWeight: order.status === s ? 600 : 400,
                      }}>{s}</span>
                    ))}
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: { Pending: '10%', Preparing: '40%', Ready: '75%', Completed: '100%', Cancelled: '100%' }[order.status] || '10%',
                      background: order.status === 'Cancelled' ? 'var(--red)' : order.status === 'Ready' ? 'var(--purple)' : 'var(--accent)',
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.4); }
          70% { box-shadow: 0 0 0 8px rgba(168, 85, 247, 0); }
          100% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0); }
        }
      `}</style>
    </div>
  );
}
// ```

// ---

// ## How it works for the student

// 1. When they open **My Orders**, a purple banner appears asking to enable notifications
// 2. They click **Enable Notifications** — browser asks for permission
// 3. They click **Allow**
// 4. Every 15 seconds the app checks for order updates
// 5. When admin marks order as **Ready** — student gets:
//    - A **browser popup notification** even if tab is in background
//    - A **toast notification** inside the app
//    - The order card **pulses purple** with a pickup message

// ---

// ## How it works for the admin

// In `ManageOrders.js` when admin clicks **→ Mark as Ready**, the existing code already shows:
// ```
// 🔔 Notified [student name] that order is ready!