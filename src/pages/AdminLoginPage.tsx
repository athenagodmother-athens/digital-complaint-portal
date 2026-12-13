import { useState, type FormEvent } from 'react';
import { loginAdmin } from '../services/api';
import type { AuthSession, PageRoute } from '../types/portal';

interface AdminLoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
  onNavigate: (page: PageRoute) => void;
}

export function AdminLoginPage({ onLoginSuccess, onNavigate }: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await loginAdmin({ identifier: email, password });
      if (!response.success || !response.data) {
        setError(response.message || 'Administrator sign in failed.');
        return;
      }
      onLoginSuccess(response.data);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAdmin = () => {
    setEmail('admin@municipality.gov');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="border border-slate-200 rounded p-6 sm:p-8 bg-white">
        <h1 className="text-2xl font-bold text-slate-900">Admin Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Authorized municipal staff sign in to review and update complaints.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="admin-identifier" className="block text-sm font-medium text-slate-700">
              Administrator Email
            </label>
            <input
              id="admin-identifier"
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@municipality.gov"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('citizen-login')}
            className="font-medium text-blue-700 hover:underline cursor-pointer"
          >
            Go to Citizen Login
          </button>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
          >
            Use demo admin
          </button>
        </div>
      </div>
    </div>
  );
}
