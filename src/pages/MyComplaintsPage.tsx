import { useEffect, useMemo, useState } from 'react';
import { PriorityLabel, StatusLabel } from '../components/StatusLabel';
import { fetchCitizenComplaints } from '../services/api';
import type { Citizen, Complaint, ComplaintStatus, PageRoute } from '../types/portal';
import { formatDisplayDate } from '../utils/format';

interface MyComplaintsPageProps {
  citizen: Citizen;
  token: string;
  onNavigate: (page: PageRoute) => void;
}

const STATUS_FILTERS: Array<'All' | ComplaintStatus> = [
  'All',
  'Pending',
  'In Progress',
  'Resolved',
  'Rejected',
];

const TRACKING_STEPS = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
] as const;

function getActiveStepIndex(status: ComplaintStatus): number {
  switch (status) {
    case 'Pending':
      return 1; // Under Review
    case 'In Progress':
      return 3; // In Progress
    case 'Resolved':
      return 4; // Resolved
    case 'Rejected':
      return 1;
    default:
      return 0;
  }
}

export function MyComplaintsPage({
  citizen,
  token,
  onNavigate,
}: MyComplaintsPageProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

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

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesQuery =
        !query ||
        item.referenceCode.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [complaints, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Complaints</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your submitted complaints, view complete details, and follow status updates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('register-complaint')}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Register Complaint
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded"
        >
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded border border-slate-200">
          {STATUS_FILTERS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor="my-complaints-search" className="sr-only">
            Search complaints
          </label>
          <input
            id="my-complaints-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, or location..."
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      {loading ? (
        <div className="border border-slate-200 rounded p-6 text-sm text-slate-600">
          Loading complaints...
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="border border-slate-200 rounded p-6 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-4">
          <p>
            {complaints.length === 0
              ? 'No complaints have been submitted under your account yet.'
              : 'No complaints match your current filter or search query.'}
          </p>
          {complaints.length === 0 ? (
            <button
              type="button"
              onClick={() => onNavigate('register-complaint')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 cursor-pointer"
            >
              Register Complaint
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setSearchQuery('');
              }}
              className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Complaint ID</th>
                <th className="py-3 px-4 font-semibold">Complaint Title</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Category</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Location</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Date</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredComplaints.map((complaint) => {
                const isSelected = selectedComplaint?.id === complaint.id;
                return (
                  <tr
                    key={complaint.id}
                    className={isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      {complaint.referenceCode}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium">
                      {complaint.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {complaint.category}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{complaint.location}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDisplayDate(complaint.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={complaint.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedComplaint(isSelected ? null : complaint)
                        }
                        className="px-3 py-1 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50 rounded hover:bg-blue-100 cursor-pointer"
                      >
                        {isSelected ? 'Hide Details' : 'View Details'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedComplaint && (
        <section
          aria-label="Complete complaint details and tracking"
          className="border border-slate-300 rounded p-6 bg-slate-50 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="font-mono text-xs text-slate-500 tabular-nums">
                Complaint ID: {selectedComplaint.referenceCode} · Submitted{' '}
                {formatDisplayDate(selectedComplaint.createdAt)}
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                {selectedComplaint.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedComplaint(null)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
            >
              Close Details
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Complaint Status Tracking
            </h3>
            {selectedComplaint.status === 'Rejected' ? (
              <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded">
                This complaint has been marked as <strong>Rejected</strong> by administration.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {TRACKING_STEPS.map((step, idx) => {
                  const activeIndex = getActiveStepIndex(selectedComplaint.status);
                  const isDone = idx <= activeIndex;
                  const isCurrent = idx === activeIndex;
                  return (
                    <div
                      key={step}
                      className={`p-3 rounded border text-center text-xs font-medium ${
                        isCurrent
                          ? 'bg-blue-50 border-blue-700 text-blue-800 font-semibold'
                          : isDone
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      <p className="font-mono font-bold mb-1">0{idx + 1}</p>
                      <p>{step}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm bg-white border border-slate-200 rounded p-5">
            <div>
              <dt className="text-slate-500">Category</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedComplaint.category}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Location &amp; Ward</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedComplaint.location} ({selectedComplaint.ward})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Priority</dt>
              <dd className="mt-0.5 font-medium">
                <PriorityLabel priority={selectedComplaint.priority} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Current Status</dt>
              <dd className="mt-0.5">
                <StatusLabel status={selectedComplaint.status} />
              </dd>
            </div>
          </dl>

          <div className="bg-white border border-slate-200 rounded p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Description</h3>
            <p className="text-sm text-slate-800 leading-relaxed">
              {selectedComplaint.description}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded p-5 space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Administrative Remarks &amp; Updates
            </h3>
            <p className="text-sm text-slate-800">
              {selectedComplaint.adminRemarks
                ? selectedComplaint.adminRemarks
                : 'No administrative remarks have been posted yet. Check back soon for updates.'}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
