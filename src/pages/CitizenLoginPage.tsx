import { useState, type FormEvent } from 'react';
import { loginCitizen } from '../services/api';
import type { AuthSession, PageRoute } from '../types/portal';

interface CitizenLoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
  onNavigate: (page: PageRoute) => void;
}

export function CitizenLoginPage({ onLoginSuccess, onNavigate }: CitizenLoginPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setError('Please enter your email or mobile number and password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await loginCitizen({ identifier: trimmedIdentifier, password });
      if (!response.success || !response.data) {
        setError(response.message || 'Sign in failed. Please verify your credentials.');
        return;
      }
      onLoginSuccess(response.data);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCitizen = () => {
    setIdentifier('resident@example.com');
    setPassword('citizen123');
    setError('');
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="border border-slate-200 rounded p-6 sm:p-8 bg-white">
        <h1 className="text-2xl font-bold text-slate-900">Citizen Login</h1>
        <p className="mt-1 text-sm text-slate-600">
          Sign in using your email address or mobile number.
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
            <label htmlFor="citizen-identifier" className="block text-sm font-medium text-slate-700">
              Email or Mobile Number
            </label>
            <input
              id="citizen-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="resident@example.com or 9876543210"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="citizen-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="citizen-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('citizen-register')}
            className="font-medium text-blue-700 hover:underline cursor-pointer"
          >
            New resident? Register here
          </button>
          <button
            type="button"
            onClick={fillDemoCitizen}
            className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
          >
            Use demo resident
          </button>
        </div>
      </div>
    </div>
  );
}
