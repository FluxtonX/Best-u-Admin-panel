import React, { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface SearchResultUser {
  id: string;
  name: string;
  email: string;
  userType: string;
  idNumber: string;
  verificationStatus: string;
}

interface GlobalSearchDropdownProps {
  searchQuery: string;
  onClose: () => void;
}

export const GlobalSearchDropdown: React.FC<GlobalSearchDropdownProps> = ({
  searchQuery,
  onClose,
}) => {
  const [results, setResults] = useState<SearchResultUser[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    const q = query(collection(db, 'users'), limit(50));
    const unsub = onSnapshot(q, (snapshot) => {
      const queryLower = searchQuery.toLowerCase().trim();
      const matches: SearchResultUser[] = [];

      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        const name = (data.name || '').toLowerCase();
        const email = (data.email || '').toLowerCase();
        const idNumber = (data.idNumber || data.studentId || data.gymNumber || '').toLowerCase();
        const status = (data.verificationStatus || '').toLowerCase();
        const userType = data.userType || (data.isStudent ? 'student' : data.isGym ? 'gym' : 'standard');

        if (
          name.includes(queryLower) ||
          email.includes(queryLower) ||
          idNumber.includes(queryLower) ||
          status.includes(queryLower)
        ) {
          matches.push({
            id: doc.id,
            name: data.name || 'Anonymous User',
            email: data.email || 'No email',
            userType,
            idNumber: data.idNumber || data.studentId || data.gymNumber || '',
            verificationStatus: data.verificationStatus || 'none',
          });
        }
      });

      setResults(matches.slice(0, 6));
      setLoading(false);
    });

    return () => unsub();
  }, [searchQuery]);

  if (!searchQuery.trim()) return null;

  return (
    <div
      className="dropdown-menu-container"
      style={{
        position: 'absolute',
        top: 48,
        left: 0,
        width: '100%',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        zIndex: 1000,
        backdropFilter: 'blur(20px)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(255, 255, 255, 0.02)',
          fontSize: 11,
          fontWeight: 800,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>Search Results ({results.length})</span>
        {loading && <span style={{ color: 'var(--primary)' }}>Searching...</span>}
      </div>

      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {results.length === 0 ? (
          <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            No members found matching "{searchQuery}"
          </div>
        ) : (
          results.map((user) => (
            <div
              key={user.id}
              onClick={() => {
                navigate(user.verificationStatus === 'pending' ? '/requests' : '/users');
                onClose();
              }}
              style={{
                padding: '10px 16px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.05)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.name}
                    </span>
                    {user.idNumber && (
                      <span style={{ fontSize: 10.5, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.06)', padding: '1px 5px', borderRadius: 4 }}>
                        {user.idNumber}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </div>
                </div>
              </div>

              <div>
                {user.verificationStatus === 'verified' ? (
                  <span style={{ fontSize: 10.5, color: 'var(--accent-teal)', fontWeight: 800, background: 'rgba(0,210,180,0.1)', padding: '3px 8px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <CheckCircle2 size={11} /> Verified Pro
                  </span>
                ) : user.verificationStatus === 'pending' ? (
                  <span style={{ fontSize: 10.5, color: 'var(--accent-orange)', fontWeight: 800, background: 'rgba(255,107,0,0.1)', padding: '3px 8px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Clock size={11} /> Review
                  </span>
                ) : (
                  <span style={{ fontSize: 10.5, color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)', padding: '3px 8px', borderRadius: 6 }}>
                    Standard
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div
        style={{
          padding: '8px 16px',
          background: 'rgba(255, 255, 255, 0.02)',
          textAlign: 'center',
          borderTop: '1px solid var(--border-subtle)',
        }}
      >
        <button
          onClick={() => {
            navigate('/users');
            onClose();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            fontSize: 11.5,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          View all members list <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
};
