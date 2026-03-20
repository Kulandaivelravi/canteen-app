import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const PIE_COLORS = ['#ff6b35', '#3b82f6', '#a855f7', '#22c55e', '#f59e0b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
      <p style={{ color: 'var(--text3)', marginBottom: '0.25rem' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name === 'revenue' ? '₹' : ''}{p.value.toLocaleString()} {p.name === 'orders' ? 'orders' : ''}
        </p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
    const iv = setInterval(fetchDashboard, 30000);
    return () => clearInterval(iv);
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data: d } = await API.get('/admin/dashboard');
      setData(d);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div className="page-container" style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
      <div className="loading-spinner" style={{ width: 48, height: 48, borderWidth: 3 }} />
    </div>
  );
  if (!data) return null;

  const statusData = data.ordersByStatus.map(s => ({ name: s._id, value: s.count }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Live overview — updates every 30s</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchDashboard}>↻ Refresh</button>
      </div>

      <p className="section-title">📅 Today</p>
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--accent-glow)', color: 'var(--accent)' }}>💰</div>
          <div className="stat-label">Today's Revenue</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>₹{data.today.income.toLocaleString()}</div>
          <div className="stat-sub">from paid orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)', color: 'var(--blue)' }}>🧾</div>
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data.today.orders}</div>
          <div className="stat-sub">placed today</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--yellow-bg)', color: 'var(--yellow)' }}>⏳</div>
          <div className="stat-label">Pending</div>
          <div className="stat-value" style={{ color: 'var(--yellow)' }}>{data.today.pending}</div>
          <div className="stat-sub">in queue</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>✅</div>
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: 'var(--green)' }}>{data.today.completed}</div>
          <div className="stat-sub">served today</div>
        </div>
      </div>

      <p className="section-title">🏆 All Time</p>
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>₹{data.allTime.totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{data.allTime.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Registered Students</div>
          <div className="stat-value">{data.allTime.totalStudents}</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div className="card">
          <p className="section-title">📈 Last 7 Days Revenue</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.last7Days} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg3)' }} />
              <Bar dataKey="revenue" name="revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <p className="section-title">📦 Last 7 Days Orders</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.last7Days} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="orders" name="orders" stroke="var(--blue)" strokeWidth={2.5} dot={{ fill: 'var(--blue)', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <p className="section-title">🔥 Top Selling Items</p>
          {data.topItems.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: '0.9rem' }}>No sales data yet</p>
          ) : data.topItems.map((item, i) => (
            <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem 0', borderBottom: i < data.topItems.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span style={{ fontFamily: 'Syne', fontSize: '1.1rem', fontWeight: 700, color: i === 0 ? 'var(--accent)' : 'var(--text3)', width: '1.5rem', textAlign: 'center' }}>{i + 1}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{item.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>₹{item.price} · {item.category}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)' }}>{item.totalSold}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text3)' }}>sold</div>
              </div>
              <div style={{ width: 60 }}>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(100, (item.totalSold / (data.topItems[0]?.totalSold || 1)) * 100)}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="card">
          <p className="section-title">🥧 Orders by Status</p>
          {statusData.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: '0.9rem' }}>No orders yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" paddingAngle={3}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.85rem' }} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}