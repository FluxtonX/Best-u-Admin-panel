import React, { useState } from 'react';
import { auth, db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import {
  Settings,
  X,
  Download,
  ShieldCheck,
  Database,
  CheckCircle2,
  Cpu,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState('');
  const [audioAlerts, setAudioAlerts] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  if (!isOpen) return null;

  const handleExportUsersCSV = async () => {
    setExporting(true);
    setExportSuccess('');
    try {
      const snap = await getDocs(collection(db, 'users'));
      const rows: string[][] = [
        ['UID', 'Name', 'Email', 'User Type', 'ID Number', 'Verification Status', 'Pro Access', 'Onboarding Completed', 'Created At']
      ];

      snap.docs.forEach((d) => {
        const data = d.data();
        const uid = d.id;
        const name = (data.name || '').replace(/"/g, '""');
        const email = (data.email || '').replace(/"/g, '""');
        const userType = data.userType || (data.isStudent ? 'student' : data.isGym ? 'gym' : 'regular');
        const idNumber = (data.idNumber || data.studentId || data.gymNumber || '').replace(/"/g, '""');
        const status = data.verificationStatus || 'none';
        const hasPro = status === 'verified' ? 'YES' : 'NO';
        const onboarded = data.onboardingCompleted ? 'YES' : 'NO';
        const createdAt = data.createdAt ? new Date(data.createdAt.toDate ? data.createdAt.toDate() : data.createdAt).toISOString() : '';

        rows.push([
          `"${uid}"`,
          `"${name}"`,
          `"${email}"`,
          `"${userType}"`,
          `"${idNumber}"`,
          `"${status}"`,
          `"${hasPro}"`,
          `"${onboarded}"`,
          `"${createdAt}"`,
        ]);
      });

      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `best_u_members_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportSuccess(`Exported ${snap.docs.length} members successfully!`);
    } catch (err: any) {
      alert(`Export failed: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  const user = auth.currentUser;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 580,
          background: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.08)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(255, 107, 0, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}
            >
              <Settings size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 900, color: 'var(--text-primary)' }}>
                Admin Console Preferences
              </h2>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                System configuration & export tools
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Section: Firebase Status */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
              System Health & Diagnostics
            </div>
            <div
              style={{
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Database size={14} color="var(--accent-teal)" /> Cloud Firestore
                </span>
                <span style={{ color: 'var(--accent-teal)', fontWeight: 800, fontSize: 12 }}>
                  ● Connected (Live)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldCheck size={14} color="var(--accent-blue)" /> Firebase Auth
                </span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 12 }}>
                  {user?.email || 'admin@bestu.com'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Cpu size={14} color="var(--primary)" /> Project ID
                </span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 12 }}>
                  bestu-app
                </span>
              </div>
            </div>
          </div>

          {/* Section: Export Data */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
              Database Export
            </div>
            <div
              style={{
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text-primary)' }}>
                  Export All Members (.CSV)
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Download entire member roster, student IDs, and verification statuses
                </div>
                {exportSuccess && (
                  <div style={{ fontSize: 12, color: 'var(--accent-teal)', fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircle2 size={13} /> {exportSuccess}
                  </div>
                )}
              </div>
              <button
                onClick={handleExportUsersCSV}
                disabled={exporting}
                style={{
                  background: 'linear-gradient(135deg, #FF6B00 0%, #FF8533 100%)',
                  border: 'none',
                  color: '#fff',
                  padding: '9px 16px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 2px 10px rgba(255, 107, 0, 0.4)',
                }}
              >
                <Download size={15} /> {exporting ? 'Generating...' : 'Export CSV'}
              </button>
            </div>
          </div>

          {/* Section: Console Toggles */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 10 }}>
              Admin Console Preferences
            </div>
            <div
              style={{
                background: 'var(--bg-card-alt)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                    Sound Alerts
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    Play audible chime when a new verification request is submitted
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={audioAlerts}
                  onChange={(e) => setAudioAlerts(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: 16, height: 16, cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                    Live Auto-Sync
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    Keep Firestore snapshot listeners active in the background
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: 16, height: 16, cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.02)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid var(--border-card)',
              color: '#fff',
              padding: '8px 20px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
