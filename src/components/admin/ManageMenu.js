import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../../utils/api';

const CATEGORIES = ['breakfast', 'lunch', 'snacks', 'beverages', 'desserts', 'other'];
const EMPTY_FORM = { name: '', description: '', price: '', category: 'lunch', isAvailable: true, preparationTime: 10, image: '' };

export default function ManageMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const { data } = await API.get('/menu');
      setItems(data);
    } catch { toast.error('Failed to load menu'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, description: item.description, price: item.price, category: item.category, isAvailable: item.isAvailable, preparationTime: item.preparationTime, image: item.image || '' });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return toast.error('Name and price are required');
    setSaving(true);
    try {
      if (editing) {
        await API.put(`/menu/${editing._id}`, { ...form, price: Number(form.price), preparationTime: Number(form.preparationTime) });
        toast.success('Item updated');
      } else {
        await API.post('/menu', { ...form, price: Number(form.price), preparationTime: Number(form.preparationTime) });
        toast.success('Item added');
      }
      setModal(false);
      fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    setDeleting(id);
    try {
      await API.delete(`/menu/${id}`);
      toast.success('Item deleted');
      fetchItems();
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  const toggleAvailability = async (item) => {
    try {
      await API.put(`/menu/${item._id}`, { isAvailable: !item.isAvailable });
      setItems(prev => prev.map(i => i._id === item._id ? { ...i, isAvailable: !i.isAvailable } : i));
      toast.success(`${item.name} marked ${!item.isAvailable ? 'available' : 'unavailable'}`);
    } catch { toast.error('Update failed'); }
  };

  const filtered = categoryFilter === 'all' ? items : items.filter(i => i.category === categoryFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Menu</h1>
          <p className="page-subtitle">{items.length} items · {items.filter(i => i.isAvailable).length} available</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
      </div>

      <div className="tabs" style={{ marginBottom: '1.5rem' }}>
        {['all', ...CATEGORIES].map(c => (
          <button key={c} className={`tab ${categoryFilter === c ? 'active' : ''}`} onClick={() => setCategoryFilter(c)}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Item</th><th>Category</th><th>Price</th><th>Prep Time</th><th>Sold</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text3)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.description}</div>
                  </td>
                  <td><span style={{ background: 'var(--bg3)', padding: '0.2rem 0.6rem', borderRadius: '100px', fontSize: '0.8rem', color: 'var(--text2)' }}>{item.category}</span></td>
                  <td style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)' }}>₹{item.price}</td>
                  <td style={{ color: 'var(--text2)', fontSize: '0.9rem' }}>{item.preparationTime} min</td>
                  <td style={{ fontWeight: 600 }}>{item.totalSold}</td>
                  <td><button className={`toggle ${item.isAvailable ? 'on' : ''}`} onClick={() => toggleAvailability(item)} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>✏️ Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)} disabled={deleting === item._id}>
                        {deleting === item._id ? '...' : '🗑'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state"><div className="empty-icon">🍴</div><div className="empty-title">No items in this category</div></div>}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? '✏️ Edit Item' : '➕ Add Menu Item'}</h3>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 0.75rem' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Item Name *</label>
                  <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Masala Dosa" />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Description</label>
                  <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Short description..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input className="form-input" type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Prep Time (minutes)</label>
                  <input className="form-input" type="number" min="1" value={form.preparationTime} onChange={e => setForm({ ...form, preparationTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Availability</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.4rem' }}>
                    <button type="button" className={`toggle ${form.isAvailable ? 'on' : ''}`} onClick={() => setForm({ ...form, isAvailable: !form.isAvailable })} />
                    <span style={{ fontSize: '0.9rem', color: form.isAvailable ? 'var(--green)' : 'var(--text3)' }}>{form.isAvailable ? 'Available' : 'Unavailable'}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 2 }}>
                  {saving ? <><span className="loading-spinner" /> Saving...</> : (editing ? '✓ Update Item' : '+ Add Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}