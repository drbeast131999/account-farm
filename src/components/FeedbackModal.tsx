'use client';

import { useState } from 'react';
import { useStore } from '@/lib/hooks';
import { addBanPattern, addSuccessPattern } from '@/lib/storage';

interface FeedbackModalProps {
  accountId: string;
  accountName: string;
  type: 'flag' | 'success';
  onClose: () => void;
  onSubmit: (feedback: { reason: string; note: string }) => void;
}

export default function FeedbackModal({ accountId, accountName, type, onClose, onSubmit }: FeedbackModalProps) {
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const { knowledge } = useStore();

  const flagReasons = [
    { value: 'lp_spammed', label: 'Landing page spammed' },
    { value: 'lp_banned', label: 'Landing page banned' },
    { value: 'payment_declined', label: 'Payment declined' },
    { value: 'payment_flagged', label: 'Payment method flagged' },
    { value: 'policy_violation', label: 'Policy violation' },
    { value: 'suspicious_activity', label: 'Suspicious activity' },
    { value: 'account_restricted', label: 'Account restricted' },
    { value: 'campaign_rejected', label: 'Campaign rejected' },
    { value: 'other', label: 'Other' },
  ];

  const successReasons = [
    { value: 'campaign_approved_fast', label: 'Campaign approved quickly' },
    { value: 'smooth_setup', label: 'Smooth account setup' },
    { value: 'good_retention', label: 'Good account retention' },
    { value: 'no_issues', label: 'No issues so far' },
  ];

  const reasons = type === 'flag' ? flagReasons : successReasons;

  // Get matching patterns from learned knowledge
  const matchingPatterns = knowledge?.banPatterns.filter(p =>
    p.occurrences >= 3
  ).slice(0, 5) || [];

  const handleSubmit = () => {
    if (reason) {
      // Learn from this feedback
      if (type === 'flag') {
        addBanPattern({
          pattern: reason,
          category: 'other',
          severity: 50,
          fixes: note ? [note] : [],
          network: undefined,
        });
      } else {
        addSuccessPattern({
          pattern: reason,
          category: 'account_setup',
          notes: note,
        });
      }

      onSubmit({ reason, note });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">
            {type === 'flag' ? 'Feedback: Account Flagged' : 'Feedback: Account Success'}
          </h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-text-muted mb-4">
          Help improve recommendations by sharing what happened with &quot;{accountName}&quot;
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              What happened? (Select all that apply)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {reasons.map((r) => (
                <label key={r.value} className="flex items-center gap-2 p-2 card cursor-pointer hover:border-accent">
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={(e) => setReason(e.target.value)}
                    className="accent-accent"
                  />
                  <span className="text-sm">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Additional notes (optional)
            </label>
            <textarea
              className="input min-h-[80px]"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any details that might help prevent this in the future..."
            />
          </div>

          {matchingPatterns.length > 0 && type === 'flag' && (
            <div className="card p-4 bg-card">
              <h3 className="font-semibold mb-2 text-sm">Known Patterns</h3>
              <p className="text-xs text-text-muted mb-2">
                This issue matches {matchingPatterns.length} known pattern(s) in your history:
              </p>
              <div className="space-y-1">
                {matchingPatterns.map((p) => (
                  <div key={p.id} className="text-sm flex justify-between items-center">
                    <span>{p.pattern}</span>
                    <span className="text-xs text-text-muted">
                      {p.occurrences}x
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={handleSubmit} className="btn btn-primary flex-1" disabled={!reason}>
            Submit Feedback
          </button>
          <button onClick={onClose} className="btn btn-secondary">
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
