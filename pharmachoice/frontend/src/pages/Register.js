import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', pin_code: '', address: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (!/^\d{6}$/.test(form.pin_code)) return setError('PIN code must be 6 digits');
    if (!/^\d{10}$/.test(form.phone)) return setError('Phone must be 10 digits');
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, pin_code: form.pin_code, address: form.address, password: form.password });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>💊</div>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Join PharmaChoice today</p>
        </div>

        {error && <div className="alert alert-danger">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" type="text" required placeholder="John Doe" value={form.name} onChange={set('name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" required placeholder="you@example.com" value={form.email} onChange={set('email')} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone (10 digits)</label>
              <input className="form-control" type="tel" required placeholder="9876543210" maxLength={10} value={form.phone} onChange={set('phone')} />
            </div>
            <div className="form-group">
              <label className="form-label">PIN Code (6 digits)</label>
              <input className="form-control" type="text" required placeholder="560001" maxLength={6} value={form.pin_code} onChange={set('pin_code')} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Delivery Address</label>
            <textarea className="form-control" required rows={2} placeholder="House no, Street, City, State" value={form.address} onChange={set('address')} />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" required placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-control" type="password" required placeholder="Repeat password" value={form.confirm} onChange={set('confirm')} />
            </div>
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account →'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #e8f1fc 0%, #f4f7fc 50%, #ede9fe 100%)',
    padding: 20,
  },
  card: {
    background: '#fff', borderRadius: 16, padding: '36px',
    width: '100%', maxWidth: 560, boxShadow: '0 8px 40px rgba(26,107,204,0.14)',
    border: '1px solid var(--border)',
  },
  header: { textAlign: 'center', marginBottom: 24 },
  logo: { fontSize: 40, marginBottom: 6 },
  title: { fontSize: 24, fontWeight: 800, color: 'var(--primary)', fontFamily: "'Plus Jakarta Sans', sans-serif" },
  subtitle: { fontSize: 14, color: 'var(--text-muted)', marginTop: 4 },
  footer: { textAlign: 'center', marginTop: 18, fontSize: 14, color: 'var(--text-muted)' },
};
