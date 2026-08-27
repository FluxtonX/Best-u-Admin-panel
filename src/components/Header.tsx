import React from 'react';

interface HeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onRefresh, isRefreshing }) => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="top-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 13, fontWeight: 600 }}>
          📅 {currentDate}
        </div>
      </div>

      <div className="header-actions">
        {onRefresh && (
          <button
            className="action-btn-ghost"
            onClick={onRefresh}
            disabled={isRefreshing}
          >
            <span style={{ display: 'inline-block', transform: isRefreshing ? 'rotate(360deg)' : 'none', transition: 'transform 0.6s' }}>
              🔄
            </span>
            <span>{isRefreshing ? 'Syncing...' : 'Sync Firestore'}</span>
          </button>
        )}

        <div
          style={{
            background: 'rgba(255, 107, 0, 0.1)',
            border: '1px solid rgba(255, 107, 0, 0.25)',
            color: 'var(--primary)',
            padding: '6px 14px',
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 0.5,
          }}
        >
          BEST-U v1.0
        </div>
      </div>
    </header>
  );
};
