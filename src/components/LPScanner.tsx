'use client';

import { useState } from 'react';
import { NETWORKS } from '@/lib/types';

interface LPScannerProps {
  onClose: () => void;
}

export default function LPScanner({ onClose }: LPScannerProps) {
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<{
    url: string;
    checks: Array<{ name: string; status: 'pass' | 'warn' | 'fail'; message: string }>;
    riskScore: number;
  } | null>(null);

  const runScan = () => {
    setScanning(true);
    setResults(null);

    // Simulated scan - in production would use AI to analyze
    setTimeout(() => {
      const checks = [
        {
          name: 'SSL Certificate',
          status: 'pass' as const,
          message: 'Valid HTTPS certificate',
        },
        {
          name: 'Redirect Detection',
          status: 'warn' as const,
          message: 'Potential JS redirects detected',
        },
        {
          name: 'Content Policy',
          status: 'pass' as const,
          message: 'No obvious policy violations',
        },
        {
          name: 'Mobile Friendly',
          status: 'pass' as const,
          message: 'Responsive design detected',
        },
        {
          name: 'Cloaking Signs',
          status: 'warn' as const,
          message: 'Some cloaking patterns found',
        },
        {
          name: 'Pop-up Overlays',
          status: 'fail' as const,
          message: 'Exit-intent popups detected - high ban risk',
        },
      ];

      const riskScore = checks.filter(c => c.status === 'fail').length * 30 +
        checks.filter(c => c.status === 'warn').length * 15;

      setResults({ url, checks, riskScore });
      setScanning(false);
    }, 2000);
  };

  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-success';
    if (score < 60) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">LP Risk Scanner</h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <p className="text-text-muted mb-4">
          Scan landing pages before submission to avoid campaign rejections
        </p>

        <div className="flex gap-2 mb-6">
          <input
            type="url"
            className="input flex-1"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/landing"
          />
          <button
            onClick={runScan}
            disabled={!url || scanning}
            className="btn btn-primary"
          >
            {scanning ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Scanning...
              </>
            ) : (
              'Scan'
            )}
          </button>
        </div>

        {results && (
          <div className="space-y-4">
            <div className="card p-4 text-center">
              <div className={`text-4xl font-bold ${getRiskColor(results.riskScore)}`}>
                {results.riskScore}
              </div>
              <div className="text-sm text-text-muted">Risk Score</div>
              {results.riskScore >= 60 && (
                <div className="mt-2 p-2 bg-danger/10 rounded text-danger text-sm">
                  High risk - Fix issues before submission
                </div>
              )}
              {results.riskScore < 60 && results.riskScore >= 30 && (
                <div className="mt-2 p-2 bg-warning/10 rounded text-warning text-sm">
                  Medium risk - Review warnings
                </div>
              )}
              {results.riskScore < 30 && (
                <div className="mt-2 p-2 bg-success/10 rounded text-success text-sm">
                  Low risk - Ready for submission
                </div>
              )}
            </div>

            <div className="space-y-2">
              {results.checks.map((check, i) => (
                <div key={i} className={`card p-3 flex items-center gap-3 ${
                  check.status === 'fail' ? 'border-danger' :
                  check.status === 'warn' ? 'border-warning' : 'border-success'
                }`}>
                  <span className={`text-xl ${
                    check.status === 'fail' ? 'text-danger' :
                    check.status === 'warn' ? 'text-warning' : 'text-success'
                  }`}>
                    {check.status === 'fail' ? '✗' : check.status === 'warn' ? '⚠' : '✓'}
                  </span>
                  <div className="flex-1">
                    <div className="font-medium">{check.name}</div>
                    <div className="text-sm text-text-muted">{check.message}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
