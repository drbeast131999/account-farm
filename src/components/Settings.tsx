'use client';

import { useState } from 'react';
import { getAIConfig, setAIConfig, AIConfig } from '@/lib/storage';

interface SettingsProps {
  onClose: () => void;
}

export default function Settings({ onClose }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<'multilogin' | 'ai' | 'data'>('multilogin');
  const [mlApiKey, setMlApiKey] = useState('');
  const [aiConfig, setAiConfig] = useState<AIConfig | null>(getAIConfig());
  const [saved, setSaved] = useState(false);

  const handleSaveML = () => {
    localStorage.setItem('multilogin-api-key', mlApiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveAI = () => {
    if (aiConfig) {
      setAIConfig(aiConfig);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleExport = () => {
    const data = localStorage.getItem('account-farm-data') || '{}';
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `account-farm-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          // Import logic would go here
          alert('Import functionality would restore data here');
        } catch {
          alert('Invalid file format');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Settings</h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('multilogin')}
            className={`btn ${activeTab === 'multilogin' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Multilogin API
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`btn ${activeTab === 'ai' ? 'btn-primary' : 'btn-secondary'}`}
          >
            AI Config
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`btn ${activeTab === 'data' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Data
          </button>
        </div>

        {/* Multilogin Tab */}
        {activeTab === 'multilogin' && (
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="font-semibold mb-4">Multilogin API Key</h3>
              <p className="text-sm text-text-muted mb-4">
                Get your API key from{' '}
                <a href="https://app.multilogin.com" target="_blank" rel="noopener noreferrer" className="text-accent">
                  multilogin.com
                </a>
              </p>
              <input
                type="password"
                className="input mb-4"
                value={mlApiKey}
                onChange={(e) => setMlApiKey(e.target.value)}
                placeholder="Enter your Multilogin API key"
              />
              <div className="flex gap-3">
                <button onClick={handleSaveML} className="btn btn-primary">
                  Save API Key
                </button>
                {saved && <span className="text-success self-center">Saved!</span>}
              </div>
            </div>

            <div className="card p-4">
              <h3 className="font-semibold mb-2">How it works</h3>
              <ol className="text-sm text-text-muted space-y-2 list-decimal list-inside">
                <li>Create account in wizard</li>
                <li>System creates browser profile in Multilogin with unique fingerprint</li>
                <li>Browser opens automatically with network signup page</li>
                <li>You fill forms manually (safer for captchas, verifications)</li>
                <li>Profile saved for future use</li>
              </ol>
            </div>
          </div>
        )}

        {/* AI Tab */}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="font-semibold mb-4">AI Features (BYOK)</h3>
              <p className="text-sm text-text-muted mb-4">
                Bring your own API key for AI-powered features
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Provider</label>
                  <select
                    className="select"
                    value={aiConfig?.provider || 'anthropic'}
                    onChange={(e) => setAiConfig({ ...aiConfig!, provider: e.target.value as 'anthropic' | 'openai' })}
                  >
                    <option value="anthropic">Anthropic (Claude)</option>
                    <option value="openai">OpenAI (GPT-4)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm mb-1">API Key</label>
                  <input
                    type="password"
                    className="input"
                    value={aiConfig?.apiKey || ''}
                    onChange={(e) => setAiConfig({ ...aiConfig!, apiKey: e.target.value, provider: aiConfig?.provider || 'anthropic', model: aiConfig?.model || 'claude-3-5-sonnet', features: aiConfig?.features || { banAnalysis: true, sourceRecommendations: true, lpRiskScanning: true, identityGeneration: true, healthPredictions: true } })}
                    placeholder="sk-ant-..."
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">Features to Enable</label>
                  <div className="space-y-2">
                    {[
                      { key: 'banAnalysis', label: 'Ban Pattern Analysis' },
                      { key: 'sourceRecommendations', label: 'Source Recommendations' },
                      { key: 'lpRiskScanning', label: 'LP Risk Scanning' },
                      { key: 'identityGeneration', label: 'Enhanced Identity Generation' },
                      { key: 'healthPredictions', label: 'Account Health Predictions' },
                    ].map((feature) => (
                      <label key={feature.key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={aiConfig?.features?.[feature.key as keyof typeof aiConfig.features] ?? true}
                          onChange={(e) => setAiConfig({ ...aiConfig!, features: { ...aiConfig!.features, [feature.key]: e.target.checked } })}
                          className="accent-accent"
                        />
                        <span className="text-sm">{feature.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button onClick={handleSaveAI} className="btn btn-primary">
                  Save AI Config
                </button>
                {saved && <span className="text-success self-center">Saved!</span>}
              </div>
            </div>
          </div>
        )}

        {/* Data Tab */}
        {activeTab === 'data' && (
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="font-semibold mb-4">Backup & Restore</h3>
              <p className="text-sm text-text-muted mb-4">
                Export your data for safekeeping or transfer to another device
              </p>
              <div className="flex gap-3">
                <button onClick={handleExport} className="btn btn-primary">
                  Export Data
                </button>
                <label className="btn btn-secondary cursor-pointer">
                  Import Data
                  <input type="file" accept=".json" className="hidden" onChange={handleImport} />
                </label>
              </div>
            </div>

            <div className="card p-4 border-danger">
              <h3 className="font-semibold mb-2 text-danger">Danger Zone</h3>
              <p className="text-sm text-text-muted mb-4">
                This will permanently delete all your data
              </p>
              <button
                onClick={() => {
                  if (confirm('Are you sure? This cannot be undone.')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="btn btn-danger"
              >
                Clear All Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
