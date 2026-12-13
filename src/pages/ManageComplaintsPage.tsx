import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { PriorityLabel, StatusLabel } from '../components/StatusLabel';
import {
  COMPLAINT_CATEGORIES,
  fetchAllComplaints,
  updateComplaintStatus,
} from '../services/api';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  PageRoute,
} from '../types/portal';
import { formatDisplayDate } from '../utils/format';

interface ManageComplaintsPageProps {
  token: string;
  onNavigate: (page: PageRoute) => void;
}

const STATUS_OPTIONS: ComplaintStatus[] = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

export function ManageComplaintsPage({
  token,
  onNavigate,
}: ManageComplaintsPageProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ComplaintCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeComplaint, setActiveComplaint] = useState<Complaint | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>('Pending');
  const [editRemarks, setEditRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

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

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return complaints.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      const matchesQuery =
        !query ||
        item.referenceCode.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.citizenName.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.ward.toLowerCase().includes(query);
      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [complaints, statusFilter, categoryFilter, searchQuery]);

  const openEditor = (complaint: Complaint) => {
    setActiveComplaint(complaint);
    setEditStatus(complaint.status);
    setEditRemarks(complaint.adminRemarks);
    setSaveMessage('');
    setError('');
  };

  const handleSaveUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeComplaint) return;

    setSaving(true);
    setError('');
    setSaveMessage('');

    try {
      const response = await updateComplaintStatus(
        {
          complaintId: activeComplaint.id,
          status: editStatus,
          adminRemarks: editRemarks,
        },
        token
      );

      if (!response.success || !response.data) {
        setError(response.message || 'Unable to update complaint.');
        return;
      }

      const updatedComplaint = response.data;
      setComplaints((prev) =>
        prev.map((item) => (item.id === updatedComplaint.id ? updatedComplaint : item))
      );
      setActiveComplaint(updatedComplaint);
      setSaveMessage(
        response.message ||
          `Updated ${updatedComplaint.referenceCode} to ${updatedComplaint.status}.`
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Complaints</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review submitted complaints, update resolution status, and record official remarks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('admin-dashboard')}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Back to Dashboard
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

      {saveMessage && (
        <div
          role="status"
          className="p-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded"
        >
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="manage-search" className="block text-xs font-medium text-slate-600 mb-1">
            Search Complaints
          </label>
          <input
            id="manage-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Reference ID, resident, title, ward..."
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
          />
        </div>

        <div>
          <label htmlFor="manage-status-filter" className="block text-xs font-medium text-slate-600 mb-1">
            Filter by Status
          </label>
          <select
            id="manage-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | ComplaintStatus)}
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="manage-category-filter" className="block text-xs font-medium text-slate-600 mb-1">
            Filter by Category
          </label>
          <select
            id="manage-category-filter"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'All' | ComplaintCategory)
            }
            className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
          >
            <option value="All">All Categories</option>
            {COMPLAINT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeComplaint && (
        <section
          aria-label="Update complaint status"
          className="border border-slate-300 rounded p-6 bg-slate-50 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="font-mono text-xs text-slate-600 tabular-nums">
                {activeComplaint.referenceCode} · Submitted{' '}
                {formatDisplayDate(activeComplaint.createdAt)}
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                {activeComplaint.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveComplaint(null)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
            >
              Close Panel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-white border border-slate-200 rounded p-4">
            <div>
              <p className="text-slate-500">Resident Name &amp; Phone</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {activeComplaint.citizenName} ({activeComplaint.citizenPhone})
              </p>
            </div>
            <div>
              <p className="text-slate-500">Location &amp; Ward</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {activeComplaint.location} · {activeComplaint.ward}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Category &amp; Priority</p>
              <p className="mt-0.5 font-medium text-slate-900">
                {activeComplaint.category} ·{' '}
                <PriorityLabel priority={activeComplaint.priority} />
              </p>
            </div>
            <div className="sm:col-span-3 border-t border-slate-200 pt-3">
              <p className="text-slate-500">Resident Description</p>
              <p className="mt-1 text-slate-800 leading-relaxed">
                {activeComplaint.description}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="edit-complaint-status"
                  className="block text-sm font-medium text-slate-700"
                >
                  Update Status
                </label>
                <select
                  id="edit-complaint-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                  className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-complaint-remarks"
                  className="block text-sm font-medium text-slate-700"
                >
                  Official Administrator Remarks
                </label>
                <textarea
                  id="edit-complaint-remarks"
                  rows={2}
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Enter action taken, assigned division, or resolution details..."
                  className="mt-1 w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded hover:bg-blue-800 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving Changes...' : 'Save Update'}
              </button>
              <button
                type="button"
                onClick={() => setActiveComplaint(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <div className="border border-slate-200 rounded p-6 text-sm text-slate-600">
          Loading complaints...
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="border border-slate-200 rounded p-6 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-4">
          <p>No complaints match the selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setCategoryFilter('All');
              setSearchQuery('');
            }}
            className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Reference ID</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Resident</th>
                <th className="py-3 px-4 font-semibold">Title</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Category</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Ward</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Priority</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Submitted</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredComplaints.map((complaint) => {
                const isSelected = activeComplaint?.id === complaint.id;
                return (
                  <tr
                    key={complaint.id}
                    className={isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      {complaint.referenceCode}
                    </td>
                    <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                      {complaint.citizenName}
                    </td>
                    <td className="py-3 px-4 text-slate-900 font-medium">
                      {complaint.title}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {complaint.category}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {complaint.ward}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <PriorityLabel priority={complaint.priority} />
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDisplayDate(complaint.createdAt)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusLabel status={complaint.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditor(complaint)}
                        className="px-3 py-1 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50 rounded hover:bg-blue-100 cursor-pointer"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
