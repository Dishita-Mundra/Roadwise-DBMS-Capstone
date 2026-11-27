import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const s = status.toLowerCase();

  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200';

  if (s === 'paid' || s === 'active' || s === 'valid' || s === 'approved' || s === 'success' || s === 'on duty') {
    colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (s === 'pending' || s === 'under review' || s === 'submitted' || s === 'low') {
    colorClasses = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (s === 'overdue' || s === 'suspended' || s === 'expired' || s === 'rejected' || s === 'failed' || s === 'critical' || s === 'high') {
    colorClasses = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (s === 'under appeal' || s === 'medium' || s === 'flagged') {
    colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200';
  } else if (s === 'dismissed' || s === 'cancelled' || s === 'off duty') {
    colorClasses = 'bg-slate-100 text-slate-600 border-slate-300';
  }

  const sizeClasses = size === 'sm'
    ? 'text-xs px-2 py-0.5'
    : size === 'lg'
    ? 'text-sm px-3.5 py-1.5 font-semibold'
    : 'text-xs px-2.5 py-1 font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${colorClasses} ${sizeClasses} transition-colors`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
      {status}
    </span>
  );
};
