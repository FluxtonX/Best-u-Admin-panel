import React, { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { VerifiedUser } from '../types';
import {
  GraduationCap,
  Dumbbell,
  Search,
  Download,
  CheckCircle2,
  Inbox,
  Award,
} from 'lucide-react';

export const VerifiedUsersPage: React.FC = () => {
  const [verifiedUsers, setVerifiedUsers] = useState<VerifiedUser[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'student' | 'gym'>('all');
  const [loading, setLoading] = useState(true);

  const fetchVerifiedUsers = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const list: VerifiedUser[] = [];

      for (const userDoc of usersSnap.docs) {
        const data = userDoc.data();
        if (data.verificationStatus === 'verified') {
          const reqSnap = await getDocs(collection(db, 'users', userDoc.id, 'verificationRequest'));
          const reqData = reqSnap.docs.length > 0 ? reqSnap.docs[0].data() : null;

          list.push({
            id: userDoc.id,
            name: data.name || data.displayName || 'Best-U Member',
            email: data.email || userDoc.id,
            type: reqData?.type || 'student',
            idNumber: reqData?.idNumber || 'Verified Record',
            verifiedAt: data.verifiedAt,
            subscriptionStatus: data.subscriptionStatus || 'active',
          });
        }
      }

      setVerifiedUsers(list);
    } catch (err) {
      console.error('Error fetching verified users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifiedUsers();
  }, []);

  const exportCSV = () => {
    if (verifiedUsers.length === 0) return;
    const headers = ['Name', 'Email', 'Category', 'ID Number', 'Status'];
    const rows = verifiedUsers.map((u) => [
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.type}"`,
      `"${u.idNumber}"`,
      `"${u.subscriptionStatus}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `best_u_verified_members_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = verifiedUsers.filter((u) => {
    const matchesType = filterType === 'all' || u.type === filterType;
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.idNumber.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>
            Verified Members Roster
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14.5, marginTop: 4 }}>
            Students and partner gym members currently enjoying complimentary transformation access.
          </p>
        </div>

        <button className="action-btn-ghost" onClick={exportCSV} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Download size={14} /> Export CSV ({filtered.length})
        </button>
      </div>

      <div className="table-wrapper">
        <div className="table-header-bar">
          <div className="table-filters">
            {(['all', 'student', 'gym'] as const).map((type) => (
              <button
                key={type}
                className={`filter-tab-pill ${filterType === type ? 'active' : ''}`}
                onClick={() => setFilterType(type)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {type === 'all' ? (
                  <>
                    <Award size={14} />
                    <span>All Verified ({verifiedUsers.length})</span>
                  </>
                ) : type === 'student' ? (
                  <>
                    <GraduationCap size={14} />
                    <span>Students ({verifiedUsers.filter((u) => u.type === 'student').length})</span>
                  </>
                ) : (
                  <>
                    <Dumbbell size={14} />
                    <span>Gym Partners ({verifiedUsers.filter((u) => u.type === 'gym').length})</span>
                  </>
                )}
              </button>
            ))}
          </div>

          <div className="header-search" style={{ width: 280 }}>
            <span className="search-icon-pos" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Search size={14} />
            </span>
            <input
              type="text"
              placeholder="Search by name, email, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 64, textAlign: 'center', color: 'var(--text-secondary)' }}>
            <div className="pulse-dot" style={{ margin: '0 auto 12px' }}></div>
            Loading verified accounts from Firestore...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 64, textAlign: 'center' }}>
            <Inbox size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--text-primary)' }}>No verified members found</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
              {search ? 'Try clearing your search query.' : 'Approved student and gym member accounts will be listed here.'}
            </p>
          </div>
        ) : (
          <table className="styled-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Category</th>
                <th>Verified ID</th>
                <th>Plan Access</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar-initials" style={{ color: '#00d26a' }}>
                        {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div className="user-name-text">{user.name}</div>
                        <div className="user-email-text">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${user.type}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {user.type === 'student' ? (
                        <>
                          <GraduationCap size={12} /> Student
                        </>
                      ) : (
                        <>
                          <Dumbbell size={12} /> Gym Partner
                        </>
                      )}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'Outfit' }}>
                      {user.idNumber}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: '#00d26a', fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={13} /> Complimentary Pro Access
                    </span>
                  </td>
                  <td>
                    <span className="status-badge verified" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Active & Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

