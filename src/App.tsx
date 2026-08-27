import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from './services/firebase';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';

import { RequestsPage } from './pages/RequestsPage';
import { VerifiedUsersPage } from './pages/VerifiedUsersPage';
import { UserManagementPage } from './pages/UserManagementPage';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes cache to prevent redundant refetches
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Real-time listener for pending verification count
    const unsubSnap = onSnapshot(collection(db, 'users'), (snapshot) => {
      const pending = snapshot.docs.filter(
        (doc) => doc.data().verificationStatus === 'pending'
      ).length;
      setPendingCount(pending);
    });

    return () => {
      unsubAuth();
      unsubSnap();
    };
  }, []);

  const handleManualSync = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-app)',
          gap: 16,
        }}
      >
        <img
          src="/welcome-logo.png"
          alt="Best-U"
          style={{ height: 56, width: 'auto', filter: 'drop-shadow(0 4px 16px rgba(255,107,0,0.5))' }}
        />
        <div style={{ color: 'var(--accent-teal)', fontSize: 15, fontWeight: 800, letterSpacing: '1px' }}>
          LOADING BEST-U WORKSPACE...
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={!user ? <LoginPage /> : <Navigate to="/" replace />}
          />

          {/* Full-Width Nexus Layout */}
          <Route
            path="/*"
            element={
              user ? (
                <div className="nexus-app-layout">
                  <Sidebar pendingCount={pendingCount} />
                  <div className="nexus-main-viewport">
                    <TopNavbar
                      onSearchChange={setSearch}
                      searchValue={search}
                      onRefresh={handleManualSync}
                      isRefreshing={isRefreshing}
                    />
                    <main className="nexus-page-content">
                      <Routes>
                        <Route path="/" element={<DashboardPage />} />

                        <Route path="/requests" element={<RequestsPage />} />
                        <Route path="/verified" element={<VerifiedUsersPage />} />
                        <Route path="/users" element={<UserManagementPage />} />
                        <Route path="/progress" element={<Navigate to="/users" replace />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </main>
                  </div>
                </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;

