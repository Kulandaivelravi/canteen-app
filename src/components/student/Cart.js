import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import API from '../../utils/api';

const PAYMENT_METHODS = [
  { id: 'UPI', icon: '📱', label: 'UPI' },
  { id: 'Card', icon: '💳', label: 'Card' },
  { id: 'NetBanking', icon: '🏦', label: 'Net Banking' },
  { id: 'Wallet', icon: '👛', label: 'Wallet' },
];

export default function Cart() {
  const { items, removeItem, updateQty, clearCart, total, isOpen, setIsOpen } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState('cart');
  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleCheckout = () => {
    if (items.length === 0) return toast.error('Your cart is empty');
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderItems = items.map(i => ({ menuItemId: i._id, quantity: i.quantity }));
      const { data } = await API.post('/orders', { items: orderItems, paymentMethod, notes });
      setPlacedOrder(data);
      clearCart();
      setStep('success');
      toast.success('Order placed successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => { setStep('cart'); setPlacedOrder(null); setNotes(''); }, 300);
  };

  return (
    <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="cart-header">
        <div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>
            {step === 'cart' && '🛒 Your Cart'}
            {step === 'payment' && '💳 Payment'}
            {step === 'success' && '✅ Order Placed!'}
          </h3>
          {step === 'cart' && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>
              {items.length} item{items.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <button className="close-btn" onClick={handleClose}>✕</button>
      </div>

      {/* Cart Step */}
      {step === 'cart' && (
        <>
          <div className="cart-items">
            {items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🍽️</div>
                <div className="empty-title">Cart is empty</div>
                <div className="empty-text">Add items from the menu</div>
              </div>
            ) : items.map(item => (
              <div className="cart-item" key={item._id}>
                <div style={{ flex: 1 }}>
                  <div className="cart-item-name">{item.name}</div>
                  <div className="cart-item-price">₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}</div>
                </div>
                <div className="qty-control">
                  <button className="qty-btn" onClick={() => updateQty(item._id, item.quantity - 1)}>−</button>
                  <span className="qty-num">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => updateQty(item._id, item.quantity + 1)}>+</button>
                </div>
                <button
                  onClick={() => removeItem(item._id)}
                  style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: '0.25rem', marginLeft: '0.25rem' }}
                >🗑</button>
              </div>
            ))}
          </div>
          {items.length > 0 && (
            <div className="cart-footer">
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label">Special Instructions</label>
                <input className="form-input" placeholder="Any special requests..." value={notes} onChange={e => setNotes(e.target.value)} style={{ marginTop: '0.4rem' }} />
              </div>
              <div className="cart-total">
                <span>Total</span>
                <span className="cart-total-amount">₹{total}</span>
              </div>
              <button className="btn btn-primary btn-full btn-lg" onClick={handleCheckout}>
                Proceed to Payment →
              </button>
            </div>
          )}
        </>
      )}

      {/* Payment Step */}
      {step === 'payment' && (
        <>
          <div className="cart-items">
            <div style={{ marginBottom: '1rem' }}>
              <p className="section-title">Order Summary</p>
              {items.map(i => (
                <div key={i._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', fontSize: '0.9rem', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text2)' }}>{i.name} × {i.quantity}</span>
                  <span>₹{i.price * i.quantity}</span>
                </div>
              ))}
            </div>

            <p className="section-title">Payment Method</p>
            <div className="payment-method-grid">
              {PAYMENT_METHODS.map(m => (
                <div
                  key={m.id}
                  className={`payment-option ${paymentMethod === m.id ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod(m.id)}
                >
                  <div className="payment-option-icon">{m.icon}</div>
                  <div className="payment-option-name">{m.label}</div>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginTop: '1rem', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text2)' }}>
                <span>Subtotal</span><span>₹{total}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 700, marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <span>Total</span><span style={{ color: 'var(--accent)' }}>₹{total}</span>
              </div>
            </div>

            <div style={{ marginTop: '0.75rem', background: 'var(--yellow-bg)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', fontSize: '0.8rem', color: 'var(--yellow)' }}>
              🔒 This is a simulated payment — no real charges
            </div>
          </div>

          <div className="cart-footer">
            <button className="btn btn-secondary btn-full" onClick={() => setStep('cart')} style={{ marginBottom: '0.5rem' }}>
              ← Back to Cart
            </button>
            <button className="btn btn-primary btn-full btn-lg" onClick={handlePlaceOrder} disabled={loading}>
              {loading ? <><span className="loading-spinner" /> Processing...</> : `✓ Pay ₹${total} & Place Order`}
            </button>
          </div>
        </>
      )}

      {/* Success Step */}
      {step === 'success' && placedOrder && (
        <div className="cart-items" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: '0.5rem' }}>Order Confirmed!</h3>
          <p style={{ color: 'var(--text3)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Your order is being prepared</p>

          <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '1.25rem', width: '100%', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>ORDER ID</span>
              <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)', fontSize: '0.9rem' }}>{placedOrder.orderId}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>AMOUNT PAID</span>
              <span style={{ fontWeight: 700, color: 'var(--green)' }}>₹{placedOrder.totalAmount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text3)' }}>EST. READY</span>
              <span style={{ fontSize: '0.85rem' }}>~20 minutes</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" style={{ marginTop: '1.5rem' }} onClick={handleClose}>
            Back to Menu
          </button>
        </div>
      )}
    </div>
  );
}