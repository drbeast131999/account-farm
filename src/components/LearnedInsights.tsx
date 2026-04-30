'use client';

import { useStore } from '@/lib/hooks';

export default function LearnedInsights() {
  const { knowledge, accounts } = useStore();

  if (!knowledge) return null;

  const totalBans = knowledge.banPatterns.reduce((sum, p) => sum + p.occurrences, 0);
  const totalSuccesses = knowledge.successPatterns.reduce((sum, p) => sum + p.occurrences, 0);
  const highConfidenceBans = knowledge.banPatterns.filter(p => p.confidence >= 70).length;

  return (
    <div className="card p-4">
      <h3 className="font-semibold mb-4 flex items-center gap-2">
        <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        System Insights
      </h3>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold">{totalBans}</div>
          <div className="text-xs text-text-muted">Ban Events</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{totalSuccesses}</div>
          <div className="text-xs text-text-muted">Success Events</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{highConfidenceBans}</div>
          <div className="text-xs text-text-muted">Known Risks</div>
        </div>
      </div>

      {knowledge.banPatterns.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2 text-danger">High Risk Patterns</h4>
          <div className="space-y-2">
            {knowledge.banPatterns
              .filter(p => p.confidence >= 50)
              .sort((a, b) => b.confidence - a.confidence)
              .slice(0, 3)
              .map((pattern) => (
                <div key={pattern.id} className="text-sm p-2 bg-card rounded flex justify-between items-center">
                  <span>{pattern.pattern}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">{pattern.occurrences}x</span>
                    <span className={`badge ${pattern.confidence >= 80 ? 'badge-danger' : 'badge-warning'}`}>
                      {pattern.confidence}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {knowledge.successPatterns.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-2 text-success">Success Patterns</h4>
          <div className="space-y-2">
            {knowledge.successPatterns
              .sort((a, b) => b.successRate - a.successRate)
              .slice(0, 3)
              .map((pattern) => (
                <div key={pattern.id} className="text-sm p-2 bg-card rounded flex justify-between items-center">
                  <span>{pattern.pattern}</span>
                  <span className="badge badge-success">
                    {pattern.successRate}%
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {knowledge.banPatterns.length === 0 && knowledge.successPatterns.length === 0 && (
        <p className="text-sm text-text-muted text-center py-4">
          System is learning. Feedback from flagging/success will appear here.
        </p>
      )}
    </div>
  );
}
