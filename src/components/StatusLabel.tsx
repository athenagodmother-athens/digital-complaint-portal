import type { ComplaintPriority, ComplaintStatus } from '../types/portal';

const STATUS_BADGE_MAP: Record<ComplaintStatus, string> = {
  Submitted: 'text-slate-700 bg-slate-100 border border-slate-200',
  'Under Review': 'text-amber-800 bg-amber-50 border border-amber-200',
  Assigned: 'text-indigo-800 bg-indigo-50 border border-indigo-200',
  'In Progress': 'text-blue-800 bg-blue-50 border border-blue-200',
  Resolved: 'text-emerald-800 bg-emerald-50 border border-emerald-200',
  Pending: 'text-amber-800 bg-amber-50 border border-amber-200',
  Rejected: 'text-red-800 bg-red-50 border border-red-200',
};

const PRIORITY_BADGE_MAP: Record<ComplaintPriority, string> = {
  Low: 'text-slate-700 bg-slate-100 border border-slate-200',
  Medium: 'text-blue-900 bg-blue-50 border border-blue-200',
  High: 'text-red-800 bg-red-50 border border-red-200',
};

export function StatusLabel({ status }: { status: ComplaintStatus }) {
  const badgeClass = STATUS_BADGE_MAP[status] || 'text-slate-700 bg-slate-100 border border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${badgeClass}`}>
      {status}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: ComplaintPriority }) {
  const badgeClass = PRIORITY_BADGE_MAP[priority] || 'text-slate-700 bg-slate-100 border border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap ${badgeClass}`}>
      {priority}
    </span>
  );
}
