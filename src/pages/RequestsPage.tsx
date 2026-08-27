import React, { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ReviewModal } from '../components/ReviewModal';
import type { VerificationRequest } from '../types';
import {
  GraduationCap,
  Dumbbell,
  Search,
  Inbox,
  Eye,
  ArrowRight,
  FileCheck,
} from 'lucide-react';

export const RequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'student' | 'gym'>('all');
  const [search, setSearch] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const pendingList: VerificationRequest[] = [];

      for (const userDoc of usersSnap.docs) {
        const userData = userDoc.data();
        if (userData.verificationStatus === 'pending') {
          const reqSnap = await getDocs(collection(db, 'users', userDoc.id, 'verificationRequest'));
          const reqData = reqSnap.docs.length > 0 ? reqSnap.docs[0].data() : null;

          pendingList.push({
            id: userDoc.id,
            userId: userDoc.id,
            userName: userData.name || userData.displayName || 'Best-U User',
            userEmail: userData.email || '',
            type: reqData?.type || 'student',
            idNumber: reqData?.idNumber || 'N/A',
            idPhotoUrl: reqData?.idPhotoUrl || null,
            status: 'pending',
            submittedAt: reqData?.submittedAt || userData.verificationSubmittedAt,
          });
        }
      }

      setRequests(pendingList);
    } catch (err) {
      console.error('Error loading requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (userId: string, note?: string) => {
    await updateDoc(doc(db, 'users', userId), {
      verificationStatus: 'verified',
      subscriptionStatus: 'active',
      verifiedAt: serverTimestamp(),
      reviewNote: note || 'Approved via Admin Console',
      updatedAt: serverTimestamp(),
    });
    fetchRequests();
  };

  const handleReject = async (userId: string, note?: string) => {
    await updateDoc(doc(db, 'users', userId), {
      verificationStatus: 'rejected',
      subscriptionStatus: 'inactive',
      reviewNote: note || 'Rejected via Admin Console',
      updatedAt: serverTimestamp(),
    });
    fetchRequests();
  };

  const filtered = requests.filter((r) => {
    const matchesType = filterType === 'all' || r.type === filterType;
    const matchesSearch =
      (r.userName || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.userEmail || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.idNumber || '').toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: -1 }}>
          Verification Queue
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14.5, marginTop: 4 }}>
          Inspect submitted student and gym partner IDs to verify eligibility for complimentary access.
        </p>
      </div>

      <div className="table-wrapper">
        <div className="table-header-bar">
          {/* Filter Pills */}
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
                    <FileCheck size={14} />
                    <span>All Submissions ({requests.length})</span>
                  </>
                ) : type === 'student' ? (
                  <>
                    <GraduationCap size={14} />
                    <span>Students ({requests.filter((r) => r.type === 'student').length})</span>
                  </>
                ) : (
                  <>
                    <Dumbbell size={14} />
                    <span>Gym Partners ({requests.filter((r) => r.type === 'gym').length})</span>
                  </>
                )}
              </button>
            ))}
          </div>

          {/* Search Box */}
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
            Fetching queue from Firebase Firestore...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 64, textAlign: 'center' }}>
            <Inbox size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--text-primary)' }}>No matching verification requests</div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13.5, marginTop: 4 }}>
              {search ? 'Try adjusting your search query.' : 'There are currently no pending requests in this category.'}
            </p>
          </div>
        ) : (
          <table className="styled-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Category</th>
                <th>ID / Member Number</th>
                <th>Document Preview</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((req) => (
                <tr key={req.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar-initials">
                        {req.userName ? req.userName.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div className="user-name-text">{req.userName}</div>
                        <div className="user-email-text">{req.userEmail || req.userId}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${req.type}`}>
                      {req.type === 'student' ? (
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
                      {req.idNumber}
                    </span>
                  </td>
                  <td>
                    {req.idPhotoUrl ? (
                      <div
                        onClick={() => setSelectedRequest(req)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          cursor: 'pointer',
                          background: 'rgba(255,107,0,0.06)',
                          padding: '4px 8px',
                          borderRadius: 8,
                          border: '1px solid rgba(255,107,0,0.2)',
                        }}
                      >
                        <img
                          src={req.idPhotoUrl}
                          alt="Thumbnail"
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 6,
                            objectFit: 'cover',
                          }}
                        />
                        <span style={{ color: 'var(--primary)', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Eye size={13} /> Inspect Document
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>No photo uploaded</span>
                    )}
                  </td>
                  <td>
                    <span className="status-badge pending">Pending Review</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn-solid-primary"
                      style={{ padding: '8px 18px', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      onClick={() => setSelectedRequest(req)}
                    >
                      Review & Decide <ArrowRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedRequest && (
        <ReviewModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
};

