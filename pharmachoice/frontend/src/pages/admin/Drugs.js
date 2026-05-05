import React, { useEffect, useState } from 'react';
import API from '../../api/client';

const emptyForm = { name: '', category_id: '', original_price: '', discount_percent: '', stock: '', description: '', manufacturer: '' };

export default function AdminDrugs() {
  const [drugs, setDrugs] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');

  const fetchAll = async () => {
    const [d, c] = await Promise.all([API.get('/drugs/'), API.get('/categories/')]);
    setDrugs(d.data);
    setCats(c.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true); };
  const openEdit = (drug) => {
    setEditing(drug);
    setForm({
      name: drug.name, category_id: drug.category_id,
      original_price: drug.original_price, discount_percent: drug.discount_percent,
      stock: drug.stock, description: drug.description || '', manufacturer: drug.manufacturer || ''
    });
    setError('');
    setModal(true);
  };

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  const previewPrice = () => {
    const p = parseFloat(form.original_price) || 0;
    const d = parseFloat(form.discount_percent) || 0;
    return (p - p * d / 100).toFixed(2);
  };

  const handleSave = async () => {
    if (!form.name || !form.category_id || !form.original_price || form.stock === '') return setError('Please fill all required fields');
    setSaving(true); setError('');
    const payload = { ...form, category_id: +form.category_id, original_price: +form.original_price, discount_percent: +form.discount_percent, stock: +form.stock };
    try {
      if (editing) { await API.put(`/drugs/${editing.id}`, payload); }
      else { await API.post('/drugs/', payload); }
      setModal(false);
      fetchAll();
    } catch (err) { setError(err.response?.data?.detail || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this drug?')) return;
    try { await API.delete(`/drugs/${id}`); fetchAll(); }
    catch (err) { alert(err.response?.data?.detail || 'Delete failed'); }
  };

  const filtered = drugs.filter(d =>
    (!search || d.name.toLowerCase().includes(search.toLowerCase())) &&
    (!filterCat || d.category_id === +filterCat)
  );

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">💊 Drug Inventory</h1>
          <p className="page-subtitle">{drugs.length} drugs in system</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>➕ Add Drug</button>
      </div>

      {/* Filters */}
      <div className="search-bar">
        <input className="form-control" placeholder="🔍 Search by name..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
        <select className="form-control" value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ maxWidth: 200 }}>
          <option value="">All Categories</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {(search || filterCat) && (
          <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setFilterCat(''); }}>Clear</button>
        )}
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Drug Name</th>
                  <th>Category</th>
                  <th>MRP</th>
                  <th>Discount</th>
                  <th>Final Price</th>
                  <th>Stock</th>
                  <th>Manufacturer</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No drugs found</td></tr>
                ) : filtered.map((drug, i) => (
                  <tr key={drug.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                    <td><strong>{drug.name}</strong></td>
                    <td><span className="badge badge-primary">{drug.category.name}</span></td>
                    <td>₹{drug.original_price.toFixed(2)}</td>
                    <td>
                      {drug.discount_percent > 0
                        ? <span className="badge badge-success">{drug.discount_percent}% off</span>
                        : <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td><strong style={{ color: 'var(--success)' }}>₹{drug.discounted_price.toFixed(2)}</strong></td>
                    <td>
                      <span style={{ fontWeight: 700, color: drug.stock < 10 ? (drug.stock === 0 ? 'var(--danger)' : 'var(--warning)') : 'var(--success)' }}>
                        {drug.stock}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{drug.manufacturer || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-sm btn-outline" onClick={() => openEdit(drug)}>✏️</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(drug.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 580 }}>
            <div className="modal-header">
              <h3>{editing ? '✏️ Edit Drug' : '➕ Add Drug'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-danger">⚠️ {error}</div>}
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Drug Name *</label>
                  <input className="form-control" value={form.name} onChange={set('name')} placeholder="e.g. Dolo 650" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-control" value={form.category_id} onChange={set('category_id')}>
                    <option value="">Select category</option>
                    {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Original Price (₹) *</label>
                  <input className="form-control" type="number" min="0" step="0.01" value={form.original_price} onChange={set('original_price')} placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount %</label>
                  <input className="form-control" type="number" min="0" max="100" value={form.discount_percent} onChange={set('discount_percent')} placeholder="0" />
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Stock *</label>
                  <input className="form-control" type="number" min="0" value={form.stock} onChange={set('stock')} placeholder="0" />
                </div>
                <div className="form-group">
                  <label className="form-label">Manufacturer</label>
                  <input className="form-control" value={form.manufacturer} onChange={set('manufacturer')} placeholder="e.g. Cipla" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description} onChange={set('description')} placeholder="Optional description..." />
              </div>
              {form.original_price > 0 && (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '12px 16px', fontSize: 14 }}>
                  ✅ <strong>Calculated Final Price:</strong> ₹{previewPrice()}
                  {+form.discount_percent > 0 && <span style={{ color: 'var(--success)', marginLeft: 8 }}>({form.discount_percent}% off ₹{(+form.original_price).toFixed(2)})</span>}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Add Drug'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
