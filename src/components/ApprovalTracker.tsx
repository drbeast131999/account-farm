'use client';

import { useStore } from '@/lib/hooks';
import { NETWORKS } from '@/lib/types';

interface ApprovalTrackerProps {
  onClose: () => void;
}

export default function ApprovalTracker({ onClose }: ApprovalTrackerProps) {
  const { accounts } = useStore();

  // Calculate approval stats per network
  const networkStats = NETWORKS.map(network => {
    const networkAccounts = accounts.filter(a => a.network === network.id);
    const approved = networkAccounts.filter(a =>
      a.status === 'campaign_approved' || a.status === 'active'
    ).length;
    const total = networkAccounts.length;
    const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;

    return {
      ...network,
      total,
      approved,
      approvalRate,
    };
  });

  // Calculate average warmup time from accounts
  const accountsWithWarmup = accounts.filter(a => a.status !== 'warmup');
  const avgWarmupDays = accountsWithWarmup.length > 0
    ? Math.round(accountsWithWarmup.reduce((sum, a) => {
        const created = new Date(a.createdAt).getTime();
        const now = Date.now();
        return sum + (now - created) / (1000 * 60 * 60 * 24);
      }, 0) / accountsWithWarmup.length)
    : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Approval Tracker</h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="stat-card text-center">
            <div className="stat-value">{accounts.length}</div>
            <div className="stat-label">Total Accounts</div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-value text-success">
              {accounts.filter(a => a.status === 'active').length}
            </div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-value text-accent">{avgWarmupDays}d</div>
            <div className="stat-label">Avg Age</div>
          </div>
        </div>

        <h3 className="font-semibold mb-4">Approval Rate by Network</h3>
        <div className="space-y-3">
          {networkStats.map(network => (
            <div key={network.id} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{network.name}</span>
                <span className="text-sm text-text-muted">
                  {network.approved}/{network.total} accounts
                </span>
              </div>
              <div className="h-2 bg-card rounded-full overflow-hidden">
                <div
                  className={`h-full ${network.approvalRate >= 80 ? 'bg-success' :
                    network.approvalRate >= 50 ? 'bg-warning' : 'bg-danger'}`}
                  style={{ width: `${network.approvalRate}%` }}
                />
              </div>
              <div className="flex justify-between mt-1 text-xs text-text-muted">
                <span>{network.approvalRate}% approval rate</span>
                <span>Min budget: ${network.minBudget}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 card p-4 bg-card">
          <h3 className="font-semibold mb-2">Tips for Faster Approvals</h3>
          <ul className="text-sm text-text-muted space-y-1 list-disc list-inside">
            <li>Wait 48 hours after account creation before launching</li>
            <li>Start with small budget ($5-10/day) for first campaign</li>
            <li>Target 1-3 countries initially</li>
            <li>Use clean, original landing pages</li>
            <li>Match targeting to proxy country</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
