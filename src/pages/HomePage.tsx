import { useEffect, useState } from 'react';
import { fetchPublicSummary } from '../services/api';
import type { AuthSession, ComplaintSummary, PageRoute } from '../types/portal';

interface HomePageProps {
  session: AuthSession | null;
  onNavigate: (page: PageRoute) => void;
}

export function HomePage({ session, onNavigate }: HomePageProps) {
  const [summary, setSummary] = useState<ComplaintSummary>({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  });

  useEffect(() => {
    let active = true;
    fetchPublicSummary().then((data) => {
      if (active) setSummary(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      <section className="border-b border-slate-200 pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-blue-950 max-w-2xl">
          Civic Complaint Submission and Status Tracking
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-2xl leading-relaxed">
          The Digital Complaint Portal allows local residents to report municipal issues,
          receive a tracking reference ID, and monitor progress until resolution.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!session && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('citizen-login')}
                className="px-4.5 py-2.5 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Citizen Login
              </button>
              <button
                type="button"
                onClick={() => onNavigate('citizen-register')}
                className="px-4.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Citizen Registration
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin-login')}
                className="px-4.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Admin Login
              </button>
            </>
          )}

          {session?.role === 'citizen' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('register-complaint')}
                className="px-4.5 py-2.5 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Register Complaint
              </button>
              <button
                type="button"
                onClick={() => onNavigate('my-complaints')}
                className="px-4.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                My Complaints
              </button>
              <button
                type="button"
                onClick={() => onNavigate('citizen-dashboard')}
                className="px-4.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Citizen Dashboard
              </button>
            </>
          )}

          {session?.role === 'admin' && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('admin-dashboard')}
                className="px-4.5 py-2.5 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Admin Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('manage-complaints')}
                className="px-4.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                Manage Complaints
              </button>
            </>
          )}
        </div>
      </section>

      <section aria-label="Portal overview statistics">
        <h2 className="text-lg font-semibold text-blue-950 mb-4">
          Current Municipal Complaint Summary
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Complaints</p>
            <p className="mt-2 text-3xl font-bold text-blue-950 font-mono tabular-nums">
              {summary.total}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Pending Review</p>
            <p className="mt-2 text-3xl font-bold text-amber-700 font-mono tabular-nums">
              {summary.pending}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">In Progress</p>
            <p className="mt-2 text-3xl font-bold text-blue-700 font-mono tabular-nums">
              {summary.inProgress}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Resolved</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {summary.resolved}
            </p>
          </div>
        </div>
      </section>

      <section aria-label="How the portal works">
        <h2 className="text-lg font-semibold text-blue-950 mb-4">
          How to Use This Portal
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-xs">
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-900 font-bold flex items-center justify-center mb-3 text-sm">
              01
            </div>
            <p className="text-sm font-bold text-blue-950">Register &amp; Sign In</p>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Create a citizen account with your contact details and ward number to
              access your personal dashboard.
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-xs">
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-900 font-bold flex items-center justify-center mb-3 text-sm">
              02
            </div>
            <p className="text-sm font-bold text-blue-950">Submit a Complaint</p>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Select the civic issue category, enter the exact location and description,
              and receive a tracking reference code.
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-xs">
            <div className="w-8 h-8 rounded bg-blue-50 text-blue-900 font-bold flex items-center justify-center mb-3 text-sm">
              03
            </div>
            <p className="text-sm font-bold text-blue-950">Track Resolution</p>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Check status updates and official remarks posted by municipal
              administrators under My Complaints.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
