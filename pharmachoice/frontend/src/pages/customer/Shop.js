import React, { useEffect, useState } from 'react';
import API from '../../api/client';
import { useCart } from '../../context/CartContext';

export default function Shop() {
  const [drugs, setDrugs] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const { addToCart, cart } = useCart();
  const [added, setAdded] = useState({});

  useEffect(() => {
    Promise.all([API.get('/drugs/'), API.get('/categories/')]).then(([d, c]) => {
      setDrugs(d.data);
      setCats(c.data);
      setLoading(false);
    });
  }, []);

  const handleAdd = (drug) => {
    addToCart(drug);
    setAdded(prev => ({ ...prev, [drug.id]: true }));
    setTimeout(() => setAdded(prev => ({ ...prev, [drug.id]: false })), 1500);
  };

  const filtered = drugs.filter(d =>
    d.stock > 0 &&
    (!search || d.name.toLowerCase().includes(search.toLowerCase())) &&
    (!filterCat || d.category_id === +filterCat)
  );

  const inCart = (id) => cart.find(i => i.drug.id === id);

  if (loading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">💊 Medicine Shop</h1>
          <p className="page-subtitle">{filtered.length} products available</p>
        </div>
      </div>

      {/* Filters */}
      <div className="search-bar">
        <input
          className="form-control"
          placeholder="🔍 Search medicines..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <select className="form-control" value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ maxWidth: 220 }}>
          <option value="">All Categories</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {(search || filterCat) && (
          <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setFilterCat(''); }}>Clear Filters</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No medicines found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {filtered.map(drug => (
            <DrugCard
              key={drug.id}
              drug={drug}
              onAdd={() => handleAdd(drug)}
              added={added[drug.id]}
              cartQty={inCart(drug.id)?.quantity || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DrugCard({ drug, onAdd, added, cartQty }) {
  return (
    <div style={styles.card}>
      <div style={styles.iconArea}>
        <span style={styles.icon}>💊</span>
        {drug.discount_percent > 0 && (
          <span style={styles.discountBadge}>{drug.discount_percent}% OFF</span>
        )}
      </div>
      <div style={styles.body}>
        <div style={styles.category}>{drug.category.name}</div>
        <h3 style={styles.name}>{drug.name}</h3>
        {drug.manufacturer && <div style={styles.mfr}>by {drug.manufacturer}</div>}

        <div style={styles.pricing}>
          <span style={styles.finalPrice}>₹{drug.discounted_price.toFixed(2)}</span>
          {drug.discount_percent > 0 && (
            <span style={styles.originalPrice}>₹{drug.original_price.toFixed(2)}</span>
          )}
        </div>

        <div style={styles.stockRow}>
          <span style={{ fontSize: 12, color: drug.stock < 10 ? 'var(--warning)' : 'var(--success)' }}>
            {drug.stock < 10 ? `⚠️ Only ${drug.stock} left` : `✅ In stock`}
          </span>
          {cartQty > 0 && (
            <span style={styles.cartTag}>🛒 {cartQty} in cart</span>
          )}
        </div>

        <button
          className={`btn ${added ? 'btn-success' : 'btn-primary'}`}
          style={{ width: '100%', marginTop: 12 }}
          onClick={onAdd}
          disabled={drug.stock === 0}
        >
          {added ? '✅ Added!' : cartQty > 0 ? `🛒 Add More` : '🛒 Add to Cart'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: '#fff', borderRadius: 14, overflow: 'hidden',
    border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  iconArea: {
    background: 'linear-gradient(135deg, #e8f1fc, #f0f7ff)',
    padding: '28px 20px', textAlign: 'center', position: 'relative',
  },
  icon: { fontSize: 52 },
  discountBadge: {
    position: 'absolute', top: 10, right: 10,
    background: 'var(--danger)', color: '#fff',
    padding: '3px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
  },
  body: { padding: '16px 18px' },
  category: { fontSize: 11, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 },
  name: { fontSize: 16, fontWeight: 700, marginBottom: 4, fontFamily: "'Plus Jakarta Sans', sans-serif" },
  mfr: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 },
  pricing: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 },
  finalPrice: { fontSize: 22, fontWeight: 800, color: 'var(--primary)', fontFamily: "'Plus Jakarta Sans', sans-serif" },
  originalPrice: { fontSize: 13, color: 'var(--text-muted)', textDecoration: 'line-through' },
  stockRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 },
  cartTag: { background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 20, fontWeight: 600 },
};
