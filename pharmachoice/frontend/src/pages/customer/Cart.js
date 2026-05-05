import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/client';

export default function Cart() {
  const { cart, updateQty, removeFromCart, clearCart, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [useDefault, setUseDefault] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const shippingAddress = useDefault ? user?.address : address;

  const handleCheckout = async () => {
    if (!shippingAddress?.trim()) return setError('Please provide a shipping address');
    if (cart.length === 0) return setError('Cart is empty');
    setLoading(true); setError('');
    try {
      await API.post('/orders/', {
        items: cart.map(i => ({ drug_id: i.drug.id, quantity: i.quantity })),
        shipping_address: shippingAddress,
      });
      clearCart();
      navigate('/my-orders');
    } catch (err) {
      setError(err.response?.data?.detail || 'Order failed');
    } finally { setLoading(false); }
  };

  if (cart.length === 0) return (
    <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>🛒</div>
      <h2>Your cart is empty</h2>
      <p style={{ color: 'var(--text-muted)', marginTop: 10, marginBottom: 24 }}>Add some medicines to get started</p>
      <Link to="/shop" className="btn btn-primary btn-lg">Browse Medicines</Link>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">🛒 Your Cart</h1>
          <p className="page-subtitle">{cart.length} item(s)</p>
        </div>
        <Link to="/shop" className="btn btn-outline">← Continue Shopping</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Cart Items */}
        <div className="card">
          <div className="card-body" style={{ padding: 0 }}>
            {cart.map(item => (
              <div key={item.drug.id} style={styles.cartRow}>
                <div style={styles.drugIcon}>💊</div>
                <div style={{ flex: 1 }}>
                  <div style={styles.drugName}>{item.drug.name}</div>
                  <div style={styles.drugCat}>{item.drug.category.name}</div>
                  <div style={styles.drugPrice}>₹{item.drug.discounted_price.toFixed(2)} each</div>
                </div>
                <div style={styles.qtyControls}>
                  <button
                    style={styles.qtyBtn}
                    onClick={() => updateQty(item.drug.id, item.quantity - 1)}
                  >−</button>
                  <span style={styles.qtyVal}>{item.quantity}</span>
                  <button
                    style={styles.qtyBtn}
                    onClick={() => updateQty(item.drug.id, item.quantity + 1)}
                    disabled={item.quantity >= item.drug.stock}
                  >+</button>
                </div>
                <div style={styles.subtotal}>
                  ₹{(item.drug.discounted_price * item.quantity).toFixed(2)}
                </div>
                <button style={styles.removeBtn} onClick={() => removeFromCart(item.drug.id)}>×</button>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><h3>📋 Order Summary</h3></div>
            <div className="card-body">
              {cart.map(item => (
                <div key={item.drug.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }}>
                  <span>{item.drug.name} × {item.quantity}</span>
                  <span>₹{(item.drug.discounted_price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div style={styles.divider} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 14 }}>
                <span>Subtotal</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 14 }}>
                <span>Delivery</span>
                <span style={{ color: 'var(--success)' }}>FREE</span>
              </div>
              <div style={styles.divider} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 800 }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><h3>📍 Shipping Address</h3></div>
            <div className="card-body">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 12, fontSize: 14 }}>
                <input type="checkbox" checked={useDefault} onChange={e => setUseDefault(e.target.checked)} />
                Use my default address
              </label>
              {useDefault ? (
                <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '12px 14px', fontSize: 14, color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  {user?.address}
                </div>
              ) : (
                <textarea
                  className="form-control"
                  rows={3}
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Enter delivery address..."
                />
              )}
            </div>
          </div>

          {error && <div className="alert alert-danger">⚠️ {error}</div>}

          <button className="btn btn-success btn-lg" style={{ width: '100%' }} onClick={handleCheckout} disabled={loading}>
            {loading ? 'Placing order...' : '✅ Confirm Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  cartRow: {
    display: 'flex', alignItems: 'center', gap: 16,
    padding: '18px 20px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap',
  },
  drugIcon: { fontSize: 36, flexShrink: 0 },
  drugName: { fontWeight: 700, fontSize: 15 },
  drugCat: { fontSize: 12, color: 'var(--primary)', fontWeight: 600, marginTop: 2 },
  drugPrice: { fontSize: 13, color: 'var(--text-muted)', marginTop: 4 },
  qtyControls: { display: 'flex', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 30, height: 30, borderRadius: 8, border: '1.5px solid var(--border)',
    background: 'var(--surface2)', cursor: 'pointer', fontSize: 16, fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  qtyVal: { fontSize: 16, fontWeight: 700, minWidth: 24, textAlign: 'center' },
  subtotal: { fontWeight: 800, fontSize: 16, minWidth: 80, textAlign: 'right' },
  removeBtn: {
    background: 'none', border: 'none', fontSize: 22, cursor: 'pointer',
    color: 'var(--text-muted)', lineHeight: 1, padding: '0 4px',
  },
  divider: { borderTop: '1px solid var(--border)', margin: '12px 0' },
};
