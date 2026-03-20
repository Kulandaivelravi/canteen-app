import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
      <p style={{ color: 'var(--text3)', marginBottom: '0.25rem' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600 }}>
          {p.name === 'totalRevenue' ? `₹${p.value}` : `${p.value} orders`}
        </p>
      ))}
    </div>
  );
};

export default function SalesHistory() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('date');
  const [startDate, setStartDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 30); return d.toISOString().split('T')[0]; });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  useEffect(() => { fetchHistory(); }, [startDate, endDate]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data: d } = await API.get(`/admin/sales/history?startDate=${startDate}&endDate=${endDate}`);
      setData(d);
    } catch { toast.error('Failed to load sales history'); }
    finally { setLoading(false); }
  };

  const totalRevenue = data?.salesByDate.reduce((s, d) => s + d.totalRevenue, 0) || 0;
  const totalOrders = data?.salesByDate.reduce((s, d) => s + d.orderCount, 0) || 0;
  const chartData = data?.salesByDate.slice().reverse().map(d => ({
    date: new Date(d._id).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    totalRevenue: d.totalRevenue,
    orderCount: d.orderCount,
  })) || [];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-subtitle">Date-wise and item-wise breakdown</p>
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: '1.5rem' }}>
        <label className="form-label" style={{ margin: 0 }}>📅 From:</label>
        <input type="date" className="form-input" style={{ width: 'auto' }} value={startDate} onChange={e => setStartDate(e.target.value)} />
        <label className="form-label" style={{ margin: 0 }}>To:</label>
        <input type="date" className="form-input" style={{ width: 'auto' }} value={endDate} onChange={e => setEndDate(e.target.value)} />
        <button className="btn btn-secondary btn-sm" onClick={() => { setStartDate(new Date().toISOString().split('T')[0]); setEndDate(new Date().toISOString().split('T')[0]); }}>Today</button>
        <button className="btn btn-secondary btn-sm" onClick={() => { const d = new Date(); d.setDate(d.getDate() - 7); setStartDate(d.toISOString().split('T')[0]); setEndDate(new Date().toISOString().split('T')[0]); }}>Last 7 Days</button>
        <button className="btn btn-secondary btn-sm" onClick={() => { const d = new Date(); d.setDate(d.getDate() - 30); setStartDate(d.toISOString().split('T')[0]); setEndDate(new Date().toISOString().split('T')[0]); }}>Last 30 Days</button>
      </div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>₹{totalRevenue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Order Value</div>
          <div className="stat-value">₹{totalOrders ? Math.round(totalRevenue / totalOrders) : 0}</div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '2rem' }}>
            <p className="section-title">📊 Revenue Trend</p>
            {chartData.length === 0 ? (
              <p style={{ color: 'var(--text3)', fontSize: '0.9rem', padding: '1rem 0' }}>No data for selected range</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg3)' }} />
                  <Bar dataKey="totalRevenue" name="totalRevenue" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="tabs">
            <button className={`tab ${activeTab === 'date' ? 'active' : ''}`} onClick={() => setActiveTab('date')}>📅 By Date</button>
            <button className={`tab ${activeTab === 'item' ? 'active' : ''}`} onClick={() => setActiveTab('item')}>🍜 By Item</button>
          </div>

          {activeTab === 'date' && (
            <div className="table-container">
              <table>
                <thead><tr><th>Date</th><th>Orders</th><th>Revenue</th><th>Avg Order</th><th>Revenue Share</th></tr></thead>
                <tbody>
                  {data?.salesByDate.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text3)' }}>No data found</td></tr>
                  ) : data?.salesByDate.map(row => (
                    <tr key={row._id}>
                      <td style={{ fontWeight: 600 }}>{new Date(row._id).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td>{row.orderCount}</td>
                      <td style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)' }}>₹{row.totalRevenue.toLocaleString()}</td>
                      <td style={{ color: 'var(--text2)' }}>₹{Math.round(row.totalRevenue / row.orderCount)}</td>
                      <td style={{ minWidth: 120 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div className="progress-bar" style={{ flex: 1 }}>
                            <div className="progress-fill" style={{ width: `${totalRevenue ? (row.totalRevenue / totalRevenue) * 100 : 0}%` }} />
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text3)', minWidth: 35 }}>{totalRevenue ? Math.round((row.totalRevenue / totalRevenue) * 100) : 0}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'item' && (
            <div className="table-container">
              <table>
                <thead><tr><th>#</th><th>Item</th><th>Qty Sold</th><th>Revenue</th><th>Popularity</th></tr></thead>
                <tbody>
                  {data?.salesByItem.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text3)' }}>No data found</td></tr>
                  ) : data?.salesByItem.map((row, i) => (
                    <tr key={row._id}>
                      <td style={{ fontFamily: 'Syne', fontWeight: 700, color: i < 3 ? 'var(--accent)' : 'var(--text3)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{row._id}</td>
                      <td><span style={{ fontFamily: 'Syne', fontWeight: 700 }}>{row.totalQuantity}</span> <span style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>units</span></td>
                      <td style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)' }}>₹{row.totalRevenue.toLocaleString()}</td>
                      <td style={{ minWidth: 140 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div className="progress-bar" style={{ flex: 1 }}>
                            <div className="progress-fill" style={{ width: `${(row.totalQuantity / (data.salesByItem[0]?.totalQuantity || 1)) * 100}%` }} />
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text3)', minWidth: 35 }}>{Math.round((row.totalQuantity / (data.salesByItem[0]?.totalQuantity || 1)) * 100)}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}