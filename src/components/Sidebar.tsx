import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import {
  LayoutDashboard,
  FileCheck,
  GraduationCap,
  Users,
  LogOut,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  pendingCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ pendingCount }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <aside className="nexus-sidebar">
      <div>
        {/* Brand Box with Logo */}
        <div className="nexus-brand-box">
          <div className="nexus-brand-info">
            <img
              src="/welcome-logo.png"
              alt="Best-U Logo"
              className="nexus-brand-logo"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <span className="nexus-brand-name">Best-U</span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="nexus-nav-list">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nexus-nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-link-left">
              <span className="nav-icon-glyph" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <LayoutDashboard size={18} />
              </span>
              <span>Overview</span>
            </div>
          </NavLink>

          <NavLink
            to="/requests"
            className={({ isActive }) => `nexus-nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-link-left">
              <span className="nav-icon-glyph" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <FileCheck size={18} />
              </span>
              <span>Verification Queue</span>
            </div>
            {pendingCount > 0 && (
              <span className="nav-counter-badge">{pendingCount}</span>
            )}
          </NavLink>

          <NavLink
            to="/verified"
            className={({ isActive }) => `nexus-nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-link-left">
              <span className="nav-icon-glyph" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <GraduationCap size={18} />
              </span>
              <span>Verified Members</span>
            </div>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive }) => `nexus-nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="nav-link-left">
              <span className="nav-icon-glyph" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <Users size={18} />
              </span>
              <span>Member Management</span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="nexus-nav-item"
            style={{ background: 'transparent', width: '100%', cursor: 'pointer', textAlign: 'left', border: 'none' }}
          >
            <div className="nav-link-left">
              <span className="nav-icon-glyph" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <LogOut size={18} />
              </span>
              <span>Sign Out</span>
            </div>
            <ChevronRight size={14} className="nav-arrow-indicator" opacity={0.6} />
          </button>
        </nav>
      </div>

      {/* Bottom Promo Card */}
      <div className="sidebar-promo-card">
        <div className="promo-illustration" style={{ display: 'flex', justifyContent: 'center' }}>
          <Sparkles size={26} color="var(--accent-orange)" />
        </div>
        <div className="promo-title">Best-U Admin Suite</div>
        <p className="promo-sub">
          Review verification documents, monitor member metrics, and manage subscriptions.
        </p>
        <button
          className="promo-btn"
          onClick={() => navigate('/requests')}
        >
          Review Queue ({pendingCount})
        </button>
      </div>
    </aside>
  );
};

