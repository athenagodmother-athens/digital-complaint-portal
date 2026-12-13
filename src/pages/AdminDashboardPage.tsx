import { useEffect, useMemo, useState } from 'react';
import { StatusLabel } from '../components/StatusLabel';
import {
  COMPLAINT_CATEGORIES,
  computeComplaintSummary,
  fetchAllComplaints,
} from '../services/api';
import type { AdminUser, Complaint, PageRoute } from '../types/portal';
import { formatDisplayDate } from '../utils/format';

interface AdminDashboardPageProps {
  admin: AdminUser;
  token: string;
  onNavigate: (page: PageRoute) => void;
}

export function AdminDashboardPage({
  admin,
  token,
  onNavigate,
}: AdminDashboardPageProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAllComplaints(token)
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
  }, [token]);

  const summary = useMemo(() => computeComplaintSummary(complaints), [complaints]);

  const categoryStats = useMemo(() => {
    return COMPLAINT_CATEGORIES.map((category) => {
      const subset = complaints.filter((item) => item.category === category);
      return {
        category,
        ...computeComplaintSummary(subset),
      };
    }).filter((row) => row.total > 0);
  }, [complaints]);

  const recentComplaints = complaints.slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            <strong className="text-blue-950">{admin.fullName}</strong> · {admin.department}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('manage-complaints')}
          className="px-4.5 py-2 text-sm font-medium text-white bg-blue-900 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
        >
          Manage Complaints
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
        >
          {error}
        </div>
      )}

      <section aria-label="Overall municipal complaint counts">
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-5">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Complaints</p>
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

      <section aria-label="Complaints by category">
        <h2 className="text-lg font-semibold text-blue-950 mb-3">
          Complaints by Category
        </h2>
        {loading ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs">
            Loading category breakdown...
          </div>
        ) : categoryStats.length === 0 ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs">
            No complaints recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold text-right">Total</th>
                  <th className="py-3 px-4 font-semibold text-right">Pending</th>
                  <th className="py-3 px-4 font-semibold text-right">In Progress</th>
                  <th className="py-3 px-4 font-semibold text-right">Resolved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {categoryStats.map((row) => (
                  <tr key={row.category} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.category}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-blue-950 font-semibold">
                      {row.total}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700">
                      {row.pending}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-blue-700">
                      {row.inProgress}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                      {row.resolved}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Recent resident complaints">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-blue-950">
            Latest Resident Submissions
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('manage-complaints')}
            className="text-sm font-medium text-blue-900 hover:underline cursor-pointer"
          >
            Open Manage Complaints
          </button>
        </div>

        {loading ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs">
            Loading recent submissions...
          </div>
        ) : recentComplaints.length === 0 ? (
          <div className="border border-slate-200 rounded-lg p-6 text-sm text-slate-600 bg-white shadow-xs">
            No resident complaints found.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Reference ID</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Resident</th>
                  <th className="py-3 px-4 font-semibold">Title</th>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap">Ward</th>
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
                    <td className="py-3 px-4 text-slate-800 whitespace-nowrap font-medium">
                      {complaint.citizenName}
                    </td>
                    <td className="py-3 px-4 text-slate-900">
                      {complaint.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {complaint.ward}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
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
