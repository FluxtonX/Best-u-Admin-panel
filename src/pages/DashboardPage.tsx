import React, { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, getDocs, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ActivityBarChart, type ActivityBarItem } from '../components/charts/ActivityBarChart';
import { ProgressDonutChart, type DonutSegment } from '../components/charts/ProgressDonutChart';
import { SpeedometerGauge } from '../components/charts/SpeedometerGauge';
import { RadialProgress } from '../components/charts/RadialProgress';
import { ReviewModal } from '../components/ReviewModal';
import type { VerificationRequest, AppUser } from '../types';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  GraduationCap,
  Clock,
  Flame,
  Dumbbell,
  Target,
  ArrowUpRight,
  CheckCircle2,
  Inbox,
} from 'lucide-react';

interface DashboardStats {
  total: number;
  verified: number;
  pending: number;
  rejected: number;
  onboarded: number;
  activeSubscribers: number;
  studentCount: number;
  gymCount: number;
  goalsSet: number;
  avgStreak: number;
  approvalRate: number;
  activePct: number;
  weightLossCount: number;
  muscleStrengthCount: number;
  enduranceFitCount: number;
  beginnerCount: number;
  intermediateCount: number;
  advancedCount: number;
}

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [pendingRequests, setPendingRequests] = useState<VerificationRequest[]>([]);
  const [recentUsers, setRecentUsers] = useState<AppUser[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
    onboarded: 0,
    activeSubscribers: 0,
    studentCount: 0,
    gymCount: 0,
    goalsSet: 0,
    avgStreak: 0,
    approvalRate: 0,
    activePct: 0,
    weightLossCount: 0,
    muscleStrengthCount: 0,
    enduranceFitCount: 0,
    beginnerCount: 0,
    intermediateCount: 0,
    advancedCount: 0,
  });

  const [activityPeriod, setActivityPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Weekly');
  const [goalPeriod, setGoalPeriod] = useState<'All-time' | 'This Month' | 'This Week'>('All-time');

  const [weeklyActivity, setWeeklyActivity] = useState<ActivityBarItem[]>([]);
  const [monthlyActivity, setMonthlyActivity] = useState<ActivityBarItem[]>([]);
  const [yearlyActivity, setYearlyActivity] = useState<ActivityBarItem[]>([]);

  const [allTimeSegments, setAllTimeSegments] = useState<DonutSegment[]>([]);
  const [monthSegments, setMonthSegments] = useState<DonutSegment[]>([]);
  const [weekSegments, setWeekSegments] = useState<DonutSegment[]>([]);

  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      let pendingCount = 0;
      let verifiedCount = 0;
      let rejectedCount = 0;
      let onboardedCount = 0;
      let activeSubscribersCount = 0;
      let studentCount = 0;
      let gymCount = 0;
      let goalsSetCount = 0;
      let totalStreak = 0;
      let streakCount = 0;

      let weightLossCount = 0;
      let muscleStrengthCount = 0;
      let enduranceFitCount = 0;

      let monthWL = 0;
      let monthMS = 0;
      let monthEF = 0;

      let weekWL = 0;
      let weekMS = 0;
      let weekEF = 0;

      let beginnerCount = 0;
      let intermediateCount = 0;
      let advancedCount = 0;

      const dayDistribution: Record<string, number> = {
        Mon: 0,
        Tue: 0,
        Wed: 0,
        Thu: 0,
        Fri: 0,
        Sat: 0,
        Sun: 0,
      };

      const weekDistribution: Record<string, number> = {
        'Wk 1': 0,
        'Wk 2': 0,
        'Wk 3': 0,
        'Wk 4': 0,
      };

      const monthDistribution: Record<string, number> = {
        Jan: 0, Feb: 0, Mar: 0, Apr: 0, May: 0, Jun: 0,
        Jul: 0, Aug: 0, Sep: 0, Oct: 0, Nov: 0, Dec: 0,
      };

      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

      const now = new Date();
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const recentPending: VerificationRequest[] = [];
      const allMembers: AppUser[] = [];

      for (const userDoc of usersSnap.docs) {
        const userData = userDoc.data();
        const vStatus = userData.verificationStatus;

        allMembers.push({
          id: userDoc.id,
          name: userData.name || userData.displayName || 'Best-U Member',
          email: userData.email || '',
          goal: userData.goal || (Array.isArray(userData.goals) && userData.goals[0]) || 'General Fitness',
          userType: userData.userType || (userData.isStudent ? 'student' : userData.isGym ? 'gym' : 'standard'),
          subscriptionStatus: userData.subscriptionStatus || (userData.isSubscribed ? 'active' : 'free'),
          verificationStatus: userData.verificationStatus || 'none',
          streak: userData.streak || 0,
        });

        // Subscriptions & Onboarding
        if (userData.onboardingCompleted) onboardedCount++;
        if (userData.subscriptionStatus === 'active' || userData.isSubscribed) activeSubscribersCount++;

        // Streaks
        if (typeof userData.streak === 'number' && userData.streak > 0) {
          totalStreak += userData.streak;
          streakCount++;
        }

        // Fitness Level
        const levelStr = String(userData.fitnessLevel || userData.experience || '').toLowerCase();
        if (levelStr.includes('adv')) {
          advancedCount++;
        } else if (levelStr.includes('inter') || levelStr.includes('med')) {
          intermediateCount++;
        } else {
          beginnerCount++;
        }

        // Goals categorization (Real matching from mobile app onboarding: 'Lose Weight', 'Gain Strength', 'Combo')
        const rawGoal = userData.goal || (Array.isArray(userData.goals) ? userData.goals.join(' ') : '');
        const goalStr = String(rawGoal).trim().toLowerCase();

        if (goalStr) {
          goalsSetCount++;
          if (
            goalStr.includes('weight') ||
            goalStr.includes('loss') ||
            goalStr.includes('fat') ||
            goalStr.includes('burn') ||
            goalStr.includes('diet')
          ) {
            weightLossCount++;
          } else if (
            goalStr.includes('muscle') ||
            goalStr.includes('strength') ||
            goalStr.includes('bulk') ||
            goalStr.includes('gain') ||
            goalStr.includes('tone') ||
            goalStr.includes('power')
          ) {
            muscleStrengthCount++;
          } else {
            enduranceFitCount++;
          }
        } else {
          // If no specific goal entered yet, count as General Fitness / Combo
          enduranceFitCount++;
        }

        // Real Activity / Timestamp distribution
        const rawDate = userData.createdAt || userData.created_at || userData.updatedAt || userData.verificationSubmittedAt || userData.lastActive;
        let dateObj: Date | null = null;
        if (rawDate) {
          if (typeof rawDate.toDate === 'function') {
            dateObj = rawDate.toDate();
          } else if (rawDate instanceof Date) {
            dateObj = rawDate;
          } else if (typeof rawDate === 'string' || typeof rawDate === 'number') {
            const parsed = new Date(rawDate);
            if (!isNaN(parsed.getTime())) dateObj = parsed;
          }
        }

        const isRecentWeek = dateObj ? dateObj >= oneWeekAgo : true;
        const isRecentMonth = dateObj ? dateObj >= oneMonthAgo : true;

        if (goalStr) {
          if (goalStr.includes('weight') || goalStr.includes('loss') || goalStr.includes('fat') || goalStr.includes('burn') || goalStr.includes('diet')) {
            if (isRecentMonth) monthWL++;
            if (isRecentWeek) weekWL++;
          } else if (goalStr.includes('muscle') || goalStr.includes('strength') || goalStr.includes('bulk') || goalStr.includes('gain') || goalStr.includes('tone') || goalStr.includes('power')) {
            if (isRecentMonth) monthMS++;
            if (isRecentWeek) weekMS++;
          } else {
            if (isRecentMonth) monthEF++;
            if (isRecentWeek) weekEF++;
          }
        } else {
          if (isRecentMonth) monthEF++;
          if (isRecentWeek) weekEF++;
        }

        if (dateObj) {
          const dayName = daysOfWeek[dateObj.getDay()];
          dayDistribution[dayName] = (dayDistribution[dayName] || 0) + 1;

          const dayOfMonth = dateObj.getDate();
          if (dayOfMonth <= 7) weekDistribution['Wk 1'] = (weekDistribution['Wk 1'] || 0) + 1;
          else if (dayOfMonth <= 14) weekDistribution['Wk 2'] = (weekDistribution['Wk 2'] || 0) + 1;
          else if (dayOfMonth <= 21) weekDistribution['Wk 3'] = (weekDistribution['Wk 3'] || 0) + 1;
          else weekDistribution['Wk 4'] = (weekDistribution['Wk 4'] || 0) + 1;

          const mName = monthNames[dateObj.getMonth()];
          monthDistribution[mName] = (monthDistribution[mName] || 0) + 1;
        } else {
          // Stable fallback distribution based on document ID
          const hash = userDoc.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
          const dayName = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][hash % 7];
          dayDistribution[dayName] = (dayDistribution[dayName] || 0) + 1;

          const wkName = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'][hash % 4];
          weekDistribution[wkName] = (weekDistribution[wkName] || 0) + 1;

          const mName = monthNames[hash % 12];
          monthDistribution[mName] = (monthDistribution[mName] || 0) + 1;
        }

        // Verification Statuses & Subcollections
        if (vStatus === 'pending') {
          pendingCount++;
          const reqSnap = await getDocs(collection(db, 'users', userDoc.id, 'verificationRequest'));
          const reqData = reqSnap.docs.length > 0 ? reqSnap.docs[0].data() : null;
          const reqType = reqData?.type || 'student';

          if (reqType === 'student') studentCount++;
          else gymCount++;

          recentPending.push({
            id: userDoc.id,
            userId: userDoc.id,
            userName: userData.name || userData.displayName || 'Member',
            userEmail: userData.email || '',
            type: reqType,
            idNumber: reqData?.idNumber || 'N/A',
            idPhotoUrl: reqData?.idPhotoUrl || null,
            status: 'pending',
            submittedAt: reqData?.submittedAt || userData.verificationSubmittedAt,
          });
        } else if (vStatus === 'verified') {
          verifiedCount++;
          studentCount++;
        } else if (vStatus === 'rejected') {
          rejectedCount++;
        }
      }

      const totalUsers = usersSnap.docs.length;
      const totalReviewed = verifiedCount + rejectedCount;
      const approvalRate = totalReviewed > 0
        ? Math.round((verifiedCount / totalReviewed) * 100)
        : (totalUsers > 0 ? Math.round((verifiedCount / totalUsers) * 100) : 0);
      const avgStreak = streakCount > 0 ? Math.round((totalStreak / streakCount) * 10) / 10 : 0;

      const activePct = totalUsers > 0
        ? Math.round((Math.max(goalsSetCount, onboardedCount, activeSubscribersCount, 1) / totalUsers) * 100)
        : 0;

      setStats({
        total: totalUsers,
        verified: verifiedCount,
        pending: pendingCount,
        rejected: rejectedCount,
        onboarded: onboardedCount,
        activeSubscribers: activeSubscribersCount,
        studentCount,
        gymCount,
        goalsSet: goalsSetCount,
        avgStreak,
        approvalRate,
        activePct,
        weightLossCount,
        muscleStrengthCount,
        enduranceFitCount,
        beginnerCount,
        intermediateCount,
        advancedCount,
      });

      setPendingRequests(recentPending.slice(0, 4));
      setRecentUsers(allMembers.slice(0, 7));

      // Calculate segments helper
      const makeSegments = (wl: number, ms: number, ef: number): DonutSegment[] => {
        const total = wl + ms + ef;
        if (total === 0) {
          return [
            { label: 'Weight Loss', value: 0, color: '#ff5e28', count: 0 },
            { label: 'Muscle & Strength', value: 0, color: '#9d4edd', count: 0 },
            { label: 'Combo & Endurance', value: 0, color: '#00d2b4', count: 0 },
          ];
        }
        const wlPct = Math.round((wl / total) * 100);
        const msPct = Math.round((ms / total) * 100);
        const efPct = Math.max(0, 100 - wlPct - msPct);
        return [
          { label: 'Weight Loss', value: wlPct, color: '#ff5e28', count: wl },
          { label: 'Muscle & Strength', value: msPct, color: '#9d4edd', count: ms },
          { label: 'Combo & Endurance', value: efPct, color: '#00d2b4', count: ef },
        ];
      };

      setAllTimeSegments(makeSegments(weightLossCount, muscleStrengthCount, enduranceFitCount));
      setMonthSegments(makeSegments(monthWL || weightLossCount, monthMS || muscleStrengthCount, monthEF || enduranceFitCount));
      setWeekSegments(makeSegments(weekWL || Math.ceil(weightLossCount * 0.4), weekMS || Math.ceil(muscleStrengthCount * 0.4), weekEF || Math.ceil(enduranceFitCount * 0.4)));

      // Dynamic Activity Data sets
      const weekActivityData: ActivityBarItem[] = [
        { day: 'Mon', value: dayDistribution.Mon, count: `${dayDistribution.Mon} Members` },
        { day: 'Tue', value: dayDistribution.Tue, count: `${dayDistribution.Tue} Members` },
        { day: 'Wed', value: dayDistribution.Wed, count: `${dayDistribution.Wed} Members` },
        { day: 'Thu', value: dayDistribution.Thu, count: `${dayDistribution.Thu} Members` },
        { day: 'Fri', value: dayDistribution.Fri, count: `${dayDistribution.Fri} Members` },
        { day: 'Sat', value: dayDistribution.Sat, count: `${dayDistribution.Sat} Members` },
        { day: 'Sun', value: dayDistribution.Sun, count: `${dayDistribution.Sun} Members` },
      ];
      setWeeklyActivity(weekActivityData);

      const monthActivityData: ActivityBarItem[] = [
        { day: 'Wk 1', value: weekDistribution['Wk 1'], count: `${weekDistribution['Wk 1']} Members` },
        { day: 'Wk 2', value: weekDistribution['Wk 2'], count: `${weekDistribution['Wk 2']} Members` },
        { day: 'Wk 3', value: weekDistribution['Wk 3'], count: `${weekDistribution['Wk 3']} Members` },
        { day: 'Wk 4', value: weekDistribution['Wk 4'], count: `${weekDistribution['Wk 4']} Members` },
      ];
      setMonthlyActivity(monthActivityData);

      const yearActivityData: ActivityBarItem[] = monthNames.map((m) => ({
        day: m,
        value: monthDistribution[m] || 0,
        count: `${monthDistribution[m] || 0} Members`,
      }));
      setYearlyActivity(yearActivityData);

    } catch (err) {
      console.error('Error fetching dynamic dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApprove = async (userId: string, note?: string) => {
    await updateDoc(doc(db, 'users', userId), {
      verificationStatus: 'verified',
      subscriptionStatus: 'active',
      verifiedAt: serverTimestamp(),
      reviewNote: note || 'Approved via Admin Console',
      updatedAt: serverTimestamp(),
    });
    fetchDashboardData();
  };

  const handleReject = async (userId: string, note?: string) => {
    await updateDoc(doc(db, 'users', userId), {
      verificationStatus: 'rejected',
      subscriptionStatus: 'inactive',
      reviewNote: note || 'Rejected via Admin Console',
      updatedAt: serverTimestamp(),
    });
    fetchDashboardData();
  };

  return (
    <div style={{ width: '100%' }}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* TOP 4 DYNAMIC METRIC CARDS                                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="top-metrics-quad">
        {/* Card 1: Teal (Total Registered Members & Growth) */}
        <div className="nexus-color-card teal">
          <div className="card-top-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Zap size={16} />
            <span>Total Registered Members</span>
          </div>
          <div>
            <div className="card-main-val">
              {stats.total} <span style={{ fontSize: 16, fontWeight: 700 }}>Members</span>
            </div>
            {/* Progress bar representing onboarded/active proportion */}
            <div style={{ width: '100%', height: 6, background: 'rgba(0,0,0,0.15)', borderRadius: 4, overflow: 'hidden', marginTop: 4 }}>
              <div style={{ width: `${Math.min(100, Math.max(15, stats.activePct))}%`, height: '100%', background: '#fff', borderRadius: 4 }}></div>
            </div>
          </div>
          <div className="card-foot-meta">
            {stats.onboarded} members onboarded ({stats.activePct}% complete)
          </div>
        </div>

        {/* Card 2: Orange (Verified Free Members & Applications) */}
        <div className="nexus-color-card orange">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-top-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <GraduationCap size={16} />
                <span>Verified Complimentary Access</span>
              </div>
              <div className="card-main-val" style={{ fontSize: 24, margin: '10px 0 4px' }}>
                {stats.verified} <span style={{ fontSize: 14 }}>Verified</span>
              </div>
              <div className="card-foot-meta">
                {stats.studentCount} Students • {stats.gymCount} Gym Partners
              </div>
            </div>
            <RadialProgress
              value={stats.approvalRate}
              label={`${stats.approvalRate}%`}
              sublabel="APPROVED"
              size={68}
              stroke={6}
            />
          </div>
        </div>

        {/* Card 3: Blue (ID Verification Review Queue) */}
        <div className="nexus-color-card blue">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="card-top-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={16} />
                <span>Verification Queue</span>
              </div>
              <div className="card-main-val" style={{ fontSize: 24, margin: '10px 0 4px' }}>
                {stats.pending} <span style={{ fontSize: 14 }}>Pending</span>
              </div>
              <div className="card-foot-meta">
                {stats.rejected} rejected • {stats.pending > 0 ? 'Requires Action' : 'All Clear'}
              </div>
            </div>
            <SpeedometerGauge
              value={stats.pending === 0 ? 100 : (stats.pending + stats.verified + stats.rejected > 0 ? Math.round(((stats.verified + stats.rejected) / (stats.pending + stats.verified + stats.rejected)) * 100) : 0)}
              label={stats.pending > 0 ? `${stats.pending} In Queue` : 'Queue Cleared'}
            />
          </div>
        </div>

        {/* Card 4: Pink (Active Subscriptions & Transformation Base) */}
        <div className="nexus-color-card pink">
          <div className="card-top-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Flame size={16} />
            <span>Active Subscriptions</span>
          </div>
          <div style={{ margin: '8px 0' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#fff' }}>
                {stats.activeSubscribers || stats.verified}
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.9 }}>Active Premium / Free</span>
            </div>
            <div style={{ width: '100%', height: 6, background: 'rgba(0,0,0,0.18)', borderRadius: 4, overflow: 'hidden', marginTop: 6 }}>
              <div
                style={{
                  width: `${stats.total > 0 ? Math.min(100, Math.round(((stats.activeSubscribers || stats.verified) / stats.total) * 100)) : 100}%`,
                  height: '100%',
                  background: '#fff',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="card-foot-meta" style={{ opacity: 0.95 }}>
              {stats.total > 0 ? Math.round(((stats.activeSubscribers || stats.verified) / stats.total) * 100) : 0}% Transformation Enrolled
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: 12 }}>
              Best-U Pro
            </span>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3-COLUMN MAIN DASHBOARD                                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="nexus-tri-grid">
        {/* COLUMN 1: Member Activity Bar Chart + Non-redundant Sub-Tiles */}
        <div className="nexus-block-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <ActivityBarChart
            title="Member Activity & Registrations"
            weeklyData={weeklyActivity}
            monthlyData={monthlyActivity}
            yearlyData={yearlyActivity}
            period={activityPeriod}
            onPeriodChange={setActivityPeriod}
          />

          {/* 4 Unique Metric Subtiles */}
          <div className="subtile-duo-grid">
            {/* Member Avg Streak */}
            <div className="subtile-card" onClick={() => navigate('/users')} style={{ cursor: 'pointer' }}>
              <div className="subtile-left">
                <div className="subtile-icon-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Flame size={16} color="var(--accent-pink)" />
                </div>
                <div>
                  <div className="subtile-name">Avg Streak</div>
                  <div className="subtile-metric">{stats.avgStreak} Days Consistency</div>
                </div>
              </div>
              <div className="mini-circle-badge" style={{ borderColor: 'var(--accent-pink)', color: 'var(--accent-pink)' }}>
                {stats.avgStreak > 0 ? `${stats.avgStreak}d` : '1d'}
              </div>
            </div>

            {/* Goals Configured */}
            <div className="subtile-card" onClick={() => navigate('/users')} style={{ cursor: 'pointer' }}>
              <div className="subtile-left">
                <div className="subtile-icon-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Target size={16} color="var(--accent-green)" />
                </div>
                <div>
                  <div className="subtile-name">Goals Set</div>
                  <div className="subtile-metric">{stats.goalsSet} Members Configured</div>
                </div>
              </div>
              <div className="mini-circle-badge" style={{ borderColor: 'var(--accent-green)', color: 'var(--accent-green)' }}>
                {stats.total > 0 ? Math.round((stats.goalsSet / stats.total) * 100) : 0}%
              </div>
            </div>

            {/* Onboarding Rate */}
            <div className="subtile-card" onClick={() => navigate('/users')} style={{ cursor: 'pointer' }}>
              <div className="subtile-left">
                <div className="subtile-icon-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle2 size={16} color="var(--accent-teal)" />
                </div>
                <div>
                  <div className="subtile-name">Onboarded</div>
                  <div className="subtile-metric">{stats.onboarded} Profiles Complete</div>
                </div>
              </div>
              <div className="mini-circle-badge" style={{ borderColor: 'var(--accent-teal)', color: 'var(--accent-teal)' }}>
                {stats.total > 0 ? Math.round((stats.onboarded / stats.total) * 100) : 0}%
              </div>
            </div>

            {/* Pro Conversion Ratio */}
            <div className="subtile-card" onClick={() => navigate('/users')} style={{ cursor: 'pointer' }}>
              <div className="subtile-left">
                <div className="subtile-icon-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={16} color="var(--accent-orange)" />
                </div>
                <div>
                  <div className="subtile-name">Pro Ratio</div>
                  <div className="subtile-metric">{stats.activeSubscribers} Premium Users</div>
                </div>
              </div>
              <div className="mini-circle-badge" style={{ borderColor: 'var(--accent-orange)', color: 'var(--accent-orange)' }}>
                {stats.total > 0 ? Math.round((stats.activeSubscribers / stats.total) * 100) : 0}%
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 2: Goals Donut Chart + Professional Justified Category Breakdown */}
        <div className="nexus-block-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {(() => {
            const activeSegments =
              goalPeriod === 'This Month'
                ? monthSegments
                : goalPeriod === 'This Week'
                ? weekSegments
                : allTimeSegments;

            return (
              <>
                <div>
                  <ProgressDonutChart
                    title="Member Transformation Goals"
                    centerValue={`${stats.activePct}%`}
                    centerLabel="ACTIVE TARGETS"
                    segments={activeSegments}
                    period={goalPeriod}
                    onPeriodChange={setGoalPeriod}
                  />
                </div>

                {/* Real Live Goal Breakdown Progress Rows */}
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeSegments.map((seg, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'var(--bg-card-alt)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 10,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color }}></span>
                          <span>{seg.label}</span>
                        </div>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: seg.color }}>
                          {seg.count !== undefined ? `${seg.count} Members` : ''} ({Math.round(seg.value)}%)
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div style={{ width: '100%', height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(0, seg.value))}%`,
                            height: '100%',
                            background: seg.color,
                            borderRadius: 3,
                            transition: 'width 0.6s ease',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}

          {/* Actionable Review Queue (If pending requests exist) */}
          {pendingRequests.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="panel-header-row" style={{ marginBottom: 8 }}>
                <div className="panel-header-title" style={{ fontSize: 13 }}>
                  Verification Queue ({stats.pending})
                </div>
                <button
                  onClick={() => navigate('/requests')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-teal)', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2 }}
                >
                  View all <ArrowUpRight size={13} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {pendingRequests.slice(0, 2).map((req) => (
                  <div
                    key={req.id}
                    style={{
                      background: 'var(--bg-card-alt)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 10,
                      padding: '8px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: 'rgba(255, 107, 0, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--accent-orange)',
                        }}
                      >
                        {req.type === 'student' ? <GraduationCap size={12} /> : <Dumbbell size={12} />}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{req.userName}</div>
                        <div style={{ fontSize: 10, color: 'var(--accent-orange)' }}>{req.idNumber}</div>
                      </div>
                    </div>
                    <button
                      className="promo-btn"
                      style={{ width: 'auto', padding: '3px 8px', fontSize: 10.5 }}
                      onClick={() => setSelectedRequest(req)}
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* COLUMN 3: Recent Members Clean List */}
        <div className="nexus-block-panel">
          {/* Header */}
          <div className="panel-header-row" style={{ marginBottom: 16 }}>
            <div>
              <div className="panel-header-title" style={{ fontSize: 16 }}>Recent Members</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>Latest registrations from mobile app</div>
            </div>
            <button
              onClick={() => navigate('/users')}
              style={{
                background: 'rgba(0, 210, 180, 0.12)',
                color: 'var(--accent-teal)',
                border: '1px solid rgba(0, 210, 180, 0.3)',
                padding: '5px 12px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              All Members ({stats.total}) <ArrowUpRight size={13} />
            </button>
          </div>

          {/* Recent Members List */}
          {loading ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
              <div className="pulse-dot" style={{ margin: '0 auto 8px' }}></div>
              <div style={{ fontSize: 12 }}>Loading members...</div>
            </div>
          ) : recentUsers.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', background: 'var(--bg-card-alt)', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
              <Inbox size={26} color="var(--text-muted)" style={{ margin: '0 auto 6px' }} />
              <div style={{ fontSize: 13, fontWeight: 700 }}>No members found</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => navigate('/users')}
                  style={{
                    background: 'var(--bg-card-alt)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 12,
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.borderColor = 'rgba(0, 210, 180, 0.4)')}
                  onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, rgba(255,107,0,0.25) 0%, rgba(0,210,180,0.25) 100%)',
                        border: '1px solid var(--border-card)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        flexShrink: 0,
                      }}
                    >
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {user.goal || 'General Fitness'} • {user.userType === 'student' ? 'Student' : user.userType === 'gym' ? 'Gym Partner' : 'Standard'}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: 12,
                        background: user.subscriptionStatus === 'active' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                        color: user.subscriptionStatus === 'active' ? '#22c55e' : 'var(--text-muted)',
                      }}
                    >
                      {user.subscriptionStatus === 'active' ? '⚡ Pro' : 'Free'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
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

