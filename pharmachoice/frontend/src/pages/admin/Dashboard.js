import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/client';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ drugs: 0, categories: 0, orders: 0, users: 0 });
  const [lowStock, setLowStock] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [drugs, cats, orders, users, low] = await Promise.all([
          API.get('/drugs/'),
          API.get('/categories/'),
          API.get('/orders/'),
          API.get('/users/'),
          API.get('/drugs/low-stock'),
        ]);
        setStats({
          drugs: drugs.data.length,
          categories: cats.data.length,
          orders: orders.data.length,
          users: users.data.length,
        });
        setLowStock(low.data);
        setRecentOrders(orders.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  const statCards = [
    { icon: '💊', label: 'Total Drugs', value: stats.drugs, color: '#e8f1fc', accent: 'var(--primary)' },
    { icon: '🏷️', label: 'Categories', value: stats.categories, color: '#f0fdf4', accent: 'var(--success)' },
    { icon: '📦', label: 'Total Orders', value: stats.orders, color: '#fffbeb', accent: 'var(--warning)' },
    { icon: '👤', label: 'Customers', value: stats.users, color: '#fdf4ff', accent: 'var(--info)' },
  ];

  const statusBadge = (s) => {
    const map = { Pending: 'badge-warning', Shipped: 'badge-info', Delivered: 'badge-success' };
    return <span className={`badge ${map[s] || 'badge-primary'}`}>{s}</span>;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Welcome back! Here's what's happening today.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.color }}>
              <span>{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Low Stock Alert */}
        <div className="card">
          <div className="card-header" style={{ background: '#fff5f5' }}>
            <h3 style={{ color: '#c53030', display: 'flex', alignItems: 'center', gap: 8 }}>
              🚨 Low Stock Alert
              {lowStock.length > 0 && (
                <span className="badge badge-danger">{lowStock.length} items</span>
              )}
            </h3>
            <Link to="/admin/drugs" className="btn btn-sm btn-outline">View All</Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {lowStock.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-icon">✅</div>
                <h3>All stock levels are good!</h3>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Drug Name</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStock.map(drug => (
                      <tr key={drug.id}>
                        <td><strong>{drug.name}</strong></td>
                        <td><span className="badge badge-primary">{drug.category.name}</span></td>
                        <td>
                          <span style={{ color: drug.stock === 0 ? 'var(--danger)' : 'var(--warning)', fontWeight: 700 }}>
                            {drug.stock === 0 ? '⛔ Out of stock' : `⚠️ ${drug.stock} left`}
                          </span>
                        </td>
                        <td>
                          <Link to={`/admin/drugs`} className="btn btn-sm btn-warning">
                            🔄 Restock
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <h3>📋 Recent Orders</h3>
            <Link to="/admin/orders" className="btn btn-sm btn-outline">View All</Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentOrders.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px' }}>
                <div className="empty-icon">📭</div>
                <h3>No orders yet</h3>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map(o => (
                      <tr key={o.id}>
                        <td><strong>#{o.id}</strong></td>
                        <td>{o.user.name}</td>
                        <td><strong>₹{o.total_amount.toFixed(2)}</strong></td>
                        <td>{statusBadge(o.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3>⚡ Quick Actions</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/admin/drugs" className="btn btn-primary">➕ Add New Drug</Link>
            <Link to="/admin/categories" className="btn btn-outline">🏷️ Manage Categories</Link>
            <Link to="/admin/orders" className="btn btn-outline">📦 View Orders</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
