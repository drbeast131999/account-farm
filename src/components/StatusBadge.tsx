'use client';

import { AccountStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: AccountStatus;
}

const STATUS_CONFIG: Record<AccountStatus, { label: string; className: string }> = {
  signup_pending: { label: 'Signup Pending', className: 'badge-neutral' },
  warmup: { label: 'Warmup', className: 'badge-warning' },
  payment_added: { label: 'Payment Added', className: 'badge-neutral' },
  campaign_approved: { label: 'Approved', className: 'badge-success' },
  active: { label: 'Active', className: 'badge-success' },
  flagged: { label: 'Flagged', className: 'badge-danger' },
  retired: { label: 'Retired', className: 'badge-neutral' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span className={`badge ${config.className}`}>
      {config.label}
    </span>
  );
}
