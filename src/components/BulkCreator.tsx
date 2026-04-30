'use client';

import { useState } from 'react';
import { NETWORKS, Network } from '@/lib/types';
import { useStore } from '@/lib/hooks';

interface BulkCreatorProps {
  onClose: () => void;
}

export default function BulkCreator({ onClose }: BulkCreatorProps) {
  const { accounts } = useStore();
  const [network, setNetwork] = useState<Network>('propellerads');
  const [count, setCount] = useState(5);
  const [schedule, setSchedule] = useState<'immediate' | 'daily' | 'weekly'>('daily');
  const [generating, setGenerating] = useState(false);
  const [created, setCreated] = useState<Array<{ name: string; scheduledFor: string; status: 'pending' | 'ready' }>>([]);

  const selectedNetwork = NETWORKS.find(n => n.id === network);

  const handleGenerate = () => {
    setGenerating(true);
    const newAccounts: Array<{ name: string; scheduledFor: string; status: 'pending' | 'ready' }> = [];

    for (let i = 0; i < count; i++) {
      let scheduledFor: Date;
      if (schedule === 'daily') {
        scheduledFor = new Date();
        scheduledFor.setDate(scheduledFor.getDate() + i);
      } else if (schedule === 'weekly') {
        scheduledFor = new Date();
        scheduledFor.setDate(scheduledFor.getDate() + (i * 7));
      } else {
        scheduledFor = new Date();
      }

      const existingCount = accounts.filter(a => a.network === network).length;
      newAccounts.push({
        name: `${selectedNetwork?.name} #${existingCount + i + 1}`,
        scheduledFor: scheduledFor.toLocaleDateString(),
        status: 'pending' as const,
      });
    }

    setTimeout(() => {
      setCreated(newAccounts);
      setGenerating(false);
    }, 1500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Bulk Account Creator</h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="card p-4 mb-6">
          <h3 className="font-semibold mb-4">Why stagger account creation?</h3>
          <p className="text-sm text-text-muted mb-3">
            Creating multiple accounts at once raises red flags. Networks detect patterns
            like same browser fingerprint, same proxy IP range, or simultaneous activity.
          </p>
          <ul className="text-sm text-text-muted space-y-1 list-disc list-inside">
            <li>Creates unique identities per account</li>
            <li>Avoids IP range clustering</li>
            <li>Simulates natural account growth</li>
            <li>Reduces cross-account detection risk</li>
          </ul>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Network</label>
            <select
              className="select"
              value={network}
              onChange={(e) => setNetwork(e.target.value as Network)}
            >
              {NETWORKS.map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">How many accounts?</label>
            <select
              className="select"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
            >
              <option value="3">3 accounts</option>
              <option value="5">5 accounts</option>
              <option value="10">10 accounts</option>
              <option value="15">15 accounts</option>
              <option value="20">20 accounts</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Creation Schedule</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setSchedule('immediate')}
                className={`btn ${schedule === 'immediate' ? 'btn-primary' : 'btn-secondary'}`}
              >
                All Now
              </button>
              <button
                onClick={() => setSchedule('daily')}
                className={`btn ${schedule === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
              >
                1/Day
              </button>
              <button
                onClick={() => setSchedule('weekly')}
                className={`btn ${schedule === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
              >
                1/Week
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating}
          className="btn btn-primary w-full mb-6"
        >
          {generating ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Generating...
            </>
          ) : (
            'Generate Account Queue'
          )}
        </button>

        {created.length > 0 && (
          <div>
            <h3 className="font-semibold mb-4">Account Queue</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {created.map((account, i) => (
                <div key={i} className="card p-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium">{account.name}</span>
                    <span className="text-sm text-text-muted ml-2">
                      {schedule === 'daily' ? `Day ${i + 1}` :
                       schedule === 'weekly' ? `Week ${Math.floor(i / 7) + 1}` : 'Ready now'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge badge-neutral">{account.scheduledFor}</span>
                    <span className="badge badge-warning">Pending</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-text-muted mt-4">
              Each account will be created with unique identity, VCC, and proxy.
              Use the main wizard when each account is ready to launch.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
