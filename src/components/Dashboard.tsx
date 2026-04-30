'use client';

import { useState } from 'react';
import { Account, AccountStatus, NETWORKS, Network } from '@/lib/types';
import { useStore, useAccountFilters } from '@/lib/hooks';
import StatusBadge from './StatusBadge';
import Wizard from './Wizard';
import IdentityVault from './IdentityVault';
import LearnedInsights from './LearnedInsights';
import Settings from './Settings';
import LPScanner from './LPScanner';
import ApprovalTracker from './ApprovalTracker';
import BulkCreator from './BulkCreator';

export default function Dashboard() {
  const {
    accounts,
    isLoaded,
    flagAccount,
    changeAccountStatus,
    getAuditForAccount,
  } = useStore();
  const { filteredAccounts, networkFilter, setNetworkFilter, statusFilter, setStatusFilter, stats } =
    useAccountFilters(accounts);
  const [showWizard, setShowWizard] = useState(false);
  const [showVault, setShowVault] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLPScanner, setShowLPScanner] = useState(false);
  const [showApprovalTracker, setShowApprovalTracker] = useState(false);
  const [showBulkCreator, setShowBulkCreator] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState('');

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  const handleFlag = () => {
    if (selectedAccount && flagReason) {
      flagAccount(selectedAccount.id, flagReason);
      setShowFlagModal(false);
      setSelectedAccount(null);
      setFlagReason('');
    }
  };

  const getDaysActive = (createdAt: string) => {
    const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="min-h-screen p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Account Farm</h1>
          <p className="text-text-muted mt-1">Manage your ad network accounts</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setShowSettings(true)} className="btn btn-secondary">
            Settings
          </button>
          <button onClick={() => setShowBulkCreator(true)} className="btn btn-secondary">
            Bulk Create
          </button>
          <button onClick={() => setShowApprovalTracker(true)} className="btn btn-secondary">
            Tracker
          </button>
          <button onClick={() => setShowLPScanner(true)} className="btn btn-secondary">
            LP Scanner
          </button>
          <button onClick={() => setShowVault(true)} className="btn btn-secondary">
            Vault
          </button>
          <button onClick={() => setShowWizard(true)} className="btn btn-primary">
            New Account
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Accounts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-success">{stats.active}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-warning">{stats.warmup}</div>
          <div className="stat-label">In Warmup</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-danger">{stats.flagged}</div>
          <div className="stat-label">Flagged</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-accent">{stats.campaignApproved}</div>
          <div className="stat-label">Campaign Approved</div>
        </div>
      </div>

      <div className="mb-8">
        <LearnedInsights />
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <select
          className="select w-auto"
          value={networkFilter}
          onChange={(e) => setNetworkFilter(e.target.value as Network | 'all')}
        >
          <option value="all">All Networks</option>
          {NETWORKS.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
        </select>
        <select
          className="select w-auto"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as AccountStatus | 'all')}
        >
          <option value="all">All Statuses</option>
          <option value="signup_pending">Signup Pending</option>
          <option value="warmup">Warmup</option>
          <option value="payment_added">Payment Added</option>
          <option value="campaign_approved">Campaign Approved</option>
          <option value="active">Active</option>
          <option value="flagged">Flagged</option>
          <option value="retired">Retired</option>
        </select>
      </div>

      {filteredAccounts.length === 0 ? (
        <div className="card p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No accounts yet</h3>
          <p className="text-text-muted mb-6">Create your first account to get started</p>
          <button onClick={() => setShowWizard(true)} className="btn btn-primary">
            Create Account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((account) => (
            <div key={account.id} className="card p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{account.name}</h3>
                  <p className="text-sm text-text-muted">
                    {NETWORKS.find((n) => n.id === account.network)?.name}
                  </p>
                </div>
                <StatusBadge status={account.status} />
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Days Active</span>
                  <span>{getDaysActive(account.createdAt)}</span>
                </div>
                {account.landingPages.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-text-muted">LPs</span>
                    <span>{account.landingPages.length}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                <button
                  onClick={() => {
                    setSelectedAccount(account);
                    setShowFlagModal(true);
                  }}
                  className="btn btn-sm btn-secondary flex-1"
                >
                  Flag
                </button>
                <button
                  onClick={() => setSelectedAccount(account)}
                  className="btn btn-sm btn-secondary flex-1"
                >
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showWizard && (
        <Wizard onClose={() => setShowWizard(false)} onComplete={() => setShowWizard(false)} />
      )}

      {showVault && (
        <IdentityVault onClose={() => setShowVault(false)} />
      )}

      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}

      {showFlagModal && selectedAccount && (
        <div className="modal-overlay" onClick={() => setShowFlagModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Flag Account</h2>
            <p className="text-text-muted mb-4">
              Mark &quot;{selectedAccount.name}&quot; as flagged
            </p>
            <select
              className="select mb-4"
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
            >
              <option value="">Select reason...</option>
              <option value="lp_spammed">Landing page spammed</option>
              <option value="lp_banned">Landing page banned</option>
              <option value="payment_declined">Payment declined</option>
              <option value="payment_flagged">Payment method flagged</option>
              <option value="policy_violation">Policy violation</option>
              <option value="suspicious_activity">Suspicious activity</option>
              <option value="account_restricted">Account restricted</option>
              <option value="campaign_rejected">Campaign rejected</option>
              <option value="other">Other</option>
            </select>
            <div className="flex gap-3">
              <button onClick={handleFlag} className="btn btn-danger flex-1" disabled={!flagReason}>
                Flag Account
              </button>
              <button onClick={() => setShowFlagModal(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedAccount && !showFlagModal && (
        <div className="modal-overlay" onClick={() => setSelectedAccount(null)}>
          <div className="modal-content p-6 max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">{selectedAccount.name}</h2>
                <p className="text-text-muted">
                  {NETWORKS.find((n) => n.id === selectedAccount.network)?.name}
                </p>
              </div>
              <StatusBadge status={selectedAccount.status} />
            </div>
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-text-muted">Created</p>
                  <p>{new Date(selectedAccount.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-text-muted">Days Active</p>
                  <p>{getDaysActive(selectedAccount.createdAt)}</p>
                </div>
              </div>
              {selectedAccount.email && (
                <div>
                  <p className="text-sm text-text-muted">Email</p>
                  <p>{selectedAccount.email}</p>
                </div>
              )}
              {selectedAccount.landingPages.length > 0 && (
                <div>
                  <p className="text-sm text-text-muted">Landing Pages</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedAccount.landingPages.map((lp, i) => (
                      <span key={i} className="badge badge-neutral">{lp}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="mb-6">
              <h3 className="font-semibold mb-3">History</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {getAuditForAccount(selectedAccount.id).map((entry) => (
                  <div key={entry.id} className="text-sm p-2 bg-card rounded">
                    <div className="flex justify-between">
                      <span className="font-medium">{entry.action}</span>
                      <span className="text-text-muted">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-text-muted">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  changeAccountStatus(selectedAccount.id, 'retired');
                  setSelectedAccount(null);
                }}
                className="btn btn-secondary flex-1"
              >
                Retire
              </button>
              <button
                onClick={() => setSelectedAccount(null)}
                className="btn btn-primary flex-1"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LP Scanner */}
      {showLPScanner && <LPScanner onClose={() => setShowLPScanner(false)} />}

      {/* Approval Tracker */}
      {showApprovalTracker && <ApprovalTracker onClose={() => setShowApprovalTracker(false)} />}

      {/* Bulk Creator */}
      {showBulkCreator && <BulkCreator onClose={() => setShowBulkCreator(false)} />}

      {/* Settings */}
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}
