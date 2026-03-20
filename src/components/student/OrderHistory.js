import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const STATUS_CONFIG = {
  Pending:   { cls: 'badge-pending',   icon: '⏳' },
  Preparing: { cls: 'badge-preparing', icon: '👨‍🍳' },
  Ready:     { cls: 'badge-ready',     icon: '🔔' },
  Completed: { cls: 'badge-completed', icon: '✅' },
  Cancelled: { cls: 'badge-cancelled', icon: '❌' },
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get('/orders/my');
      setOrders(data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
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

      <div className="tabs">
        {['all', 'Pending', 'Preparing', 'Ready', 'Completed'].map(s => (
          <button key={s} className={`tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No orders found</div>
          <div className="empty-text">{filter === 'all' ? 'Place your first order from the menu!' : `No ${filter} orders`}</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending;
            const isReady = order.status === 'Ready';
            return (
              <div key={order._id} className="order-card" style={isReady ? { borderColor: 'var(--purple)', boxShadow: '0 0 0 1px var(--purple)' } : {}}>
                {isReady && (
                  <div style={{ background: 'rgba(168,85,247,0.1)', color: 'var(--purple)', padding: '0.5rem 1rem', margin: '-1.25rem -1.25rem 1rem', borderRadius: 'var(--radius) var(--radius) 0 0', fontSize: '0.85rem', fontWeight: 600 }}>
                    🔔 Your order is ready for pickup!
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
                  <div className="order-total" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>₹{order.totalAmount}</div>
                </div>
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '0.4rem' }}>
                    {['Pending', 'Preparing', 'Ready', 'Completed'].map((s, idx) => (
                      <span key={s} style={{ color: ['Pending', 'Preparing', 'Ready', 'Completed'].indexOf(order.status) >= idx ? 'var(--accent)' : 'var(--text3)', fontWeight: order.status === s ? 600 : 400 }}>{s}</span>
                    ))}
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{
                      width: { Pending: '10%', Preparing: '40%', Ready: '75%', Completed: '100%', Cancelled: '100%' }[order.status] || '10%',
                      background: order.status === 'Cancelled' ? 'var(--red)' : 'var(--accent)',
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}