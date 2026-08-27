import React, { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  type: 'verification' | 'user' | 'system';
  status?: string;
  isRead?: boolean;
  link?: string;
}

interface NotificationsDropdownProps {
  onClose: () => void;
  onViewAll?: () => void;
}

export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({
  onClose,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    // Listen to users collection for pending and recent status updates
    const q = query(collection(db, 'users'), limit(30));
    const unsub = onSnapshot(q, (snapshot) => {
      const items: NotificationItem[] = [];
      let unread = 0;

      snapshot.docs.forEach((d) => {
        const data = d.data();
        const status = data.verificationStatus;
        const name = data.name || 'Member';
        const type = data.userType || (data.isStudent ? 'student' : data.isGym ? 'gym' : 'regular');
        const idNumber = data.idNumber || data.studentId || data.gymNumber || '';

        if (status === 'pending') {
          unread++;
          items.push({
            id: d.id,
            title: `Verification Request Pending`,
            subtitle: `${name} submitted ${type === 'student' ? 'Student ID' : 'Gym ID'} (${idNumber || 'No ID'}) for approval`,
            time: 'Needs Review',
            type: 'verification',
            status: 'pending',
            isRead: false,
            link: '/requests',
          });
        } else if (status === 'verified') {
          items.push({
            id: d.id,
            title: `Complimentary Access Approved`,
            subtitle: `${name} has been granted Best-U Pro Access ✓`,
            time: 'Active Pro',
            type: 'user',
            status: 'verified',
            isRead: true,
            link: '/verified',
          });
        } else if (status === 'rejected') {
          items.push({
            id: d.id,
            title: `Verification Rejected`,
            subtitle: `${name}'s request was rejected.`,
            time: 'Declined',
            type: 'user',
            status: 'rejected',
            isRead: true,
            link: '/requests',
          });
        }
      });

      // System notification
      items.unshift({
        id: 'sys-online',
        title: 'Cloud Firestore Connected',
        subtitle: 'Real-time synchronization active with Best-U backend',
        time: 'Live Now',
        type: 'system',
        isRead: true,
      });

      setNotifications(items.slice(0, 10));
      setUnreadCount(unread);
    });

    return () => unsub();
  }, []);

  const handleMarkAllRead = () => {
    setUnreadCount(0);
  };

  const handleItemClick = (item: NotificationItem) => {
    if (item.link) {
      navigate(item.link);
      onClose();
    }
  };

  return (
    <div
      className="dropdown-menu-container"
      style={{
        position: 'absolute',
        top: 48,
        right: 0,
        width: 380,
        background: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        zIndex: 1000,
        backdropFilter: 'blur(20px)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={16} color="var(--primary)" />
          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text-primary)' }}>
            Notifications & Alerts
          </span>
          {unreadCount > 0 && (
            <span
              style={{
                background: 'var(--accent-pink)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 900,
                padding: '2px 7px',
                borderRadius: 10,
              }}
            >
              {unreadCount} New
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-teal)',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Mark read
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              padding: 2,
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div style={{ maxHeight: 360, overflowY: 'auto', padding: '8px 0' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
            <p style={{ fontSize: 13 }}>No recent notifications</p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              onClick={() => handleItemClick(item)}
              style={{
                padding: '12px 20px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: 12,
                cursor: item.link ? 'pointer' : 'default',
                transition: 'background 0.15s',
                background: !item.isRead ? 'rgba(255, 107, 0, 0.04)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(255, 255, 255, 0.04)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = !item.isRead
                  ? 'rgba(255, 107, 0, 0.04)'
                  : 'transparent';
              }}
            >
              <div style={{ marginTop: 2 }}>
                {item.status === 'pending' ? (
                  <Clock size={16} color="var(--accent-orange)" />
                ) : item.status === 'verified' ? (
                  <UserCheck size={16} color="var(--accent-teal)" />
                ) : item.status === 'rejected' ? (
                  <UserX size={16} color="var(--accent-pink)" />
                ) : (
                  <ShieldCheck size={16} color="var(--accent-blue)" />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                    {item.title}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{item.time}</span>
                </div>
                <p
                  style={{
                    fontSize: 11.5,
                    color: 'var(--text-secondary)',
                    marginTop: 3,
                    lineHeight: 1.35,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '10px 20px',
          borderTop: '1px solid var(--border-subtle)',
          background: 'rgba(255, 255, 255, 0.02)',
          textAlign: 'center',
        }}
      >
        <button
          onClick={() => {
            navigate('/requests');
            onClose();
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            fontSize: 12,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          Open Verification Queue <ExternalLink size={12} />
        </button>
      </div>
    </div>
  );
};
