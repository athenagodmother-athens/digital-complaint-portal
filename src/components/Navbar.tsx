import { useState } from 'react';
import { Building2, Menu, X } from 'lucide-react';
import type { AuthSession, PageRoute } from '../types/portal';

interface NavbarProps {
  currentPage: PageRoute;
  session: AuthSession | null;
  onNavigate: (page: PageRoute) => void;
  onLogout: () => void;
}

interface NavItem {
  label: string;
  page: PageRoute;
}

export function Navbar({ currentPage, session, onNavigate, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavItem[] = (() => {
    if (!session) {
      return [
        { label: 'Home', page: 'home' },
        { label: 'Citizen Registration', page: 'citizen-register' },
        { label: 'Citizen Login', page: 'citizen-login' },
        { label: 'Admin Login', page: 'admin-login' },
      ];
    }
    if (session.role === 'citizen') {
      return [
        { label: 'Home', page: 'home' },
        { label: 'Dashboard', page: 'citizen-dashboard' },
        { label: 'Register Complaint', page: 'register-complaint' },
        { label: 'My Complaints', page: 'my-complaints' },
      ];
    }
    return [
      { label: 'Home', page: 'home' },
      { label: 'Admin Dashboard', page: 'admin-dashboard' },
      { label: 'Manage Complaints', page: 'manage-complaints' },
    ];
  })();

  const handleLinkClick = (page: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex items-center gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 group"
        >
          <div className="w-10 h-10 rounded bg-blue-900 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Building2 className="w-5 h-5 text-blue-200" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-blue-950 group-hover:text-blue-900 leading-snug">
              Digital Complaint Portal
            </span>
            <span className="block text-xs font-medium text-slate-500">
              Municipal Civic Grievance System
            </span>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleLinkClick(item.page)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-950 ${
                  active
                    ? 'text-blue-950 border-blue-900 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-blue-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          {session ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded">
                {session.role === 'admin' ? session.user.fullName : session.user.fullName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-950"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('citizen-login')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-950"
            >
              Submit Complaint
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden p-2 text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-md">
          {session && (
            <div className="px-3 py-2 bg-slate-50 rounded text-xs font-medium text-slate-700 mb-2">
              Signed in as: <strong className="text-blue-950">{session.user.fullName}</strong>
            </div>
          )}
          {navItems.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleLinkClick(item.page)}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md ${
                  active
                    ? 'bg-blue-50 text-blue-950 font-semibold border-l-4 border-blue-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 border-t border-slate-200">
            {session ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                className="w-full px-3 py-2.5 text-sm font-medium text-center text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('citizen-login')}
                className="w-full px-3 py-2.5 text-sm font-medium text-center text-white bg-blue-900 rounded-md hover:bg-blue-800 shadow-xs"
              >
                Submit Complaint
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
