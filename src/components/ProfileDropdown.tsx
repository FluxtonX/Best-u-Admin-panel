import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import {
  ShieldCheck,
  LogOut,
  Copy,
  Check,
  Settings,
  User,
} from 'lucide-react';

interface ProfileDropdownProps {
  onClose: () => void;
  onOpenSettings: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  onClose,
  onOpenSettings,
}) => {
  const [copied, setCopied] = useState(false);
  const user = auth.currentUser;
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : 'A';
  const email = user?.email || 'admin@bestu.com';

  const handleCopyUid = () => {
    if (user?.uid) {
      navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      window.location.href = '/login';
    } catch (e: any) {
      alert(`Sign out error: ${e.message}`);
    }
  };

  return (
    <div
      className="dropdown-menu-container"
      style={{
        position: 'absolute',
        top: 52,
        right: 0,
        width: 280,
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        zIndex: 1000,
        backdropFilter: 'blur(20px)',
        overflow: 'hidden',
      }}
    >
      {/* User Header */}
      <div
        style={{
          padding: '18px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(255, 255, 255, 0.02)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FF6B00 0%, #FF8C42 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 900,
            fontSize: 16,
            boxShadow: '0 4px 12px rgba(255, 107, 0, 0.4)',
          }}
        >
          {userInitial}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {email.split('@')[0]}
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              marginTop: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {email}
          </div>
          <div
            style={{
              fontSize: 9.5,
              color: 'var(--accent-teal)',
              fontWeight: 800,
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              marginTop: 3,
            }}
          >
            <ShieldCheck size={11} /> Super Administrator
          </div>
        </div>
      </div>

      {/* Options */}
      <div style={{ padding: '8px' }}>
        <button
          onClick={handleCopyUid}
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'none',
            border: 'none',
            borderRadius: 8,
            color: 'var(--text-secondary)',
            fontSize: 12.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
            (e.currentTarget as HTMLElement).style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'none';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={14} /> Copy Admin UID
          </span>
          {copied ? <Check size={14} color="var(--accent-teal)" /> : <Copy size={14} />}
        </button>

        <button
          onClick={() => {
            onClose();
            onOpenSettings();
          }}
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'none',
            border: 'none',
            borderRadius: 8,
            color: 'var(--text-secondary)',
            fontSize: 12.5,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
            (e.currentTarget as HTMLElement).style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'none';
            (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
          }}
        >
          <Settings size={14} /> System Settings
        </button>
      </div>

      {/* Sign Out Button */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--border-subtle)' }}>
        <button
          onClick={handleSignOut}
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'rgba(255, 71, 87, 0.1)',
            border: '1px solid rgba(255, 71, 87, 0.25)',
            borderRadius: 8,
            color: '#ff6b6b',
            fontSize: 13,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255, 71, 87, 0.2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255, 71, 87, 0.1)';
          }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  );
};
