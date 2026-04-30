'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Account, AuditEntry, BrowserProfile, VCC, Proxy, LearnedKnowledge,
  AccountStatus, Network, WizardState
} from '@/lib/types';
import * as storage from '@/lib/storage';

// Main store hook
export function useStore() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [browserProfiles, setBrowserProfiles] = useState<BrowserProfile[]>([]);
  const [vccs, setVccs] = useState<VCC[]>([]);
  const [proxies, setProxies] = useState<Proxy[]>([]);
  const [knowledge, setKnowledge] = useState<LearnedKnowledge | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load all data on mount
  useEffect(() => {
    storage.checkAndMigrateData();
    setAccounts(storage.getAccounts());
    setAuditLog(storage.getAuditLog());
    setBrowserProfiles(storage.getBrowserProfiles());
    setVccs(storage.getVCCs());
    setProxies(storage.getProxies());
    setKnowledge(storage.getLearnedKnowledge());
    setIsLoaded(true);
  }, []);

  // Account operations
  const addAccount = useCallback((account: Account) => {
    storage.addAccount(account);
    setAccounts(storage.getAccounts());

    // Add audit entry
    const entry: AuditEntry = {
      id: storage.generateId(),
      accountId: account.id,
      action: 'created',
      note: `Account created on ${account.network}`,
      timestamp: new Date().toISOString(),
    };
    storage.addAuditEntry(entry);
    setAuditLog(storage.getAuditLog());
  }, []);

  const updateAccount = useCallback((id: string, updates: Partial<Account>) => {
    storage.updateAccount(id, updates);
    setAccounts(storage.getAccounts());
  }, []);

  const flagAccount = useCallback((id: string, reason: string, note?: string) => {
    const account = accounts.find(a => a.id === id);
    if (!account) return;

    storage.updateAccount(id, {
      status: 'flagged',
      flaggedAt: new Date().toISOString(),
      flaggedReason: reason,
    });
    setAccounts(storage.getAccounts());

    // Add audit entry
    const entry: AuditEntry = {
      id: storage.generateId(),
      accountId: id,
      action: 'flagged',
      note: `Flagged: ${reason}${note ? ` - ${note}` : ''}`,
      timestamp: new Date().toISOString(),
    };
    storage.addAuditEntry(entry);
    setAuditLog(storage.getAuditLog());

    // Learn from this ban
    storage.addBanPattern({
      pattern: reason,
      category: 'other',
      severity: 70,
      fixes: [],
      network: account.network,
    });
    setKnowledge(storage.getLearnedKnowledge());
  }, [accounts]);

  const changeAccountStatus = useCallback((id: string, status: AccountStatus, note?: string) => {
    storage.updateAccount(id, { status });
    setAccounts(storage.getAccounts());

    // Add audit entry
    const entry: AuditEntry = {
      id: storage.generateId(),
      accountId: id,
      action: 'status_change',
      note: `Status changed to ${status}${note ? ` - ${note}` : ''}`,
      timestamp: new Date().toISOString(),
    };
    storage.addAuditEntry(entry);
    setAuditLog(storage.getAuditLog());
  }, []);

  const deleteAccount = useCallback((id: string) => {
    storage.deleteAccount(id);
    setAccounts(storage.getAccounts());
  }, []);

  // Identity operations
  const addBrowserProfile = useCallback((profile: BrowserProfile) => {
    storage.addBrowserProfile(profile);
    setBrowserProfiles(storage.getBrowserProfiles());
  }, []);

  const updateBrowserProfile = useCallback((id: string, updates: Partial<BrowserProfile>) => {
    storage.updateBrowserProfile(id, updates);
    setBrowserProfiles(storage.getBrowserProfiles());
  }, []);

  const addVCC = useCallback((vcc: VCC) => {
    storage.addVCC(vcc);
    setVccs(storage.getVCCs());
  }, []);

  const updateVCC = useCallback((id: string, updates: Partial<VCC>) => {
    storage.updateVCC(id, updates);
    setVccs(storage.getVCCs());
  }, []);

  const addProxy = useCallback((proxy: Proxy) => {
    storage.addProxy(proxy);
    setProxies(storage.getProxies());
  }, []);

  const updateProxy = useCallback((id: string, updates: Partial<Proxy>) => {
    storage.updateProxy(id, updates);
    setProxies(storage.getProxies());
  }, []);

  // Smart suggestions
  const getNextAvailableVCC = useCallback((): VCC | null => {
    const available = vccs.filter(v =>
      v.status === 'active' &&
      new Date(v.expiry) > new Date()
    );
    return available[0] || null;
  }, [vccs]);

  const getNextAvailableProxy = useCallback((): Proxy | null => {
    const available = proxies.filter(p =>
      p.status === 'active'
    );
    return available[0] || null;
  }, [proxies]);

  const getNextAvailableBrowserProfile = useCallback((): BrowserProfile | null => {
    const available = browserProfiles.filter(b =>
      b.status === 'active'
    );
    return available[0] || null;
  }, [browserProfiles]);

  // Get audit log for account
  const getAuditForAccount = useCallback((accountId: string): AuditEntry[] => {
    return auditLog.filter(e => e.accountId === accountId);
  }, [auditLog]);

  // Export/Import
  const exportData = useCallback(() => {
    return storage.exportAllData();
  }, []);

  const importData = useCallback((json: string): boolean => {
    const success = storage.importAllData(json);
    if (success) {
      setAccounts(storage.getAccounts());
      setAuditLog(storage.getAuditLog());
      setBrowserProfiles(storage.getBrowserProfiles());
      setVccs(storage.getVCCs());
      setProxies(storage.getProxies());
      setKnowledge(storage.getLearnedKnowledge());
    }
    return success;
  }, []);

  const clearData = useCallback(() => {
    storage.clearAllData();
    setAccounts([]);
    setAuditLog([]);
    setBrowserProfiles([]);
    setVccs([]);
    setProxies([]);
    setKnowledge({
      banPatterns: [],
      successPatterns: [],
      lastUpdated: new Date().toISOString(),
      version: '1.0.0',
    });
  }, []);

  return {
    // Data
    accounts,
    auditLog,
    browserProfiles,
    vccs,
    proxies,
    knowledge,
    isLoaded,

    // Account operations
    addAccount,
    updateAccount,
    flagAccount,
    changeAccountStatus,
    deleteAccount,
    getAuditForAccount,

    // Identity operations
    addBrowserProfile,
    updateBrowserProfile,
    addVCC,
    updateVCC,
    addProxy,
    updateProxy,

    // Smart suggestions
    getNextAvailableVCC,
    getNextAvailableProxy,
    getNextAvailableBrowserProfile,

    // Export/Import
    exportData,
    importData,
    clearData,
  };
}

