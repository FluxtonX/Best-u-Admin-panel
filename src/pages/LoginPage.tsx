import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  Zap,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleQuickFill = () => {
    setEmail('admin@bestu.com');
    setPassword('Admin@123456');
    setError('');
  };

  const handleQuickLogin = async () => {
    setEmail('admin@bestu.com');
    setPassword('Admin@123456');
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, 'admin@bestu.com', 'Admin@123456');
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Invalid administrator credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-stage">
      <div className="login-card-box">
        {/* Brand Header with official welcome-logo */}
        <div className="login-brand-header">
          <img
            src="/welcome-logo.png"
            alt="Best-U Logo"
            className="login-logo-large"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <h1 style={{ fontSize: 26, fontWeight: 900, letterSpacing: -0.5 }}>
            Best-U Admin Console
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, marginTop: 4 }}>
            Sign in to manage member credentials, verification queues & subscriptions
          </p>
        </div>

        {/* Quick Testing Bar */}
        <div className="login-demo-bar">
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.8px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Zap size={12} /> Demo Admin Account
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              admin@bestu.com
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={handleQuickFill}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--border-medium)',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Fill
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleQuickLogin}
              style={{
                background: 'linear-gradient(135deg, #FF6B00 0%, #FF8533 100%)',
                border: 'none',
                color: '#fff',
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 2px 10px rgba(255, 107, 0, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Sparkles size={13} /> 1-Click Login
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--danger-subtle)',
              border: '1px solid rgba(255, 71, 87, 0.3)',
              borderRadius: 12,
              color: '#ff6b6b',
              fontSize: 13,
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group-block">
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Mail size={13} /> Admin Email Address
            </label>
            <input
              type="email"
              required
              className="form-input-styled"
              placeholder="admin@bestu.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group-block">
            <label style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Lock size={13} /> Password
            </label>
            <input
              type="password"
              required
              className="form-input-styled"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-solid-primary"
            style={{
              width: '100%',
              justifyContent: 'center',
              marginTop: 10,
              padding: '14px',
              fontSize: 15,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {loading ? 'Authenticating with Firebase...' : (
              <>
                Sign In to Admin Console <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <ShieldCheck size={14} color="var(--accent-teal)" /> Protected by Firebase Authentication & Secure Firestore Rules
        </div>
      </div>
    </div>
  );
};

