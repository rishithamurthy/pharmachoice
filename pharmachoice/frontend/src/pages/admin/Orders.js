import React, { useEffect, useState } from 'react';
import API from '../../api/client';

const STATUS_ORDER = ['Pending', 'Shipped', 'Delivered'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [filter, setFilter] = useState('');

  const fetchOrders = async () => {
    const res = await API.get('/orders/');
    setOrders(res.data);
    setLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const getNextStatus = (current) => {
    const i = STATUS_ORDER.indexOf(current);
    return i < STATUS_ORDER.length - 1 ? STATUS_ORDER[i + 1] : null;
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await API.patch(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || 'Update failed');
    } finally { setUpdating(null); }
  };

  const statusBadge = (s) => {
    const map = { Pending: 'badge-warning', Shipped: 'badge-info', Delivered: 'badge-success' };
    const icons = { Pending: '⏳', Shipped: '🚚', Delivered: '✅' };
    return <span className={`badge ${map[s]}`}>{icons[s]} {s}</span>;
  };

  const filtered = filter ? orders.filter(o => o.status === filter) : orders;

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">📦 Order Management</h1>
          <p className="page-subtitle">{orders.length} total orders</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['', 'Pending', 'Shipped', 'Delivered'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(s)}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
        {['Pending', 'Shipped', 'Delivered'].map(s => {
          const count = orders.filter(o => o.status === s).length;
          const colors = { Pending: ['#fffbeb', '#92400e'], Shipped: ['#e0e7ff', '#3730a3'], Delivered: ['#d1fae5', '#065f46'] };
          return (
            <div key={s} style={{ background: colors[s][0], borderRadius: 10, padding: '14px 20px', flex: 1, minWidth: 140, border: `1px solid ${colors[s][0]}` }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: colors[s][1] }}>{count}</div>
              <div style={{ fontSize: 13, color: colors[s][1], opacity: 0.8 }}>{s} Orders</div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📭</div><h3>No orders found</h3></div>
          ) : filtered.map(order => (
            <div key={order.id} style={{ borderBottom: '1px solid var(--border)' }}>
              {/* Order Row */}
              <div
                style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer', flexWrap: 'wrap' }}
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                <div style={{ fontWeight: 700, fontSize: 15, minWidth: 80 }}>#{order.id}</div>
                <div style={{ flex: 1, minWidth: 150 }}>
                  <div style={{ fontWeight: 600 }}>{order.user.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.user.email}</div>
                </div>
                <div style={{ minWidth: 100 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>₹{order.total_amount.toFixed(2)}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.items.length} item(s)</div>
                </div>
                <div>{statusBadge(order.status)}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 90 }}>
                  {new Date(order.created_at).toLocaleDateString()}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {getNextStatus(order.status) && (
                    <button
                      className="btn btn-sm btn-primary"
                      disabled={updating === order.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusUpdate(order.id, getNextStatus(order.status));
                      }}
                    >
                      {updating === order.id ? '...' : `→ ${getNextStatus(order.status)}`}
                    </button>
                  )}
                  <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{expanded === order.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Expanded Details */}
              {expanded === order.id && (
                <div style={{ padding: '0 20px 20px', background: 'var(--surface2)' }}>
                  <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-muted)' }}>
                    📍 <strong>Ship to:</strong> {order.shipping_address}
                  </div>
                  <table style={{ width: '100%', fontSize: 13 }}>
                    <thead>
                      <tr>
                        <th>Drug</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map(item => (
                        <tr key={item.id}>
                          <td>{item.drug.name}</td>
                          <td>{item.quantity}</td>
                          <td>₹{item.unit_price.toFixed(2)}</td>
                          <td><strong>₹{item.subtotal.toFixed(2)}</strong></td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700, paddingTop: 12 }}>Grand Total:</td>
                        <td style={{ fontWeight: 800, fontSize: 15, color: 'var(--primary)', paddingTop: 12 }}>₹{order.total_amount.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