// Wizard state hook
export function useWizard() {
  const [state, setState] = useState<WizardState>({
    step: 1,
    landingPages: [],
    offers: [],
  });

  const resetWizard = useCallback(() => {
    setState({ step: 1, landingPages: [], offers: [] });
  }, []);

  const updateWizard = useCallback((updates: Partial<WizardState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const nextStep = useCallback(() => {
    setState(prev => ({ ...prev, step: prev.step + 1 }));
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => ({ ...prev, step: Math.max(1, prev.step - 1) }));
  }, []);

  return {
    state,
    resetWizard,
    updateWizard,
    nextStep,
    prevStep,
  };
}

// Filter/sort hook for accounts
export function useAccountFilters(accounts: Account[]) {
  const [networkFilter, setNetworkFilter] = useState<Network | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'all'>('all');

  const filteredAccounts = accounts.filter(account => {
    if (networkFilter !== 'all' && account.network !== networkFilter) return false;
    if (statusFilter !== 'all' && account.status !== statusFilter) return false;
    return true;
  });

  const stats = {
    total: accounts.length,
    active: accounts.filter(a => a.status === 'active').length,
    flagged: accounts.filter(a => a.status === 'flagged').length,
    warmup: accounts.filter(a => a.status === 'warmup').length,
    campaignApproved: accounts.filter(a => a.status === 'campaign_approved').length,
  };

  return {
    filteredAccounts,
    networkFilter,
    setNetworkFilter,
    statusFilter,
    setStatusFilter,
    stats,
  };
}
