import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'admin' ? '/admin' : '/shop');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&family=DM+Sans:wght@400;500;600&display=swap');

        .login-page * { box-sizing: border-box; margin: 0; padding: 0; }

        .login-page {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          background: #f0f6ff;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── Top Navbar ── */
        .login-navbar {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          background: rgba(255,255,255,0.95);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid rgba(226,232,244,0.8);
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
        }

        .login-brand {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }

        .login-brand-text {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 20px;
          font-weight: 800;
          color: #1a6bcc;
          letter-spacing: -0.3px;
        }

        .login-nav-btns {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .login-nav-btn {
          padding: 8px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
        }

        .login-nav-btn-ghost {
          background: transparent;
          border: 1.5px solid #d1dff0;
          color: #1e2d4a;
        }

        .login-nav-btn-ghost:hover {
          background: #f0f6ff;
          border-color: #1a6bcc;
          color: #1a6bcc;
        }

        .login-nav-btn-solid {
          background: #1a6bcc;
          border: 1.5px solid #1a6bcc;
          color: #fff;
        }

        .login-nav-btn-solid:hover {
          background: #1254a8;
        }

        /* ── Hero area ── */
        .login-hero {
          margin-top: 64px;
          position: relative;
         
          display: flex;
          align-items: stretch;
          overflow: hidden;
        }

        /* ── Background pharmacy image covering full hero ── */
        .login-bg-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center right;
        }

        /* ── Light blue overlay on left side ── */
        .login-bg-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            rgba(219, 234, 254, 0.92) 0%,
            rgba(219, 234, 254, 0.88) 30%,
            rgba(219, 234, 254, 0.65) 55%,
            rgba(219, 234, 254, 0.15) 75%,
            transparent 100%
          );
          pointer-events: none;
        }

        /* ── Left content (text + features) ── */
        .login-left {
          position: relative;
          z-index: 2;
          flex: 1 1 auto;
          display: flex;
          align-items: center;
          padding: 60px 56px 60px 60px;
          max-width: 560px;
        }

        .login-left-inner {
          max-width: 400px;
        }

        /* Decorative plus signs */
        .login-plus {
          position: absolute;
          z-index: 3;
          font-size: 28px;
          font-weight: 300;
          color: #1a6bcc;
          opacity: 0.3;
          line-height: 1;
          user-select: none;
          pointer-events: none;
        }

        .login-hero-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 48px;
          font-weight: 900;
          line-height: 1.1;
          color: #1a2e4a;
          margin-bottom: 18px;
        }

        .login-hero-accent {
          color: #1a6bcc;
        }

        .login-hero-sub {
          font-size: 15.5px;
          line-height: 1.65;
          color: #4a6080;
          margin-bottom: 42px;
          max-width: 320px;
        }

        .login-features {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .login-feature {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .login-feature-icon {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: rgba(255,255,255,0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 10px rgba(26,107,204,0.12);
        }

        .login-feature-title {
          font-size: 14px;
          font-weight: 700;
          color: #1a2e4a;
          margin-bottom: 2px;
        }

        .login-feature-sub {
          font-size: 12.5px;
          color: #6b8299;
        }

        /* ── Right: Card column ── */
        .login-right {
          position: relative;
          z-index: 2;
          flex: 0 0 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px 40px 60px 20px;
        }

        /* ── Login card ── */
        .login-card {
          background: rgba(255,255,255,0.97);
          border-radius: 22px;
          padding: 44px 40px;
          width: 100%;
          max-width: 400px;
          box-shadow:
            0 20px 60px rgba(26,107,204,0.14),
            0 4px 16px rgba(0,0,0,0.06),
            inset 0 1px 0 rgba(255,255,255,0.9);
          border: 1px solid rgba(226,232,244,0.6);
        }

        .login-logo-area {
          text-align: center;
          margin-bottom: 30px;
        }

        .login-logo-text {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 23px;
          font-weight: 800;
          color: #1a6bcc;
          letter-spacing: -0.3px;
          margin: 10px 0 4px;
        }

        .login-logo-sub {
          font-size: 14px;
          color: #7a8fa8;
        }

        .login-error {
          background: #fff5f5;
          border: 1px solid #fecaca;
          color: #c53030;
          border-radius: 10px;
          padding: 11px 14px;
          font-size: 13px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .login-field label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #7a8fa8;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          left: 14px;
          display: flex;
          align-items: center;
          pointer-events: none;
          z-index: 1;
        }

        .login-input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          border-radius: 11px;
          border: 1.5px solid #e2e8f4;
          background: #f8fbff;
          font-size: 14.5px;
          color: #1e2d4a;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }

        .login-input:focus {
          border-color: #1a6bcc;
          background: #fff;
          box-shadow: 0 0 0 3.5px rgba(26,107,204,0.1);
        }

        .login-input::placeholder { color: #aab4c4; }

        .login-eye-btn {
          position: absolute;
          right: 13px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 4px;
          color: #9aaabb;
          z-index: 1;
          transition: color 0.15s;
        }

        .login-eye-btn:hover { color: #1a6bcc; }

        .login-submit-btn {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #1a6bcc 0%, #2563eb 100%);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 15.5px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          margin-top: 4px;
          box-shadow: 0 6px 20px rgba(26,107,204,0.38);
          transition: transform 0.15s, box-shadow 0.15s, opacity 0.2s;
          letter-spacing: 0.3px;
        }

        .login-submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 28px rgba(26,107,204,0.45);
        }

        .login-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .login-divider {
          display: flex;
          align-items: center;
          gap: 14px;
          margin: 6px 0 2px;
        }

        .login-divider-line {
          flex: 1;
          height: 1px;
          background: #e8edf6;
        }

        .login-divider-text {
          font-size: 12px;
          color: #b0bbc8;
        }

        .login-register-row {
          text-align: center;
          font-size: 13.5px;
          color: #7a8fa8;
          margin-top: 2px;
        }

        .login-register-link {
          color: #1a6bcc;
          font-weight: 700;
          text-decoration: none;
        }

        .login-register-link:hover {
          text-decoration: underline;
        }

        /* Medicines bottom decoration */
        .login-medicines-decor {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 420px;
          height: 180px;
          pointer-events: none;
          z-index: 3;
          overflow: hidden;
        }

        @media (max-width: 960px) {
          .login-left { padding: 40px 32px; }
          .login-right { flex: 0 0 380px; }
        }

        @media (max-width: 768px) {
          .login-hero { flex-direction: column; }
          .login-left { max-width: 100%; padding: 40px 24px 20px; }
          .login-right { flex: 1; padding: 20px 24px 40px; }
        }
      `}</style>

      <div className="login-page">
        {/* ── Navbar ── */}
        <nav className="login-navbar">
          <a href="/" className="login-brand">
            <CapsuleLogo />
            <span className="login-brand-text">PharmaChoice</span>
          </a>
          <div className="login-nav-btns">
            <Link to="/login" className="login-nav-btn login-nav-btn-ghost">Login</Link>
            <Link to="/register" className="login-nav-btn login-nav-btn-solid">Register</Link>
          </div>
        </nav>

        {/* ── Hero ── */}
        <div className="login-hero">
          {/* Real pharmacy background image */}
          <img
            className="login-bg-image"
            src="https://images.unsplash.com/photo-1576602976047-174e57a47881?w=1600&q=85&auto=format&fit=crop"
            alt=""
            aria-hidden="true"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=1600&q=80&auto=format&fit=crop';
            }}
          />

          {/* Gradient overlay — light blue fade from left */}
          <div className="login-bg-overlay" />

          {/* Decorative + marks */}
          <span className="login-plus" style={{ top: 52, left: 44 }}>+</span>
          <span className="login-plus" style={{ top: 240, right: 490, opacity: 0.18 }}>+</span>
          <span className="login-plus" style={{ bottom: 100, left: 168, opacity: 0.22 }}>+</span>

          {/* ── Left panel ── */}
          <div className="login-left">
            <div className="login-left-inner">
              <h1 className="login-hero-title">
                Your Health,<br />
                <span className="login-hero-accent">Our Priority</span>
              </h1>
              <p className="login-hero-sub">
                Get genuine medicines, health products and wellness essentials
                delivered to your doorstep.
              </p>
              <div className="login-features">
                <FeatureRow
                  icon={<ShieldSVG />}
                  title="100% Genuine Medicines"
                  sub="Authentic products you can trust"
                />
                <FeatureRow
                  icon={<TruckSVG />}
                  title="Fast & Reliable Delivery"
                  sub="On-time delivery, every time"
                />
                <FeatureRow
                  icon={<PhoneSVG />}
                  title="24/7 Customer Support"
                  sub="We're here to help you always"
                />
              </div>
            </div>
          </div>

          {/* ── Right panel — Card ── */}
          <div className="login-right">
            <div className="login-card">
              {/* Logo */}
              <div className="login-logo-area">
                <CapsuleLogo size={52} />
                <div className="login-logo-text">PharmaChoice</div>
                <div className="login-logo-sub">Sign in to your account</div>
              </div>

              {/* Error */}
              {error && (
                <div className="login-error">
                  <WarningIcon /> {error}
                </div>
              )}

              {/* Form */}
              <form className="login-form" onSubmit={handleSubmit}>
                <div className="login-field">
                  <label>Email Address</label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon"><MailSVG /></span>
                    <input
                      className="login-input"
                      type="email"
                      required
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label>Password</label>
                  <div className="login-input-wrap">
                    <span className="login-input-icon"><LockSVG /></span>
                    <input
                      className="login-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      style={{ paddingRight: 44 }}
                      value={form.password}
                      onChange={e => setForm({ ...form, password: e.target.value })}
                    />
                    <button
                      type="button"
                      className="login-eye-btn"
                      onClick={() => setShowPassword(v => !v)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOffSVG /> : <EyeSVG />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="login-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In →'}
                </button>
              </form>

              <div className="login-divider">
                <div className="login-divider-line" />
                <span className="login-divider-text">or</span>
                <div className="login-divider-line" />
              </div>

              <p className="login-register-row">
                Don't have an account?{' '}
                <Link to="/register" className="login-register-link">Create one</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Feature Row ──────────────────────────────────────── */
function FeatureRow({ icon, title, sub }) {
  return (
    <div className="login-feature">
      <div className="login-feature-icon">{icon}</div>
      <div>
        <div className="login-feature-title">{title}</div>
        <div className="login-feature-sub">{sub}</div>
      </div>
    </div>
  );
}

/* ── SVG Icons ───────────────────────────────────────── */
function CapsuleLogo({ size = 36 }) {
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 64 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="64" height="36" rx="18" fill="none" />
      <rect x="2" y="2" width="28" height="32" rx="16" fill="#1a6bcc" />
      <rect x="34" y="2" width="28" height="32" rx="16" fill="#f87171" />
      <line x1="33" y1="2" x2="33" y2="34" stroke="white" strokeWidth="2" />
    </svg>
  );
}

function MailSVG() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8ba3c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <polyline points="2,4 12,13 22,4"/>
    </svg>
  );
}

function LockSVG() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8ba3c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}

function EyeSVG() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function EyeOffSVG() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

function ShieldSVG() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a6bcc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <polyline points="9,12 11,14 15,10"/>
    </svg>
  );
}

function TruckSVG() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a6bcc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="3" width="15" height="13" rx="1"/>
      <polygon points="16,8 20,8 23,11 23,16 16,16 16,8"/>
      <circle cx="5.5" cy="18.5" r="2.5"/>
      <circle cx="18.5" cy="18.5" r="2.5"/>
    </svg>
  );
}

function PhoneSVG() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a6bcc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.39 2 2 0 0 1 3.58 1H6.6a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.71 8.77a16 16 0 0 0 7.51 7.51l1.13-1.14a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );
}