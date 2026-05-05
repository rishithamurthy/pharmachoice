import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/client';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    API.get('/orders/my-orders').then(res => {
      setOrders(res.data);
      setLoading(false);
    });
  }, []);

  const statusBadge = (s) => {
    const map = { Pending: 'badge-warning', Shipped: 'badge-info', Delivered: 'badge-success' };
    const icons = { Pending: '⏳', Shipped: '🚚', Delivered: '✅' };
    return <span className={`badge ${map[s]}`}>{icons[s]} {s}</span>;
  };

  const steps = ['Pending', 'Shipped', 'Delivered'];

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  if (orders.length === 0) return (
    <div className="page-container" style={{ textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>📦</div>
      <h2>No orders yet</h2>
      <p style={{ color: 'var(--text-muted)', marginTop: 10, marginBottom: 24 }}>Start shopping to place your first order!</p>
      <Link to="/shop" className="btn btn-primary btn-lg">Go to Shop</Link>
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">📦 My Orders</h1>
          <p className="page-subtitle">{orders.length} order(s) placed</p>
        </div>
        <Link to="/shop" className="btn btn-outline">← Back to Shop</Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {orders.map(order => (
          <div key={order.id} className="card">
            {/* Order Header */}
            <div
              style={styles.orderHeader}
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
            >
              <div>
                <div style={styles.orderId}>Order #{order.id}</div>
                <div style={styles.orderDate}>{new Date(order.created_at).toLocaleString()}</div>
              </div>
              <div style={styles.orderMeta}>
                {statusBadge(order.status)}
                <div style={styles.orderTotal}>₹{order.total_amount.toFixed(2)}</div>
                <div style={styles.itemCount}>{order.items.length} item(s)</div>
                <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{expanded === order.id ? '▲' : '▼'}</span>
              </div>
            </div>

            {/* Progress Tracker */}
            <div style={styles.tracker}>
              {steps.map((step, i) => {
                const currentIdx = steps.indexOf(order.status);
                const done = i <= currentIdx;
                const active = i === currentIdx;
                return (
                  <React.Fragment key={step}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <div style={{
                        ...styles.trackerDot,
                        background: done ? 'var(--primary)' : 'var(--border)',
                        transform: active ? 'scale(1.2)' : 'scale(1)',
                        boxShadow: active ? '0 0 0 4px var(--primary-light)' : 'none',
                      }}>
                        {done ? '✓' : i + 1}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: active ? 700 : 500, color: done ? 'var(--primary)' : 'var(--text-muted)' }}>
                        {step}
                      </div>
                    </div>
                    {i < steps.length - 1 && (
                      <div style={{ ...styles.trackerLine, background: i < currentIdx ? 'var(--primary)' : 'var(--border)' }} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Expanded Items */}
            {expanded === order.id && (
              <div style={styles.expandedBody}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                  📍 Shipping to: {order.shipping_address}
                </div>
                <table style={{ width: '100%', fontSize: 14 }}>
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Category</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map(item => (
                      <tr key={item.id}>
                        <td><strong>{item.drug.name}</strong></td>
                        <td><span className="badge badge-primary">{item.drug.category.name}</span></td>
                        <td>{item.quantity}</td>
                        <td>₹{item.unit_price.toFixed(2)}</td>
                        <td><strong>₹{item.subtotal.toFixed(2)}</strong></td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'right', fontWeight: 700, paddingTop: 14 }}>Total Paid:</td>
                      <td style={{ fontWeight: 800, fontSize: 16, color: 'var(--primary)', paddingTop: 14 }}>₹{order.total_amount.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  orderHeader: {
    padding: '18px 24px', display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', cursor: 'pointer', flexWrap: 'wrap', gap: 12,
  },
  orderId: { fontWeight: 800, fontSize: 16, fontFamily: "'Plus Jakarta Sans', sans-serif" },
  orderDate: { fontSize: 12, color: 'var(--text-muted)', marginTop: 3 },
  orderMeta: { display: 'flex', alignItems: 'center', gap: 16 },
  orderTotal: { fontWeight: 800, fontSize: 18, color: 'var(--primary)' },
  itemCount: { fontSize: 13, color: 'var(--text-muted)' },
  tracker: {
    display: 'flex', alignItems: 'center', padding: '16px 40px',
    borderTop: '1px solid var(--border)', background: 'var(--surface2)',
  },
  trackerDot: {
    width: 32, height: 32, borderRadius: '50%', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, transition: 'all 0.3s', flexShrink: 0,
  },
  trackerLine: { flex: 1, height: 3, borderRadius: 2, margin: '0 8px', marginBottom: 20 },
  expandedBody: {
    padding: '16px 24px', background: 'var(--surface2)',
    borderTop: '1px solid var(--border)',
  },
};
