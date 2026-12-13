/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CitizenDashboardPage } from './pages/CitizenDashboardPage';
import { CitizenLoginPage } from './pages/CitizenLoginPage';
import { CitizenRegisterPage } from './pages/CitizenRegisterPage';
import { HomePage } from './pages/HomePage';
import { ManageComplaintsPage } from './pages/ManageComplaintsPage';
import { MyComplaintsPage } from './pages/MyComplaintsPage';
import { RegisterComplaintPage } from './pages/RegisterComplaintPage';
import { getSavedSession, saveSession } from './services/api';
import type { AuthSession, PageRoute } from './types/portal';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'citizen-register',
  'citizen-login',
  'citizen-dashboard',
  'register-complaint',
  'my-complaints',
  'admin-login',
  'admin-dashboard',
  'manage-complaints',
];

function getRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

function resolveAuthorizedRoute(
  requested: PageRoute,
  session: AuthSession | null
): PageRoute {
  const citizenRoutes: PageRoute[] = [
    'citizen-dashboard',
    'register-complaint',
    'my-complaints',
  ];
  const adminRoutes: PageRoute[] = ['admin-dashboard', 'manage-complaints'];

  if (citizenRoutes.includes(requested)) {
    if (!session || session.role !== 'citizen') {
      return 'citizen-login';
    }
    return requested;
  }

  if (adminRoutes.includes(requested)) {
    if (!session || session.role !== 'admin') {
      return 'admin-login';
    }
    return requested;
  }

  if (requested === 'citizen-login' || requested === 'citizen-register') {
    if (session?.role === 'citizen') {
      return 'citizen-dashboard';
    }
  }

  if (requested === 'admin-login') {
    if (session?.role === 'admin') {
      return 'admin-dashboard';
    }
  }

  return requested;
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => getSavedSession());
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    resolveAuthorizedRoute(getRouteFromHash(), getSavedSession())
  );

  const navigate = useCallback(
    (targetPage: PageRoute, activeSession: AuthSession | null = session) => {
      const resolved = resolveAuthorizedRoute(targetPage, activeSession);
      setCurrentPage(resolved);
      const nextHash = resolved === 'home' ? '#home' : `#${resolved}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [session]
  );

  useEffect(() => {
    const handleHashChange = () => {
      const requested = getRouteFromHash();
      const resolved = resolveAuthorizedRoute(requested, session);
      setCurrentPage(resolved);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [session]);

  const handleLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    saveSession(newSession);
    if (newSession.role === 'citizen') {
      navigate('citizen-dashboard', newSession);
    } else {
      navigate('admin-dashboard', newSession);
    }
  };

  const handleLogout = () => {
    setSession(null);
    saveSession(null);
    navigate('home', null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        currentPage={currentPage}
        session={session}
        onNavigate={(page) => navigate(page)}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {currentPage === 'home' && (
          <HomePage session={session} onNavigate={(page) => navigate(page)} />
        )}

        {currentPage === 'citizen-register' && (
          <CitizenRegisterPage onNavigate={(page) => navigate(page)} />
        )}

        {currentPage === 'citizen-login' && (
          <CitizenLoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'citizen-dashboard' && session?.role === 'citizen' && (
          <CitizenDashboardPage
            citizen={session.user}
            token={session.token}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'register-complaint' && session?.role === 'citizen' && (
          <RegisterComplaintPage
            citizen={session.user}
            token={session.token}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'my-complaints' && session?.role === 'citizen' && (
          <MyComplaintsPage
            citizen={session.user}
            token={session.token}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'admin-login' && (
          <AdminLoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'admin-dashboard' && session?.role === 'admin' && (
          <AdminDashboardPage
            admin={session.user}
            token={session.token}
            onNavigate={(page) => navigate(page)}
          />
        )}

        {currentPage === 'manage-complaints' && session?.role === 'admin' && (
          <ManageComplaintsPage
            token={session.token}
            onNavigate={(page) => navigate(page)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Digital Complaint Portal</span>
          <span>Municipal Civic Grievance &amp; Resolution System</span>
        </div>
      </footer>
    </div>
  );
}
