import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const STATUS_STYLE = {
  Pending:   { cls: 'badge-pending',   icon: '⏳', next: 'Preparing' },
  Preparing: { cls: 'badge-preparing', icon: '👨‍🍳', next: 'Ready' },
  Ready:     { cls: 'badge-ready',     icon: '🔔', next: 'Completed' },
  Completed: { cls: 'badge-completed', icon: '✅', next: null },
  Cancelled: { cls: 'badge-cancelled', icon: '❌', next: null },
};

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (dateFilter) params.append('date', dateFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      const { data } = await API.get(`/admin/orders?${params}`);
      setOrders(data);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [dateFilter, statusFilter]);

  useEffect(() => {
    fetchOrders();
    const iv = setInterval(fetchOrders, 20000);
    return () => clearInterval(iv);
  }, [fetchOrders]);

  const updateStatus = async (order, newStatus) => {
    setUpdating(order._id);
    try {
      const { data } = await API.put(`/admin/orders/${order._id}/status`, { status: newStatus });
      setOrders(prev => prev.map(o => o._id === order._id ? data : o));
      toast.success(`Order ${order.orderId} → ${newStatus}`);
      if (newStatus === 'Ready') toast.success(`🔔 Notified ${order.student?.name} that order is ready!`, { duration: 4000 });
    } catch { toast.error('Status update failed'); }
    finally { setUpdating(null); }
  };

  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const counts = {
    all: orders.length,
    Pending: orders.filter(o => o.status === 'Pending').length,
    Preparing: orders.filter(o => o.status === 'Preparing').length,
    Ready: orders.filter(o => o.status === 'Ready').length,
    Completed: orders.filter(o => o.status === 'Completed').length,
  };

  const todayRevenue = orders.filter(o => o.paymentStatus === 'Paid').reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Orders</h1>
          <p className="page-subtitle">
            {orders.length} orders · ₹{todayRevenue.toLocaleString()} revenue
            <span style={{ color: 'var(--green)', marginLeft: '0.5rem', fontSize: '0.75rem' }}>● Live</span>
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchOrders}>↻ Refresh</button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {Object.entries(counts).map(([s, c]) => (
          <div key={s}
            style={{ background: 'var(--bg2)', border: `1px solid ${statusFilter === s ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.85rem', cursor: 'pointer', display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            onClick={() => setStatusFilter(s)}>
            <span style={{ fontSize: '0.85rem', color: statusFilter === s ? 'var(--accent)' : 'var(--text2)', fontWeight: 600 }}>{s === 'all' ? 'All' : s}</span>
            <span style={{ background: statusFilter === s ? 'var(--accent)' : 'var(--border)', color: statusFilter === s ? 'white' : 'var(--text2)', borderRadius: '100px', padding: '0 0.4rem', fontSize: '0.75rem', fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{c}</span>
          </div>
        ))}
      </div>

      <div className="filter-bar">
        <label className="form-label" style={{ margin: 0 }}>📅 Date:</label>
        <input type="date" className="form-input" style={{ width: 'auto' }} value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
        <button className="btn btn-secondary btn-sm" onClick={() => setDateFilter('')}>Show All</button>
        <button className="btn btn-secondary btn-sm" onClick={() => setDateFilter(new Date().toISOString().split('T')[0])}>Today</button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🧾</div>
          <div className="empty-title">No orders found</div>
          <div className="empty-text">Try changing the filters</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {orders.map(order => {
            const cfg = STATUS_STYLE[order.status] || STATUS_STYLE.Pending;
            const isUpdating = updating === order._id;
            return (
              <div key={order._id} className="card" style={{
                borderLeft: `3px solid ${order.status === 'Ready' ? 'var(--purple)' : order.status === 'Preparing' ? 'var(--blue)' : order.status === 'Completed' ? 'var(--green)' : order.status === 'Cancelled' ? 'var(--red)' : 'var(--yellow)'}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)' }}>{order.orderId}</span>
                    <span className={`badge ${cfg.cls}`}>{cfg.icon} {order.status}</span>
                    <span className={`badge ${order.paymentStatus === 'Paid' ? 'badge-paid' : 'badge-pending'}`}>💳 {order.paymentStatus}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)', fontSize: '1.1rem' }}>₹{order.totalAmount}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>{formatDate(order.createdAt)} · {formatTime(order.createdAt)}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '0.25rem' }}>STUDENT</p>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{order.student?.name}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>{order.student?.studentId || order.student?.email}</p>
                  </div>
                  <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '0.75rem' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text3)', marginBottom: '0.25rem' }}>ITEMS ({order.items.length})</p>
                    {order.items.map((item, i) => (
                      <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text2)' }}>{item.name} <span style={{ color: 'var(--text3)' }}>× {item.quantity}</span></p>
                    ))}
                  </div>
                </div>
                {cfg.next && order.status !== 'Cancelled' && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" disabled={isUpdating} onClick={() => updateStatus(order, cfg.next)}>
                      {isUpdating ? <><span className="loading-spinner" /> Updating...</> : `→ Mark as ${cfg.next}`}
                    </button>
                    {order.status === 'Pending' && (
                      <button className="btn btn-danger btn-sm" disabled={isUpdating} onClick={() => updateStatus(order, 'Cancelled')}>Cancel Order</button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}