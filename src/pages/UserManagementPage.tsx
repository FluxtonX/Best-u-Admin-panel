import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../services/firebase';
import {
  collection,
  query,
  limit,
  startAfter,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppUser } from '../types';
import {
  Users,
  Download,
  RefreshCw,
  Search,
  GraduationCap,
  Dumbbell,
  Zap,
  Flame,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  ArrowUpRight,
  ExternalLink,
} from 'lucide-react';

const PAGE_SIZE = 20;

interface UsersPageResult {
  users: AppUser[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

// Fetch a single page of users using Firestore cursor-based pagination
const fetchUsersPage = async (pageParam: DocumentSnapshot | null): Promise<UsersPageResult> => {
  let q = query(
    collection(db, 'users'),
    limit(PAGE_SIZE)
  );

  if (pageParam) {
    q = query(
      collection(db, 'users'),
      startAfter(pageParam),
      limit(PAGE_SIZE)
    );
  }

  const snap = await getDocs(q);
  const users: AppUser[] = snap.docs.map((userDoc) => {
    const data = userDoc.data();
    const idNumber = data.idNumber || data.studentId || data.gymNumber;
    const userType = data.userType || data.type || (data.isStudent ? 'student' : data.isGym ? 'gym' : 'standard');

    return {
      id: userDoc.id,
      name: data.name || data.displayName || 'Best-U Member',
      email: data.email || `${userDoc.id.substring(0, 8)}@best-u.app`,
      photoUrl: data.photoUrl || data.photoURL || data.avatar,
      phone: data.phone || data.phoneNumber,
      age: data.age,
      gender: data.gender,
      height: data.height,
      weight: data.currentWeight || data.weight,
      startingWeight: data.startingWeight || data.initialWeight,
      targetWeight: data.targetWeight,
      goal: data.goal || (Array.isArray(data.goals) && data.goals[0]) || 'General Fitness',
      goals: data.goals,
      fitnessLevel: data.experienceLevel || data.fitnessLevel || 'Beginner',
      dietaryPreference: data.dietaryPreference || data.diet,
      streak: data.streak || 0,
      onboardingCompleted: Boolean(data.onboardingCompleted),
      subscriptionStatus: data.subscriptionStatus || (data.isSubscribed ? 'active' : 'free'),
      verificationStatus: (data.verificationStatus as any) || 'none',
      userType: userType || 'standard',
      idNumber,
      idPhotoUrl: data.idPhotoUrl,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });

  const lastDoc = snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null;
  const hasMore = snap.docs.length === PAGE_SIZE;

  return { users, lastDoc, hasMore };
};

// Fetch subcollection profile details lazily ONLY when user profile is opened
const fetchUserProfileDetails = async (userId: string) => {
  try {
    const reqSnap = await getDocs(collection(db, 'users', userId, 'verificationRequest'));
    if (reqSnap.docs.length > 0) {
      return reqSnap.docs[0].data();
    }
  } catch (err) {
    console.error('Error fetching verification request details for user:', userId, err);
  }
  return null;
};

export const UserManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterVerification, setFilterVerification] = useState<string>('all');
  const [filterSubscription, setFilterSubscription] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Debounce search input by 350ms to minimize computation
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // React Query infinite query for cursor-based pagination & tab caching
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['admin_users_list'],
    queryFn: ({ pageParam }) => fetchUsersPage(pageParam),
    initialPageParam: null as DocumentSnapshot | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.lastDoc : undefined),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  // Lazy query for selected user verification subcollection
  const { data: userProfileExtra, isLoading: isLoadingExtra } = useQuery({
    queryKey: ['user_profile_detail', selectedUser?.id],
    queryFn: () => (selectedUser ? fetchUserProfileDetails(selectedUser.id) : null),
    enabled: !!selectedUser?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Flatten all loaded pages
  const allUsers = useMemo(() => {
    return data?.pages.flatMap((page) => page.users) || [];
  }, [data]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpdateUserStatus = async (
    userId: string,
    updates: { subscriptionStatus?: string; verificationStatus?: 'verified' | 'pending' | 'rejected' | 'none' }
  ) => {
    setIsUpdating(true);
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });

      // Update React Query cache
      queryClient.setQueryData(['admin_users_list'], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page: UsersPageResult) => ({
            ...page,
            users: page.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
          })),
        };
      });

      if (selectedUser && selectedUser.id === userId) {
        setSelectedUser((prev) => (prev ? { ...prev, ...updates } : null));
      }
      showToast('User status updated successfully!');
    } catch (err) {
      console.error('Error updating user:', err);
      showToast('Failed to update user.');
    } finally {
      setIsUpdating(false);
    }
  };

  // KPI Stats based on loaded users
  const totalUsersCount = allUsers.length;
  const activeSubs = allUsers.filter((u) => u.subscriptionStatus === 'active').length;
  const verifiedUsers = allUsers.filter((u) => u.verificationStatus === 'verified').length;
  const pendingVerifications = allUsers.filter((u) => u.verificationStatus === 'pending').length;
  const onboardedCount = allUsers.filter((u) => u.onboardingCompleted).length;
  const studentCount = allUsers.filter((u) => u.userType === 'student').length;
  const gymCount = allUsers.filter((u) => u.userType === 'gym').length;

  // Filtered users
  const filteredUsers = useMemo(() => {
    return allUsers.filter((u) => {
      const searchLower = debouncedSearch.toLowerCase();
      const matchesSearch =
        !debouncedSearch ||
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.id.toLowerCase().includes(searchLower) ||
        (u.idNumber && u.idNumber.toLowerCase().includes(searchLower)) ||
        (u.goal && u.goal.toLowerCase().includes(searchLower));

      const matchesType =
        filterType === 'all' ||
        (filterType === 'student' && u.userType === 'student') ||
        (filterType === 'gym' && u.userType === 'gym') ||
        (filterType === 'standard' && u.userType !== 'student' && u.userType !== 'gym');

      const matchesVerification =
        filterVerification === 'all' ||
        (filterVerification === 'verified' && u.verificationStatus === 'verified') ||
        (filterVerification === 'pending' && u.verificationStatus === 'pending') ||
        (filterVerification === 'rejected' && u.verificationStatus === 'rejected') ||
        (filterVerification === 'none' &&
          (!u.verificationStatus || u.verificationStatus === 'none' || u.verificationStatus === 'unverified'));

      const matchesSubscription =
        filterSubscription === 'all' ||
        (filterSubscription === 'active' && u.subscriptionStatus === 'active') ||
        (filterSubscription === 'free' && u.subscriptionStatus !== 'active');

      return matchesSearch && matchesType && matchesVerification && matchesSubscription;
    });
  }, [allUsers, debouncedSearch, filterType, filterVerification, filterSubscription]);

  const exportCSV = () => {
    if (filteredUsers.length === 0) return;
    const headers = [
      'User ID',
      'Name',
      'Email',
      'Role/Type',
      'Verification Status',
      'Subscription Status',
      'Goal',
      'Current Weight (kg)',
      'Streak (days)',
      'Onboarding Completed',
      'ID Number',
    ];
    const rows = filteredUsers.map((u) => [
      `"${u.id}"`,
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.userType}"`,
      `"${u.verificationStatus || 'none'}"`,
      `"${u.subscriptionStatus}"`,
      `"${u.goal || ''}"`,
      `"${u.weight || ''}"`,
      `"${u.streak || 0}"`,
      `"${u.onboardingCompleted ? 'Yes' : 'No'}"`,
      `"${u.idNumber || ''}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `best_u_members_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            right: 24,
            background: 'linear-gradient(135deg, #FF6B00 0%, #FF8533 100%)',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: 12,
            fontWeight: 800,
            fontSize: 14,
            boxShadow: '0 8px 24px rgba(255, 107, 0, 0.4)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={18} /> {notification}
        </div>
      )}

      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 900, letterSpacing: -0.5, margin: 0 }}>
            Member Directory & Management
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            Monitor registered mobile app members, subscription entitlements, and profile goals with cursor-based streaming.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="action-btn-ghost" onClick={() => refetch()} title="Reload member list" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw size={14} /> Refresh List
          </button>
          <button className="action-btn-ghost" onClick={exportCSV} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Download size={14} /> Export CSV ({filteredUsers.length})
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div className="nexus-block-panel" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Loaded Members
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--text-primary)', marginTop: 4 }}>
            {isLoading ? <div className="skeleton-shimmer" style={{ width: 60, height: 36 }} /> : totalUsersCount}
          </div>
          <div style={{ fontSize: 12, color: 'var(--accent-teal)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Users size={13} /> {hasNextPage ? 'Paginated Batch (More Available)' : 'All Members Loaded'}
          </div>
        </div>

        <div className="nexus-block-panel" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Active Subscribers
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#22c55e', marginTop: 4 }}>
            {isLoading ? <div className="skeleton-shimmer" style={{ width: 50, height: 36 }} /> : activeSubs}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Zap size={13} color="#22c55e" /> {totalUsersCount > 0 ? Math.round((activeSubs / totalUsersCount) * 100) : 0}% Subscribed
          </div>
        </div>

        <div className="nexus-block-panel" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Verified Complimentary
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: 'var(--accent-orange)', marginTop: 4 }}>
            {isLoading ? <div className="skeleton-shimmer" style={{ width: 50, height: 36 }} /> : verifiedUsers}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <GraduationCap size={13} color="var(--accent-orange)" /> {studentCount} Students • <Dumbbell size={13} color="var(--accent-orange)" /> {gymCount} Gym
          </div>
        </div>

        <div className="nexus-block-panel" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Onboarded Members
          </div>
          <div style={{ fontSize: 32, fontWeight: 900, color: '#38bdf8', marginTop: 4 }}>
            {isLoading ? <div className="skeleton-shimmer" style={{ width: 50, height: 36 }} /> : onboardedCount}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={13} color="#38bdf8" /> {pendingVerifications} Pending Approvals
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="table-wrapper">
        <div
          className="table-header-bar"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '16px 20px',
            background: 'var(--bg-panel-dark)',
          }}
        >
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', width: '100%' }}>
            {/* Search Input */}
            <div style={{ flex: 1, minWidth: 260, position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={15} style={{ position: 'absolute', left: 14, opacity: 0.5 }} />
              <input
                type="text"
                placeholder="Search member by name, email, ID number, or goal..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 10,
                  padding: '10px 16px 10px 38px',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>

            {/* User Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontSize: 13,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="all">All Roles & Categories</option>
              <option value="student">Students Only</option>
              <option value="gym">Gym Partners Only</option>
              <option value="standard">Standard Members</option>
            </select>

            {/* Verification Filter */}
            <select
              value={filterVerification}
              onChange={(e) => setFilterVerification(e.target.value)}
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontSize: 13,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="all">All Verification Statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending Review</option>
              <option value="rejected">Rejected</option>
              <option value="none">Not Submitted</option>
            </select>

            {/* Subscription Filter */}
            <select
              value={filterSubscription}
              onChange={(e) => setFilterSubscription(e.target.value)}
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 10,
                padding: '10px 14px',
                color: 'var(--text-primary)',
                fontSize: 13,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="all">All Subscriptions</option>
              <option value="active">Active Pro Subscription</option>
              <option value="free">Free Tier</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div style={{ overflowX: 'auto' }}>
          <table className="nexus-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.02)', textAlign: 'left' }}>
                <th style={{ padding: '14px 20px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>MEMBER</th>
                <th style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>CATEGORY</th>
                <th style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>VERIFICATION</th>
                <th style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>SUBSCRIPTION</th>
                <th style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>GOAL & STATS</th>
                <th style={{ padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800 }}>STREAK</th>
                <th style={{ padding: '14px 20px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 800, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                // Shimmer Skeleton Rows
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="skeleton-shimmer" style={{ width: 38, height: 38, borderRadius: '50%' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div className="skeleton-shimmer" style={{ width: 120, height: 14 }} />
                          <div className="skeleton-shimmer" style={{ width: 160, height: 11 }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div className="skeleton-shimmer" style={{ width: 80, height: 22, borderRadius: 20 }} />
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div className="skeleton-shimmer" style={{ width: 80, height: 22, borderRadius: 20 }} />
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div className="skeleton-shimmer" style={{ width: 64, height: 16 }} />
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div className="skeleton-shimmer" style={{ width: 100, height: 14 }} />
                      <div className="skeleton-shimmer" style={{ width: 70, height: 11, marginTop: 4 }} />
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div className="skeleton-shimmer" style={{ width: 60, height: 16 }} />
                    </td>
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <div className="skeleton-shimmer" style={{ width: 90, height: 28, borderRadius: 8 }} />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>No members match the selected filters.</div>
                    <button
                      className="action-btn-ghost"
                      style={{ marginTop: 12 }}
                      onClick={() => {
                        setSearch('');
                        setFilterType('all');
                        setFilterVerification('all');
                        setFilterSubscription('all');
                      }}
                    >
                      Clear Filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    style={{
                      borderBottom: '1px solid var(--border-subtle)',
                      transition: 'background 0.2s ease',
                    }}
                    className="nexus-table-row"
                  >
                    {/* Member Name / Email */}
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {user.photoUrl ? (
                          <img
                            src={user.photoUrl}
                            alt={user.name}
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '2px solid rgba(255, 107, 0, 0.4)',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              background: 'linear-gradient(135deg, rgba(255,107,0,0.2) 0%, rgba(34,197,94,0.2) 100%)',
                              border: '1px solid var(--border-card)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 14,
                              fontWeight: 800,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                            {user.name}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td style={{ padding: '16px 16px' }}>
                      {user.userType === 'student' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(56, 189, 248, 0.12)',
                            color: '#38bdf8',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <GraduationCap size={12} /> Student
                        </span>
                      ) : user.userType === 'gym' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(234, 179, 8, 0.12)',
                            color: '#eab308',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <Dumbbell size={12} /> Partner Gym
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            background: 'rgba(255, 255, 255, 0.05)',
                            color: 'var(--text-secondary)',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          <Users size={12} /> Standard
                        </span>
                      )}
                    </td>

                    {/* Verification Status */}
                    <td style={{ padding: '16px 16px' }}>
                      {user.verificationStatus === 'verified' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            background: 'rgba(34, 197, 94, 0.12)',
                            color: '#22c55e',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <CheckCircle2 size={12} /> Verified
                        </span>
                      ) : user.verificationStatus === 'pending' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            background: 'rgba(255, 107, 0, 0.15)',
                            color: 'var(--accent-orange)',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <Clock size={12} /> Pending Review
                        </span>
                      ) : user.verificationStatus === 'rejected' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#ef4444',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <XCircle size={12} /> Rejected
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            background: 'rgba(255, 255, 255, 0.04)',
                            color: 'var(--text-muted)',
                            padding: '4px 10px',
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          Unsubmitted
                        </span>
                      )}
                    </td>

                    {/* Subscription */}
                    <td style={{ padding: '16px 16px' }}>
                      {user.subscriptionStatus === 'active' ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: '#22c55e',
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          <Zap size={13} /> Active Pro
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            color: 'var(--text-muted)',
                            fontSize: 13,
                            fontWeight: 600,
                          }}
                        >
                          Free Tier
                        </span>
                      )}
                    </td>

                    {/* Goal & Weight */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {user.goal || 'General Fitness'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {user.weight ? `${user.weight} kg` : 'Weight unset'} • {user.fitnessLevel || 'Beginner'}
                      </div>
                    </td>

                    {/* Streak */}
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13 }}>
                        <Flame size={15} color={(user.streak || 0) > 0 ? '#FF6B00' : 'var(--text-muted)'} />
                        <span style={{ color: (user.streak || 0) > 0 ? '#FF6B00' : 'var(--text-muted)' }}>
                          {user.streak || 0} days
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                      <button
                        onClick={() => setSelectedUser(user)}
                        style={{
                          background: 'rgba(255, 107, 0, 0.12)',
                          color: 'var(--accent-orange)',
                          border: '1px solid rgba(255, 107, 0, 0.3)',
                          padding: '6px 14px',
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = 'var(--accent-orange)';
                          e.currentTarget.style.color = '#fff';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 107, 0, 0.12)';
                          e.currentTarget.style.color = 'var(--accent-orange)';
                        }}
                      >
                        View Profile <ArrowUpRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Load More Pagination Footer */}
        {hasNextPage && (
          <div
            style={{
              padding: '16px 20px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              borderTop: '1px solid var(--border-subtle)',
              background: 'rgba(255, 255, 255, 0.01)',
            }}
          >
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="action-btn-ghost"
              style={{
                padding: '10px 24px',
                fontSize: 13,
                fontWeight: 800,
                color: 'var(--accent-teal)',
                borderColor: 'var(--accent-teal)',
                background: 'rgba(0, 210, 180, 0.08)',
                cursor: isFetchingNextPage ? 'wait' : 'pointer',
              }}
            >
              {isFetchingNextPage ? '⏳ Loading Next 20 Members...' : '⬇ Load More Members'}
            </button>
          </div>
        )}
      </div>

      {/* User Details Modal (With Lazy Subcollection Data) */}
      {selectedUser && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
          onClick={() => setSelectedUser(null)}
        >
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-card)',
              borderRadius: 16,
              maxWidth: 640,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 28,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {selectedUser.photoUrl ? (
                  <img
                    src={selectedUser.photoUrl}
                    alt={selectedUser.name}
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid var(--accent-orange)',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #FF6B00 0%, #22c55e 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#fff',
                    }}
                  >
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 900, margin: 0, color: 'var(--text-primary)' }}>
                    {selectedUser.name}
                  </h2>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    {selectedUser.email} • ID: <code style={{ color: 'var(--accent-teal)' }}>{selectedUser.id}</code>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                style={{
                  background: 'var(--bg-card-hover)',
                  border: 'none',
                  color: 'var(--text-primary)',
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Profile Info Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
              <div className="nexus-block-panel" style={{ padding: '12px 16px', background: 'var(--bg-card-alt)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>PRIMARY GOAL</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                  {selectedUser.goal || 'General Fitness'}
                </div>
              </div>

              <div className="nexus-block-panel" style={{ padding: '12px 16px', background: 'var(--bg-card-alt)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>EXPERIENCE LEVEL</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                  {selectedUser.fitnessLevel || 'Beginner'}
                </div>
              </div>

              <div className="nexus-block-panel" style={{ padding: '12px 16px', background: 'var(--bg-card-alt)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>CURRENT BODY WEIGHT</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4 }}>
                  {selectedUser.weight ? `${selectedUser.weight} kg` : 'Not recorded'}
                </div>
              </div>

              <div className="nexus-block-panel" style={{ padding: '12px 16px', background: 'rgba(255,255,255,0.03)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>CONSISTENCY STREAK</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#FF6B00', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Flame size={16} /> {selectedUser.streak || 0} Consecutive Days
                </div>
              </div>
            </div>

            {/* Additional Details & Lazy Subcollection Data */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
                padding: 16,
                marginBottom: 20,
                fontSize: 13,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Category / Role:</span>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                  {userProfileExtra?.type || selectedUser.userType || 'Standard Member'}
                </span>
              </div>

              {(userProfileExtra?.idNumber || selectedUser.idNumber) && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Student / Gym ID:</span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-teal)' }}>
                    {userProfileExtra?.idNumber || selectedUser.idNumber}
                  </span>
                </div>
              )}

              {isLoadingExtra && (
                <div style={{ fontSize: 11, color: 'var(--accent-teal)' }}>
                  Loading additional verification details...
                </div>
              )}

              {userProfileExtra?.idPhotoUrl && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Submitted ID Document:</span>
                  <a
                    href={userProfileExtra.idPhotoUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--accent-teal)', fontSize: 12, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <ExternalLink size={13} /> View Attached ID Document Image
                  </a>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Onboarding Status:</span>
                <span style={{ fontWeight: 700, color: selectedUser.onboardingCompleted ? '#22c55e' : '#eab308' }}>
                  {selectedUser.onboardingCompleted ? 'Completed ✓' : 'Incomplete'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subscription Entitlement:</span>
                <span style={{ fontWeight: 700, color: selectedUser.subscriptionStatus === 'active' ? '#22c55e' : 'var(--text-primary)' }}>
                  {selectedUser.subscriptionStatus === 'active' ? 'Active Pro Subscription ⚡' : 'Free Tier'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Verification Status:</span>
                <span style={{ fontWeight: 700, textTransform: 'capitalize', color: 'var(--text-primary)' }}>
                  {selectedUser.verificationStatus || 'None'}
                </span>
              </div>
            </div>

            {/* Quick Management Actions */}
            <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase' }}>
                Administrative Controls
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {selectedUser.subscriptionStatus === 'active' ? (
                  <button
                    disabled={isUpdating}
                    onClick={() => handleUpdateUserStatus(selectedUser.id, { subscriptionStatus: 'free' })}
                    style={{
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#ef4444',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      padding: '8px 16px',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Revoke Pro Entitlement
                  </button>
                ) : (
                  <button
                    disabled={isUpdating}
                    onClick={() => handleUpdateUserStatus(selectedUser.id, { subscriptionStatus: 'active' })}
                    style={{
                      background: 'rgba(34, 197, 94, 0.15)',
                      color: '#22c55e',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      padding: '8px 16px',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Grant Pro Entitlement
                  </button>
                )}

                {selectedUser.verificationStatus !== 'verified' && (
                  <button
                    disabled={isUpdating}
                    onClick={() => handleUpdateUserStatus(selectedUser.id, { verificationStatus: 'verified', subscriptionStatus: 'active' })}
                    style={{
                      background: 'rgba(56, 189, 248, 0.15)',
                      color: '#38bdf8',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      padding: '8px 16px',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Approve & Verify Member
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

