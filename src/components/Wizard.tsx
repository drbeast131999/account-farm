'use client';

import { useState } from 'react';
import { Network, NETWORKS, Account, BrowserProfile, VCC, Proxy } from '@/lib/types';
import { useStore, useWizard } from '@/lib/hooks';
import { generateName, generateEmail, generatePassword, generateCompany, generateFingerprint } from '@/lib/generator';
import { generateId } from '@/lib/storage';
import { MultiloginAPI, generateOptimalFingerprint, NETWORK_URLS } from '@/lib/multilogin';

interface WizardProps {
  onClose: () => void;
  onComplete: () => void;
}

export default function Wizard({ onClose, onComplete }: WizardProps) {
  const { addAccount, addBrowserProfile, addVCC, addProxy, vccs, proxies, browserProfiles } = useStore();
  const { state, updateWizard, nextStep, prevStep, resetWizard } = useWizard();

  // Step 2 state
  const [generatedName, setGeneratedName] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');

  // Step 3 state
  const [selectedVCCId, setSelectedVCCId] = useState<string>('');
  const [newVCC, setNewVCC] = useState({ name: '', balance: '', expiry: '', issuer: '' });
  const [selectedProxyId, setSelectedProxyId] = useState<string>('');
  const [newProxy, setNewProxy] = useState<{ name: string; ip: string; port: string; country: string; type: 'residential' | 'mobile' }>({ name: '', ip: '', port: '', country: 'US', type: 'residential' });
  const [fingerprint, setFingerprint] = useState<{ timezone: string; resolution: string; userAgent: string; language: string; canvas: { mode: 'real' | 'noise' }; webgl: { mode: 'real' | 'noise' } }>({ timezone: 'America/New_York', resolution: '1920x1080', userAgent: '', language: 'en-US', canvas: { mode: 'real' }, webgl: { mode: 'real' } });

  // Step 4 state
  const [accountName, setAccountName] = useState('');
  const [landingPageInput, setLandingPageInput] = useState('');
  const [landingPages, setLandingPages] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // Browser creation state
  const [isCreatingBrowser, setIsCreatingBrowser] = useState(false);
  const [browserCreated, setBrowserCreated] = useState(false);
  const [browserUrl, setBrowserUrl] = useState('');

  const selectedNetwork = state.network ? NETWORKS.find(n => n.id === state.network) : null;

  const handleNetworkSelect = (network: Network) => {
    updateWizard({ network });
    // Generate default account name
    const count = 1; // TODO: count existing accounts for this network
    setAccountName(`${NETWORKS.find(n => n.id === network)?.name} #${count + 1}`);
    nextStep();
  };

  const handleAutoGenerate = () => {
    const name = generateName();
    setGeneratedName(name);
    setGeneratedEmail(generateEmail(state.network || 'propellerads', name));
    setGeneratedPassword(generatePassword());
    setCompany(generateCompany());
    updateWizard({ generatedName: name, generatedEmail: generateEmail(state.network || 'propellerads', name) });
  };

  const handleAutoRandomizeFingerprint = () => {
    const fp = generateFingerprint(newProxy.country);
    setFingerprint(fp);
  };

  const handleAddLandingPage = () => {
    if (landingPageInput && !landingPages.includes(landingPageInput)) {
      setLandingPages([...landingPages, landingPageInput]);
      setLandingPageInput('');
    }
  };

  const handleRemoveLandingPage = (url: string) => {
    setLandingPages(landingPages.filter(lp => lp !== url));
  };

  const handleComplete = () => {
    // Create identities first
    let browserProfileId = state.browserProfileId;
    let vccId = state.vccId;
    let proxyId = state.proxyId;

    // Create browser profile
    if (fingerprint.userAgent) {
      const bp: BrowserProfile = {
        id: generateId(),
        name: `Profile - ${accountName}`,
        browser: 'Unknown',
        fingerprint,
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addBrowserProfile(bp);
      browserProfileId = bp.id;
    }

    // Create VCC if new one added
    if (newVCC.name && newVCC.balance) {
      const vcc: VCC = {
        id: generateId(),
        name: newVCC.name,
        balance: parseFloat(newVCC.balance),
        expiry: newVCC.expiry,
        issuer: newVCC.issuer,
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addVCC(vcc);
      vccId = vcc.id;
    }

    // Create proxy if new one added
    if (newProxy.name && newProxy.ip) {
      const proxy: Proxy = {
        id: generateId(),
        name: newProxy.name,
        ip: newProxy.ip,
        port: parseInt(newProxy.port) || 80,
        country: newProxy.country,
        type: newProxy.type,
        linkedAccounts: [],
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      addProxy(proxy);
      proxyId = proxy.id;
    }

    // Create account
    const account: Account = {
      id: generateId(),
      network: state.network!,
      name: accountName,
      status: 'warmup',
      browserProfileId,
      vccId: selectedVCCId || vccId,
      proxyId: selectedProxyId || proxyId,
      email: generatedEmail,
      generatedName,
      company,
      landingPages,
      offers: [],
      createdAt: new Date().toISOString(),
      notes,
    };

    addAccount(account);
    resetWizard();
    onComplete();
  };

  // Create browser profile in Multilogin and open it
  const handleCreateBrowserAndOpen = async () => {
    const apiKey = localStorage.getItem('multilogin-api-key');
    if (!apiKey) {
      alert('Please set your Multilogin API key in Settings first');
      return;
    }

    setIsCreatingBrowser(true);

    try {
      const ml = new MultiloginAPI(apiKey);
      const fingerprint = generateOptimalFingerprint(newProxy.country);

      // Create browser profile
      const { profileId } = await ml.createProfile({
        name: `${accountName} - ${selectedNetwork?.name}`,
        timezone: fingerprint.timezone,
        timezoneOffset: fingerprint.timezoneOffset,
        locale: fingerprint.locale,
        canvasMode: fingerprint.canvas.mode,
        webglMode: fingerprint.webgl.mode,
        webglVendor: fingerprint.webglVendor,
        audioMode: fingerprint.audio.mode,
        fonts: fingerprint.fonts,
        platform: 'windows',
      });

      // Start browser
      const { data } = await ml.startBrowser(profileId);

      // Create account in system
      await handleComplete();

      // Store browser info for reference
      localStorage.setItem(`browser-${profileId}`, JSON.stringify({
        accountName,
        network: state.network,
        createdAt: new Date().toISOString(),
      }));

      // Open the browser URL (Multilogin opens browser automatically)
      // User will see a notification to launch the browser
      setBrowserUrl(NETWORK_URLS[state.network!]);
      setBrowserCreated(true);

    } catch (error) {
      console.error('Browser creation failed:', error);
      alert('Failed to create browser profile. Check your Multilogin API key and try again.');
    } finally {
      setIsCreatingBrowser(false);
    }
  };

  const handleCopyCredentials = () => {
    const credentials = `
Account: ${accountName}
Network: ${selectedNetwork?.name}
Name: ${generatedName}
Email: ${generatedEmail}
Password: ${generatedPassword}
Company: ${company}
Browser: Open via Multilogin
Proxy: ${newProxy.ip}:${newProxy.port}
    `.trim();
    navigator.clipboard.writeText(credentials);
    alert('Credentials copied to clipboard!');
  };

  const renderStep = () => {
    switch (state.step) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Select Network</h2>
            <p className="text-text-muted">Choose which ad network to create an account for</p>
            <div className="grid grid-cols-1 gap-3 mt-6">
              {NETWORKS.map((network) => (
                <button
                  key={network.id}
                  onClick={() => handleNetworkSelect(network.id)}
                  className="card p-4 text-left hover:border-accent"
                >
                  <div className="font-semibold">{network.name}</div>
                  <div className="text-sm text-text-muted">{network.notes}</div>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span className="text-text-muted">Min: ${network.minBudget}</span>
                    <span className="text-text-muted">Warmup: {network.warmupHours}h</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Generate Identity</h2>
            <p className="text-text-muted">Create unique identity for this account</p>

            <button onClick={handleAutoGenerate} className="btn btn-secondary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Auto-Generate All
            </button>

            <div>
              <label className="block text-sm font-medium mb-2">Full Name</label>
              <input
                type="text"
                className="input"
                value={generatedName}
                onChange={(e) => setGeneratedName(e.target.value)}
                placeholder="John Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                className="input"
                value={generatedEmail}
                onChange={(e) => setGeneratedEmail(e.target.value)}
                placeholder="john.smith@gmail.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="text"
                className="input"
                value={generatedPassword}
                onChange={(e) => setGeneratedPassword(e.target.value)}
                placeholder="Generated password"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Company (Optional)</label>
              <input
                type="text"
                className="input"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Company LLC"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button onClick={prevStep} className="btn btn-secondary flex-1">Back</button>
              <button onClick={nextStep} className="btn btn-primary flex-1" disabled={!generatedName || !generatedEmail}>
                Next
              </button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">Assign Infrastructure</h2>
            <p className="text-text-muted">Link VCC, proxy, and browser profile</p>

            {/* VCC Section */}
            <div className="card p-4">
              <h3 className="font-semibold mb-3">Payment Method (VCC)</h3>
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setSelectedVCCId('new')}
                  className={`btn btn-sm ${!selectedVCCId || selectedVCCId === 'new' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Add New
                </button>
                {vccs.filter(v => v.status === 'active').map(vcc => (
                  <button
                    key={vcc.id}
                    onClick={() => setSelectedVCCId(vcc.id)}
                    className={`btn btn-sm ${selectedVCCId === vcc.id ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {vcc.name}
                  </button>
                ))}
              </div>
              {(!selectedVCCId || selectedVCCId === 'new') && (
                <div className="grid grid-cols-2 gap-3">
                  <input className="input" placeholder="Name" value={newVCC.name} onChange={e => setNewVCC({...newVCC, name: e.target.value})} />
                  <input className="input" placeholder="Balance" type="number" value={newVCC.balance} onChange={e => setNewVCC({...newVCC, balance: e.target.value})} />
                  <input className="input" placeholder="Expiry (MM/YY)" value={newVCC.expiry} onChange={e => setNewVCC({...newVCC, expiry: e.target.value})} />
                  <input className="input" placeholder="Issuer" value={newVCC.issuer} onChange={e => setNewVCC({...newVCC, issuer: e.target.value})} />
                </div>
              )}
            </div>

            {/* Proxy Section */}
            <div className="card p-4">
              <h3 className="font-semibold mb-3">Proxy</h3>
              <div className="flex gap-2 mb-4 flex-wrap">
                <button
                  onClick={() => setSelectedProxyId('new')}
                  className={`btn btn-sm ${!selectedProxyId || selectedProxyId === 'new' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Add New
                </button>
                {proxies.filter(p => p.status === 'active').map(proxy => (
                  <button
                    key={proxy.id}
                    onClick={() => setSelectedProxyId(proxy.id)}
                    className={`btn btn-sm ${selectedProxyId === proxy.id ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {proxy.name} ({proxy.country})
                  </button>
                ))}
              </div>
              {(!selectedProxyId || selectedProxyId === 'new') && (
                <div className="grid grid-cols-2 gap-3">
                  <input className="input" placeholder="Name" value={newProxy.name} onChange={e => setNewProxy({...newProxy, name: e.target.value})} />
                  <input className="input" placeholder="IP" value={newProxy.ip} onChange={e => setNewProxy({...newProxy, ip: e.target.value})} />
                  <input className="input" placeholder="Port" value={newProxy.port} onChange={e => setNewProxy({...newProxy, port: e.target.value})} />
                  <select className="select" value={newProxy.country} onChange={e => setNewProxy({...newProxy, country: e.target.value})}>
                    <option value="US">US</option>
                    <option value="UK">UK</option>
                    <option value="DE">DE</option>
                    <option value="FR">FR</option>
                    <option value="NL">NL</option>
                    <option value="PL">PL</option>
                    <option value="BR">BR</option>
                    <option value="JP">JP</option>
                    <option value="KR">KR</option>
                    <option value="AU">AU</option>
                  </select>
                  <select className="select" value={newProxy.type} onChange={e => setNewProxy({...newProxy, type: e.target.value as 'residential' | 'mobile'})}>
                    <option value="residential">Residential</option>
                    <option value="mobile">Mobile</option>
                  </select>
                </div>
              )}
            </div>

            {/* Fingerprint Section */}
            <div className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Browser Fingerprint</h3>
                <button onClick={handleAutoRandomizeFingerprint} className="btn btn-sm btn-secondary">
                  Auto-Randomize
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-text-muted mb-1">Timezone</label>
                  <input className="input" value={fingerprint.timezone} readOnly />
                </div>
                <div>
                  <label className="block text-sm text-text-muted mb-1">Language</label>
                  <input className="input" value={fingerprint.language} readOnly />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-text-muted mb-1">Resolution</label>
                  <input className="input" value={fingerprint.resolution} readOnly />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={prevStep} className="btn btn-secondary flex-1">Back</button>
              <button onClick={nextStep} className="btn btn-primary flex-1">Next</button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Account Details</h2>
            <p className="text-text-muted">Name your account and add landing pages</p>

            <div>
              <label className="block text-sm font-medium mb-2">Account Name</label>
              <input
                type="text"
                className="input"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="PropellerAds #1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Landing Pages</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="url"
                  className="input flex-1"
                  value={landingPageInput}
                  onChange={(e) => setLandingPageInput(e.target.value)}
                  placeholder="https://example.com/landing"
                />
                <button onClick={handleAddLandingPage} className="btn btn-secondary">
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {landingPages.map((lp, i) => (
                  <span key={i} className="badge badge-neutral flex items-center gap-1">
                    {lp}
                    <button onClick={() => handleRemoveLandingPage(lp)} className="hover:text-danger">×</button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Notes (Optional)</label>
              <textarea
                className="input min-h-[80px]"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes about this account..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button onClick={prevStep} className="btn btn-secondary flex-1">Back</button>
              <button onClick={nextStep} className="btn btn-primary flex-1" disabled={!accountName}>
                Review
              </button>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Review & Create</h2>
            <p className="text-text-muted">Confirm details and create account</p>

            <div className="card p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-text-muted">Network</span>
                <span>{selectedNetwork?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Name</span>
                <span>{generatedName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Email</span>
                <span className="text-sm">{generatedEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Account</span>
                <span>{accountName}</span>
              </div>
              {landingPages.length > 0 && (
                <div>
                  <span className="text-text-muted">Landing Pages</span>
                  <div className="mt-1 space-y-1">
                    {landingPages.map((lp, i) => (
                      <span key={i} className="badge badge-neutral block mr-2">{lp}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Browser Creation Option */}
            <div className="card p-4 border-accent">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                <h3 className="font-semibold">Open in Multilogin Browser</h3>
              </div>
              <p className="text-sm text-text-muted mb-4">
                Creates browser profile with unique fingerprint and opens {selectedNetwork?.name} signup page automatically
              </p>

              <div className="bg-card p-3 rounded-lg mb-4 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-text-muted">Fingerprint:</span>
                  <span>{newProxy.country} - {fingerprint.timezone}</span>
                  <span className="text-text-muted">Resolution:</span>
                  <span>{fingerprint.resolution}</span>
                  <span className="text-text-muted">Canvas:</span>
                  <span className="capitalize">{fingerprint.canvas.mode}</span>
                  <span className="text-text-muted">WebGL:</span>
                  <span className="capitalize">{fingerprint.webgl.mode}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCreateBrowserAndOpen}
                  className="btn btn-primary flex-1"
                  disabled={isCreatingBrowser}
                >
                  {isCreatingBrowser ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                      </svg>
                      Create & Launch Browser
                    </>
                  )}
                </button>
                <button onClick={handleCopyCredentials} className="btn btn-secondary">
                  Copy Credentials
                </button>
              </div>
            </div>

            {/* Manual Option */}
            <div className="text-center">
              <p className="text-sm text-text-muted mb-2">or continue manually</p>
              <button onClick={handleComplete} className="btn btn-secondary">
                Mark Account as Setup
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content p-6 max-w-xl w-full" onClick={(e) => e.stopPropagation()}>
        {/* Progress bar */}
        <div className="flex gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((step) => (
            <div
              key={step}
              className={`h-1 flex-1 rounded ${step <= state.step ? 'bg-accent' : 'bg-border'}`}
            />
          ))}
        </div>

        <div className="min-h-[400px]">
          {renderStep()}
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-text-muted hover:text-foreground"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
