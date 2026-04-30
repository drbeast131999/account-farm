'use client';

import { useState } from 'react';
import { VCC, Proxy, BrowserProfile } from '@/lib/types';
import { useStore } from '@/lib/hooks';

interface IdentityVaultProps {
  onClose: () => void;
}

export default function IdentityVault({ onClose }: IdentityVaultProps) {
  const { vccs, proxies, browserProfiles, addVCC, updateVCC, addProxy, updateProxy, addBrowserProfile, updateBrowserProfile, accounts } = useStore();
  const [activeTab, setActiveTab] = useState<'vcc' | 'proxy' | 'browser'>('vcc');

  // VCC state
  const [showVCCModal, setShowVCCModal] = useState(false);
  const [editingVCC, setEditingVCC] = useState<VCC | null>(null);
  const [vccForm, setVccForm] = useState({ name: '', balance: '', expiry: '', issuer: '' });

  // Proxy state
  const [showProxyModal, setShowProxyModal] = useState(false);
  const [editingProxy, setEditingProxy] = useState<Proxy | null>(null);
  const [proxyForm, setProxyForm] = useState<{ name: string; ip: string; port: string; country: string; type: 'residential' | 'mobile' }>({ name: '', ip: '', port: '', country: 'US', type: 'residential' });

  // Browser state
  const [showBrowserModal, setShowBrowserModal] = useState(false);
  const [editingBrowser, setEditingBrowser] = useState<BrowserProfile | null>(null);
  const [browserForm, setBrowserForm] = useState({ name: '', browser: '' });

  const getLinkedAccounts = (id: string) => {
    return accounts.filter(a => a.vccId === id || a.proxyId === id || a.browserProfileId === id);
  };

  const handleSaveVCC = () => {
    if (editingVCC) {
      updateVCC(editingVCC.id, {
        name: vccForm.name,
        balance: parseFloat(vccForm.balance) || 0,
        expiry: vccForm.expiry,
        issuer: vccForm.issuer,
      });
    } else {
      const newVCC: VCC = {
        id: crypto.randomUUID(),
        name: vccForm.name,
        balance: parseFloat(vccForm.balance) || 0,
        expiry: vccForm.expiry,
        issuer: vccForm.issuer,
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addVCC(newVCC);
    }
    setShowVCCModal(false);
    setEditingVCC(null);
    setVccForm({ name: '', balance: '', expiry: '', issuer: '' });
  };

  const handleSaveProxy = () => {
    if (editingProxy) {
      updateProxy(editingProxy.id, {
        name: proxyForm.name,
        ip: proxyForm.ip,
        port: parseInt(proxyForm.port) || 80,
        country: proxyForm.country,
        type: proxyForm.type,
      });
    } else {
      const newProxy: Proxy = {
        id: crypto.randomUUID(),
        name: proxyForm.name,
        ip: proxyForm.ip,
        port: parseInt(proxyForm.port) || 80,
        country: proxyForm.country,
        type: proxyForm.type,
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addProxy(newProxy);
    }
    setShowProxyModal(false);
    setEditingProxy(null);
    setProxyForm({ name: '', ip: '', port: '', country: 'US', type: 'residential' });
  };

  const handleSaveBrowser = () => {
    if (editingBrowser) {
      updateBrowserProfile(editingBrowser.id, {
        name: browserForm.name,
        browser: browserForm.browser,
      });
    } else {
      const newBrowser: BrowserProfile = {
        id: crypto.randomUUID(),
        name: browserForm.name,
        browser: browserForm.browser,
        fingerprint: { timezone: '', resolution: '', userAgent: '', language: '' },
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addBrowserProfile(newBrowser);
    }
    setShowBrowserModal(false);
    setEditingBrowser(null);
    setBrowserForm({ name: '', browser: '' });
  };

  const openVCCModal = (vcc?: VCC) => {
    if (vcc) {
      setEditingVCC(vcc);
      setVccForm({ name: vcc.name, balance: String(vcc.balance), expiry: vcc.expiry, issuer: vcc.issuer });
    } else {
      setEditingVCC(null);
      setVccForm({ name: '', balance: '', expiry: '', issuer: '' });
    }
    setShowVCCModal(true);
  };

  const openProxyModal = (proxy?: Proxy) => {
    if (proxy) {
      setEditingProxy(proxy);
      setProxyForm({ name: proxy.name, ip: proxy.ip, port: String(proxy.port), country: proxy.country, type: proxy.type });
    } else {
      setEditingProxy(null);
      setProxyForm({ name: '', ip: '', port: '', country: 'US', type: 'residential' });
    }
    setShowProxyModal(true);
  };

  const openBrowserModal = (browser?: BrowserProfile) => {
    if (browser) {
      setEditingBrowser(browser);
      setBrowserForm({ name: browser.name, browser: browser.browser });
    } else {
      setEditingBrowser(null);
      setBrowserForm({ name: '', browser: '' });
    }
    setShowBrowserModal(true);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-4xl w-full max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Identity Vault</h2>
          <button onClick={onClose} className="text-text-muted hover:text-foreground">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('vcc')}
            className={`btn ${activeTab === 'vcc' ? 'btn-primary' : 'btn-secondary'}`}
          >
            VCCs ({vccs.length})
          </button>
          <button
            onClick={() => setActiveTab('proxy')}
            className={`btn ${activeTab === 'proxy' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Proxies ({proxies.length})
          </button>
          <button
            onClick={() => setActiveTab('browser')}
            className={`btn ${activeTab === 'browser' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Browser Profiles ({browserProfiles.length})
          </button>
        </div>

        {/* VCC Tab */}
        {activeTab === 'vcc' && (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => openVCCModal()} className="btn btn-primary btn-sm">
                Add VCC
              </button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {vccs.length === 0 ? (
                <div className="card p-8 text-center text-text-muted">
                  No VCCs added yet
                </div>
              ) : (
                vccs.map((vcc) => (
                  <div key={vcc.id} className="card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold">{vcc.name}</div>
                        <div className="text-sm text-text-muted">{vcc.issuer}</div>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span>Balance: ${vcc.balance}</span>
                          <span>Expiry: {vcc.expiry}</span>
                        </div>
                        {getLinkedAccounts(vcc.id).length > 0 && (
                          <div className="mt-2">
                            <span className="text-xs text-text-muted">
                              Linked to: {getLinkedAccounts(vcc.id).map(a => a.name).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${vcc.status === 'active' ? 'badge-success' : vcc.status === 'depleted' ? 'badge-warning' : 'badge-danger'}`}>
                          {vcc.status}
                        </span>
                        <button onClick={() => openVCCModal(vcc)} className="btn btn-sm btn-secondary">
                          Edit
                        </button>
                        <button
                          onClick={() => updateVCC(vcc.id, { status: vcc.status === 'active' ? 'depleted' : 'active' })}
                          className="btn btn-sm btn-secondary"
                        >
                          {vcc.status === 'active' ? 'Mark Depleted' : 'Mark Active'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Proxy Tab */}
        {activeTab === 'proxy' && (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => openProxyModal()} className="btn btn-primary btn-sm">
                Add Proxy
              </button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {proxies.length === 0 ? (
                <div className="card p-8 text-center text-text-muted">
                  No proxies added yet
                </div>
              ) : (
                proxies.map((proxy) => (
                  <div key={proxy.id} className="card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold">{proxy.name}</div>
                        <div className="text-sm text-text-muted">{proxy.ip}:{proxy.port}</div>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span>{proxy.country}</span>
                          <span className="capitalize">{proxy.type}</span>
                        </div>
                        {getLinkedAccounts(proxy.id).length > 0 && (
                          <div className="mt-2">
                            <span className="text-xs text-text-muted">
                              Linked to: {getLinkedAccounts(proxy.id).map(a => a.name).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${proxy.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {proxy.status}
                        </span>
                        <button onClick={() => openProxyModal(proxy)} className="btn btn-sm btn-secondary">
                          Edit
                        </button>
                        <button
                          onClick={() => updateProxy(proxy.id, { status: proxy.status === 'active' ? 'burned' : 'active' })}
                          className="btn btn-sm btn-secondary"
                        >
                          {proxy.status === 'active' ? 'Mark Burned' : 'Mark Active'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Browser Tab */}
        {activeTab === 'browser' && (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => openBrowserModal()} className="btn btn-primary btn-sm">
                Add Profile
              </button>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {browserProfiles.length === 0 ? (
                <div className="card p-8 text-center text-text-muted">
                  No browser profiles added yet
                </div>
              ) : (
                browserProfiles.map((profile) => (
                  <div key={profile.id} className="card p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-semibold">{profile.name}</div>
                        <div className="text-sm text-text-muted">{profile.browser}</div>
                        <div className="text-xs text-text-muted mt-1">
                          {profile.fingerprint.timezone && `${profile.fingerprint.timezone} | `}
                          {profile.fingerprint.resolution && `${profile.fingerprint.resolution} | `}
                          {profile.fingerprint.language}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`badge ${profile.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {profile.status}
                        </span>
                        <button onClick={() => openBrowserModal(profile)} className="btn btn-sm btn-secondary">
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* VCC Modal */}
        {showVCCModal && (
          <div className="modal-overlay" onClick={() => setShowVCCModal(false)}>
            <div className="modal-content p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4">{editingVCC ? 'Edit VCC' : 'Add VCC'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input className="input" value={vccForm.name} onChange={(e) => setVccForm({ ...vccForm, name: e.target.value })} placeholder="Privacy.com - main" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Balance</label>
                  <input className="input" type="number" value={vccForm.balance} onChange={(e) => setVccForm({ ...vccForm, balance: e.target.value })} placeholder="500" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Expiry (MM/YY)</label>
                  <input className="input" value={vccForm.expiry} onChange={(e) => setVccForm({ ...vccForm, expiry: e.target.value })} placeholder="12/26" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Issuer</label>
                  <input className="input" value={vccForm.issuer} onChange={(e) => setVccForm({ ...vccForm, issuer: e.target.value })} placeholder="Privacy.com" />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveVCC} className="btn btn-primary flex-1">{editingVCC ? 'Save' : 'Add'}</button>
                <button onClick={() => setShowVCCModal(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Proxy Modal */}
        {showProxyModal && (
          <div className="modal-overlay" onClick={() => setShowProxyModal(false)}>
            <div className="modal-content p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4">{editingProxy ? 'Edit Proxy' : 'Add Proxy'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input className="input" value={proxyForm.name} onChange={(e) => setProxyForm({ ...proxyForm, name: e.target.value })} placeholder="US Residential 1" />
                </div>
                <div>
                  <label className="block text-sm mb-1">IP</label>
                  <input className="input" value={proxyForm.ip} onChange={(e) => setProxyForm({ ...proxyForm, ip: e.target.value })} placeholder="192.168.1.1" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Port</label>
                  <input className="input" value={proxyForm.port} onChange={(e) => setProxyForm({ ...proxyForm, port: e.target.value })} placeholder="8080" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-1">Country</label>
                    <select className="select" value={proxyForm.country} onChange={(e) => setProxyForm({ ...proxyForm, country: e.target.value })}>
                      <option value="US">US</option>
                      <option value="UK">UK</option>
                      <option value="DE">DE</option>
                      <option value="FR">FR</option>
                      <option value="NL">NL</option>
                      <option value="BR">BR</option>
                      <option value="JP">JP</option>
                      <option value="KR">KR</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm mb-1">Type</label>
                    <select className="select" value={proxyForm.type} onChange={(e) => setProxyForm({ ...proxyForm, type: e.target.value as 'residential' | 'mobile' })}>
                      <option value="residential">Residential</option>
                      <option value="mobile">Mobile</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveProxy} className="btn btn-primary flex-1">{editingProxy ? 'Save' : 'Add'}</button>
                <button onClick={() => setShowProxyModal(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Browser Modal */}
        {showBrowserModal && (
          <div className="modal-overlay" onClick={() => setShowBrowserModal(false)}>
            <div className="modal-content p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4">{editingBrowser ? 'Edit Profile' : 'Add Browser Profile'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-1">Name</label>
                  <input className="input" value={browserForm.name} onChange={(e) => setBrowserForm({ ...browserForm, name: e.target.value })} placeholder="Profile - PropAds #1" />
                </div>
                <div>
                  <label className="block text-sm mb-1">Browser</label>
                  <select className="select" value={browserForm.browser} onChange={(e) => setBrowserForm({ ...browserForm, browser: e.target.value })}>
                    <option value="">Select...</option>
                    <option value="Multilogin">Multilogin</option>
                    <option value="Incogniton">Incogniton</option>
                    <option value="Dolphin{anty}">Dolphin&#123;anty&#125;</option>
                    <option value="GoLogin">GoLogin</option>
                    <option value="AdsPower">AdsPower</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveBrowser} className="btn btn-primary flex-1">{editingBrowser ? 'Save' : 'Add'}</button>
                <button onClick={() => setShowBrowserModal(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
