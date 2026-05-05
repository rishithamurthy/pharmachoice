import React, { useEffect, useState } from 'react';
import API from '../../api/client';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCats = async () => {
    const res = await API.get('/categories/');
    setCategories(res.data);
    setLoading(false);
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: '', description: '' }); setError(''); setModal(true); };
  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, description: cat.description || '' }); setError(''); setModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return setError('Name is required');
    setSaving(true); setError('');
    try {
      if (editing) {
        await API.put(`/categories/${editing.id}`, form);
      } else {
        await API.post('/categories/', form);
      }
      setModal(false);
      fetchCats();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await API.delete(`/categories/${id}`);
      fetchCats();
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed');
    }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">🏷️ Categories</h1>
          <p className="page-subtitle">Manage drug categories</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>➕ Add Category</button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {categories.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏷️</div>
              <h3>No categories yet</h3>
              <p>Click "Add Category" to get started</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, i) => (
                    <tr key={cat.id}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td><strong>{cat.name}</strong></td>
                      <td style={{ color: 'var(--text-muted)' }}>{cat.description || '—'}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{new Date(cat.created_at).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-sm btn-outline" onClick={() => openEdit(cat)}>✏️ Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(cat.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? '✏️ Edit Category' : '➕ New Category'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger">⚠️ {error}</div>}
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Cold & Flu" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Short description..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
