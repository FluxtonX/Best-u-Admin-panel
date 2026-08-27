import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from '../services/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  Search,
  RefreshCw,
  Sun,
  Moon,
  Bell,
  Settings,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { NotificationsDropdown } from './NotificationsDropdown';
import { SettingsModal } from './SettingsModal';
import { ProfileDropdown } from './ProfileDropdown';
import { GlobalSearchDropdown } from './GlobalSearchDropdown';

interface TopNavbarProps {
  onSearchChange?: (val: string) => void;
  searchValue?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onSearchChange,
  searchValue = '',
  onRefresh,
  isRefreshing = false,
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [pendingAlertsCount, setPendingAlertsCount] = useState(0);
  const [syncToast, setSyncToast] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const user = auth.currentUser;
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'A';

  // 1. Initial theme load & body attribute setup
  useEffect(() => {
    const savedTheme = (localStorage.getItem('best_u_admin_theme') as 'dark' | 'light') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  // 2. Real-time pending verification counter for dynamic badge
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const pending = snapshot.docs.filter(
        (doc) => doc.data().verificationStatus === 'pending'
      ).length;
      setPendingAlertsCount(pending);
    });
    return () => unsub();
  }, []);

  // 3. Click outside handler to close open popovers
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfile(false);
      }
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Theme toggle action
  const handleToggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('best_u_admin_theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  // Trigger manual sync with user feedback
  const handleRefreshClick = () => {
    if (onRefresh) {
      onRefresh();
      setSyncToast(true);
      setTimeout(() => setSyncToast(false), 2200);
    }
  };

  return (
    <>
      <header className="nexus-topbar">
        {/* Search Box with Live Dropdown */}
        <div className="topbar-search-box" ref={searchRef}>
          <span
            className="search-glyph"
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            <Search size={16} opacity={0.6} />
          </span>
          <input
            type="text"
            placeholder="Search members, verification requests, ID numbers..."
            value={searchValue}
            onChange={(e) => {
              onSearchChange?.(e.target.value);
              setShowSearchDropdown(true);
            }}
            onFocus={() => {
              if (searchValue.trim()) setShowSearchDropdown(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setShowSearchDropdown(false);
            }}
          />

          {showSearchDropdown && (
            <GlobalSearchDropdown
              searchQuery={searchValue}
              onClose={() => setShowSearchDropdown(false)}
            />
          )}
        </div>

        {/* Right Control Icons */}
        <div className="topbar-right-controls">
          {/* Sync Feedback Toast */}
          {syncToast && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                borderRadius: 20,
                background: 'rgba(0, 210, 180, 0.15)',
                border: '1px solid rgba(0, 210, 180, 0.3)',
                color: 'var(--accent-teal)',
                fontSize: 11.5,
                fontWeight: 700,
                animation: 'fadeIn 0.2s ease',
              }}
            >
              <Check size={13} /> Synced Live
            </div>
          )}

          {/* Sync/Refresh button */}
          <button
            className="icon-control-btn"
            title="Synchronize live Firestore data"
            onClick={handleRefreshClick}
            disabled={isRefreshing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RefreshCw
              size={16}
              style={{
                animation: isRefreshing ? 'spin 0.8s linear infinite' : 'none',
              }}
            />
          </button>

          {/* Dark/Light mode toggle */}
          <button
            className="icon-control-btn"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            onClick={handleToggleTheme}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {theme === 'dark' ? (
              <Sun size={16} />
            ) : (
              <Moon size={16} color="var(--primary)" />
            )}
          </button>

          {/* Notifications Bell */}
          <div style={{ position: 'relative' }} ref={notificationsRef}>
            <button
              className="icon-control-btn"
              title="System notifications & alerts"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfile(false);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: showNotifications
                  ? 'rgba(255, 107, 0, 0.15)'
                  : undefined,
                borderColor: showNotifications
                  ? 'var(--primary)'
                  : undefined,
              }}
            >
              <Bell size={16} />
              {pendingAlertsCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    minWidth: 16,
                    height: 16,
                    padding: '0 4px',
                    borderRadius: 10,
                    background: 'var(--accent-pink)',
                    color: '#fff',
                    fontSize: 9.5,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1.5px solid var(--bg-topbar)',
                    boxShadow: '0 2px 6px rgba(255, 51, 102, 0.4)',
                  }}
                >
                  {pendingAlertsCount > 9 ? '9+' : pendingAlertsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <NotificationsDropdown
                onClose={() => setShowNotifications(false)}
              />
            )}
          </div>

          {/* Settings Gear */}
          <button
            className="icon-control-btn"
            title="Console preferences & system tools"
            onClick={() => setShowSettings(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Settings size={16} />
          </button>

          {/* Super Admin Profile Avatar Pill */}
          <div style={{ position: 'relative' }} ref={profileRef}>
            <div
              className="topbar-avatar-pill"
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
              }}
              style={{
                borderColor: showProfile ? 'var(--primary)' : undefined,
                background: showProfile
                  ? 'rgba(255, 107, 0, 0.12)'
                  : undefined,
              }}
            >
              <div className="topbar-avatar-img">{userInitial}</div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                  }}
                >
                  {user?.email ? user.email.split('@')[0] : 'Administrator'}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    color: 'var(--accent-teal)',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <ShieldCheck size={10} /> Super Admin
                </span>
              </div>
            </div>

            {showProfile && (
              <ProfileDropdown
                onClose={() => setShowProfile(false)}
                onOpenSettings={() => {
                  setShowProfile(false);
                  setShowSettings(true);
                }}
              />
            )}
          </div>
        </div>
      </header>

      {/* Global System Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </>
  );
};
