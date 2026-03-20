import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../../utils/api';
import { useCart } from '../../context/CartContext';

const CATEGORIES = ['all', 'breakfast', 'lunch', 'snacks', 'beverages', 'desserts', 'other'];

const CATEGORY_EMOJI = {
  breakfast: '🌅', lunch: '🍛', snacks: '🍟', beverages: '☕',
  desserts: '🍮', other: '🍴', all: '✨',
};

const ITEM_EMOJI = {
  'Masala Dosa': '🥞', 'Idli Sambar': '🫓', 'Poha': '🍚', 'Upma': '🥣',
  'Veg Fried Rice': '🍳', 'Chicken Biryani': '🍗', 'Paneer Butter Masala + Roti': '🍛',
  'Dal Rice': '🍲', 'Egg Curry + Rice': '🥚', 'Samosa (2 pcs)': '🔺',
  'Vada Pav': '🍔', 'Bread Omelette': '🍳', 'Maggi Noodles': '🍜',
  'Masala Chai': '☕', 'Cold Coffee': '🥤', 'Fresh Lime Soda': '🍋',
  'Mango Lassi': '🥭', 'Gulab Jamun (2 pcs)': '🟤', 'Ice Cream Cup': '🍦',
};

export default function Menu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const { addItem, items: cartItems } = useCart();

  useEffect(() => { fetchMenu(); }, [category]);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const { data } = await API.get(`/menu${category !== 'all' ? `?category=${category}` : ''}`);
      setItems(data);
    } catch {
      toast.error('Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.description.toLowerCase().includes(search.toLowerCase())
  );

  const getCartQty = (id) => cartItems.find(i => i._id === id)?.quantity || 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Today's Menu</h1>
          <p className="page-subtitle">{items.filter(i => i.isAvailable).length} items available</p>
        </div>
      </div>

      <div className="input-wrap" style={{ marginBottom: '1.5rem', maxWidth: '400px' }}>
        <span className="input-icon">🔍</span>
        <input className="form-input" placeholder="Search menu items..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            style={{
              padding: '0.5rem 1rem', borderRadius: '100px',
              border: `1px solid ${category === cat ? 'var(--accent)' : 'var(--border)'}`,
              background: category === cat ? 'var(--accent-glow)' : 'var(--bg2)',
              color: category === cat ? 'var(--accent)' : 'var(--text2)',
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500,
              fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s ease',
              display: 'flex', alignItems: 'center', gap: '0.35rem',
            }}
          >
            {CATEGORY_EMOJI[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🍽️</div>
          <div className="empty-title">No items found</div>
          <div className="empty-text">Try a different category or search term</div>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map(item => (
            <div className="menu-card" key={item._id}>
              <div className="menu-card-emoji">
                {ITEM_EMOJI[item.name] || CATEGORY_EMOJI[item.category] || '🍴'}
              </div>
              <div className="menu-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.35rem' }}>
                  <div className="menu-card-name">{item.name}</div>
                  <span className={`avail-chip ${item.isAvailable ? 'available' : 'unavailable'}`}>
                    {item.isAvailable ? '● Live' : '● Off'}
                  </span>
                </div>
                <p className="menu-card-desc">{item.description}</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text3)', background: 'var(--bg3)', padding: '0.2rem 0.5rem', borderRadius: '100px' }}>
                    ⏱ {item.preparationTime} min
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text3)', background: 'var(--bg3)', padding: '0.2rem 0.5rem', borderRadius: '100px' }}>
                    🏷 {item.category}
                  </span>
                </div>
                <div className="menu-card-footer">
                  <span className="menu-card-price">₹{item.price}</span>
                  {item.isAvailable ? (
                    getCartQty(item._id) > 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{getCartQty(item._id)} in cart</span>
                        <button className="btn btn-primary btn-sm" onClick={() => { addItem(item); toast.success(`Added ${item.name}`); }}>+</button>
                      </div>
                    ) : (
                      <button className="btn btn-primary btn-sm" onClick={() => { addItem(item); toast.success(`${item.name} added to cart!`); }}>
                        + Add
                      </button>
                    )
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--red)' }}>Unavailable</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}