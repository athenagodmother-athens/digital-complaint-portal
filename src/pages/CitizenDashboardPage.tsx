import { useEffect, useState } from 'react';
import { StatusLabel } from '../components/StatusLabel';
import { computeComplaintSummary, fetchCitizenComplaints } from '../services/api';
import type { Citizen, Complaint, PageRoute } from '../types/portal';
import { formatDisplayDate } from '../utils/format';

interface CitizenDashboardPageProps {
  citizen: Citizen;
  token: string;
  onNavigate: (page: PageRoute) => void;
}

export function CitizenDashboardPage({
  citizen,
  token,
  onNavigate,
}: CitizenDashboardPageProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCitizenComplaints(citizen.id, token)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setComplaints(res.data);
        } else {
          setError(res.message || 'Unable to load complaints.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [citizen.id, token]);

  const summary = computeComplaintSummary(complaints);
  const recentComplaints = complaints.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">Citizen Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Welcome, <strong className="text-blue-950">{citizen.fullName}</strong> · Ward: {citizen.ward} · {citizen.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('register-complaint')}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            Register Complaint
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my-complaints')}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            My Complaints
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
        >
          {error}
        </div>
      )}

      <section aria-label="Complaint summary counts">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Submitted</p>
            <p className="mt-2 text-2xl font-bold text-blue-950 font-mono tabular-nums">
              {summary.total}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Pending</p>
            <p className="mt-2 text-2xl font-bold text-amber-700 font-mono tabular-nums">
              {summary.pending}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider">In Progress</p>
            <p className="mt-2 text-2xl font-bold text-blue-700 font-mono tabular-nums">
              {summary.inProgress}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Resolved</p>
            <p className="mt-2 text-2xl font-bold text-emerald-700 font-mono tabular-nums">
              {summary.resolved}
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Recent complaints">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-blue-950">Recent Complaints</h2>
          {complaints.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('my-complaints')}
              className="text-sm font-medium text-blue-900 hover:underline cursor-pointer"
            >
              View all ({complaints.length})
            </button>
          )}
        </div>

        {loading ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs">
            Loading your complaints...
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs flex flex-wrap items-center justify-between gap-4">
            <p>You have not submitted any civic complaints yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('register-complaint')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 cursor-pointer shadow-xs"
            >
              Submit First Complaint
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Reference ID</th>
                  <th className="py-3 px-4 font-semibold">Title</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Category</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Submitted Date</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {recentComplaints.map((complaint) => (
                  <tr key={complaint.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      {complaint.referenceCode}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium">
                      {complaint.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {complaint.category}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-xs whitespace-nowrap tabular-nums">
                      {formatDisplayDate(complaint.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={complaint.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
