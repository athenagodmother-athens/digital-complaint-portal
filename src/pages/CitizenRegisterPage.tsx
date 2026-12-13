import { useState, type FormEvent } from 'react';
import { registerCitizen } from '../services/api';
import type { PageRoute } from '../types/portal';

interface CitizenRegisterPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function CitizenRegisterPage({ onNavigate }: CitizenRegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [ward, setWard] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !ward.trim() || !address.trim()) {
      setError('Please complete all required registration fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await registerCitizen({
        fullName,
        email,
        phone,
        ward,
        address,
        password,
      });

      if (!response.success) {
        setError(response.message || 'Registration failed.');
        return;
      }

      setSuccessMessage(
        response.message || 'Account created successfully. You can now sign in.'
      );
      setFullName('');
      setEmail('');
      setPhone('');
      setWard('');
      setAddress('');
      setPassword('');
      setConfirmPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="border border-slate-200 rounded p-6 sm:p-8 bg-white">
        <h1 className="text-2xl font-bold text-slate-900">Citizen Registration</h1>
        <p className="mt-1 text-sm text-slate-600">
          Create a resident account to submit and track civic complaints.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded"
          >
            {error}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-5 p-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded flex flex-wrap items-center justify-between gap-3"
          >
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => onNavigate('citizen-login')}
              className="text-sm font-semibold text-emerald-900 underline cursor-pointer"
            >
              Proceed to Login
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-full-name" className="block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="reg-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Asha Verma"
              className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="resident@example.com"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="reg-ward" className="block text-sm font-medium text-slate-700">
                Ward Number
              </label>
              <input
                id="reg-ward"
                type="text"
                required
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                placeholder="e.g. Ward 4"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reg-address" className="block text-sm font-medium text-slate-700">
                Residential Address
              </label>
              <input
                id="reg-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House no., street name, locality"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-slate-700">
                Confirm Password
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating Account...' : 'Register Account'}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('citizen-login')}
              className="text-sm font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Already registered? Citizen Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
