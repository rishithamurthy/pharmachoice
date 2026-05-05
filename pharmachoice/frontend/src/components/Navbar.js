import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        {/* Brand */}
        <Link to="/" style={styles.brand}>
          <span style={styles.brandIcon}>💊</span>
          <span>PharmaChoice</span>
        </Link>

        {/* Nav Links */}
        {user && (
          <div style={styles.links}>
            {user.role === 'admin' ? (
              <>
                <NavLink to="/admin" label="Dashboard" active={location.pathname === '/admin'} />
                <NavLink to="/admin/categories" label="Categories" active={isActive('/admin/categories')} />
                <NavLink to="/admin/drugs" label="Drugs" active={isActive('/admin/drugs')} />
                <NavLink to="/admin/orders" label="Orders" active={isActive('/admin/orders')} />
              </>
            ) : (
              <>
                <NavLink to="/shop" label="Shop" active={isActive('/shop')} />
                <NavLink to="/my-orders" label="My Orders" active={isActive('/my-orders')} />
                <Link to="/cart" style={styles.cartBtn}>
                  🛒 Cart
                  {itemCount > 0 && <span style={styles.cartBadge}>{itemCount}</span>}
                </Link>
              </>
            )}
          </div>
        )}

        {/* Right side */}
        <div style={styles.right}>
          {user ? (
            <>
              <div style={styles.userInfo}>
                <div style={styles.avatar}>{user.name?.[0]?.toUpperCase()}</div>
                <div style={styles.userName}>
                  <div style={styles.nameText}>{user.name}</div>
                  <div style={styles.roleText}>{user.role === 'admin' ? '🛡️ Admin' : '👤 Customer'}</div>
                </div>
              </div>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link to="/login" style={{ ...styles.logoutBtn, textDecoration: 'none' }}>Login</Link>
              <Link to="/register" style={{ ...styles.logoutBtn, background: 'var(--primary)', color: '#fff', textDecoration: 'none' }}>Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, label, active }) {
  return (
    <Link to={to} style={{
      ...styles.navLink,
      ...(active ? styles.navLinkActive : {})
    }}>{label}</Link>
  );
}

const styles = {
  nav: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
    background: '#fff', borderBottom: '1px solid var(--border)',
    boxShadow: '0 2px 8px rgba(26,107,204,0.07)', height: 'var(--navbar-h)',
  },
  inner: {
    maxWidth: 1280, margin: '0 auto', padding: '0 24px',
    height: '100%', display: 'flex', alignItems: 'center', gap: 24,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 8,
    textDecoration: 'none', fontSize: 20, fontWeight: 800,
    fontFamily: "'Plus Jakarta Sans', sans-serif", color: 'var(--primary)',
    flexShrink: 0,
  },
  brandIcon: { fontSize: 24 },
  links: { display: 'flex', gap: 4, alignItems: 'center', flex: 1 },
  navLink: {
    padding: '7px 14px', borderRadius: 8, fontSize: 14, fontWeight: 600,
    color: 'var(--text-muted)', textDecoration: 'none', transition: 'all 0.15s',
  },
  navLinkActive: { background: 'var(--primary-light)', color: 'var(--primary)' },
  cartBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6, position: 'relative',
    padding: '7px 14px', borderRadius: 8, fontSize: 14, fontWeight: 600,
    color: 'var(--primary)', textDecoration: 'none', background: 'var(--primary-light)',
  },
  cartBadge: {
    position: 'absolute', top: -4, right: -4, background: 'var(--danger)',
    color: '#fff', borderRadius: '50%', width: 18, height: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 700,
  },
  right: { display: 'flex', alignItems: 'center', gap: 14, marginLeft: 'auto' },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 15, fontWeight: 700,
  },
  userName: {},
  nameText: { fontSize: 14, fontWeight: 700, lineHeight: 1.2 },
  roleText: { fontSize: 12, color: 'var(--text-muted)' },
  logoutBtn: {
    padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
    background: 'var(--surface2)', border: '1.5px solid var(--border)',
    cursor: 'pointer', color: 'var(--text)',
  },
};
