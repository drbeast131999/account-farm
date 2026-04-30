import { Account, AuditEntry, BrowserProfile, VCC, Proxy, LearnedKnowledge } from './types';

const STORAGE_KEYS = {
  accounts: 'account-farm-accounts',
  auditLog: 'account-farm-audit',
  browserProfiles: 'account-farm-browser-profiles',
  vccs: 'account-farm-vccs',
  proxies: 'account-farm-proxies',
  knowledge: 'account-farm-knowledge',
  aiConfig: 'account-farm-ai-config',
  dataVersion: 'account-farm-version',
} as const;

const CURRENT_VERSION = '1.0.0';

// SSR safety check
function isClient(): boolean {
  return typeof window !== 'undefined';
}

// Generic storage functions
function getItem<T>(key: string, defaultValue: T): T {
  if (!isClient()) return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key} to localStorage:`, e);
  }
}

// Account operations
export function getAccounts(): Account[] {
  return getItem(STORAGE_KEYS.accounts, []);
}

export function setAccounts(accounts: Account[]): void {
  setItem(STORAGE_KEYS.accounts, accounts);
}

export function addAccount(account: Account): void {
  const accounts = getAccounts();
  accounts.push(account);
  setAccounts(accounts);
}

export function updateAccount(id: string, updates: Partial<Account>): void {
  const accounts = getAccounts();
  const index = accounts.findIndex((a) => a.id === id);
  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates };
    setAccounts(accounts);
  }
}

export function deleteAccount(id: string): void {
  const accounts = getAccounts().filter((a) => a.id !== id);
  setAccounts(accounts);
}

// Audit log operations
export function getAuditLog(): AuditEntry[] {
  return getItem(STORAGE_KEYS.auditLog, []);
}

export function addAuditEntry(entry: AuditEntry): void {
  const log = getAuditLog();
  log.push(entry);
  setItem(STORAGE_KEYS.auditLog, log);
}

export function getAuditForAccount(accountId: string): AuditEntry[] {
  return getAuditLog().filter((e) => e.accountId === accountId);
}

// Browser profile operations
export function getBrowserProfiles(): BrowserProfile[] {
  return getItem(STORAGE_KEYS.browserProfiles, []);
}

export function setBrowserProfiles(profiles: BrowserProfile[]): void {
  setItem(STORAGE_KEYS.browserProfiles, profiles);
}

export function addBrowserProfile(profile: BrowserProfile): void {
  const profiles = getBrowserProfiles();
  profiles.push(profile);
  setBrowserProfiles(profiles);
}

export function updateBrowserProfile(id: string, updates: Partial<BrowserProfile>): void {
  const profiles = getBrowserProfiles();
  const index = profiles.findIndex((p) => p.id === id);
  if (index !== -1) {
    profiles[index] = { ...profiles[index], ...updates };
    setBrowserProfiles(profiles);
  }
}

// VCC operations
export function getVCCs(): VCC[] {
  return getItem(STORAGE_KEYS.vccs, []);
}

export function setVCCs(vccs: VCC[]): void {
  setItem(STORAGE_KEYS.vccs, vccs);
}

export function addVCC(vcc: VCC): void {
  const vccs = getVCCs();
  vccs.push(vcc);
  setVCCs(vccs);
}

export function updateVCC(id: string, updates: Partial<VCC>): void {
  const vccs = getVCCs();
  const index = vccs.findIndex((v) => v.id === id);
  if (index !== -1) {
    vccs[index] = { ...vccs[index], ...updates };
    setVCCs(vccs);
  }
}

// Proxy operations
export function getProxies(): Proxy[] {
  return getItem(STORAGE_KEYS.proxies, []);
}

export function setProxies(proxies: Proxy[]): void {
  setItem(STORAGE_KEYS.proxies, proxies);
}

export function addProxy(proxy: Proxy): void {
  const proxies = getProxies();
  proxies.push(proxy);
  setProxies(proxies);
}

export function updateProxy(id: string, updates: Partial<Proxy>): void {
  const proxies = getProxies();
  const index = proxies.findIndex((p) => p.id === id);
  if (index !== -1) {
    proxies[index] = { ...proxies[index], ...updates };
    setProxies(proxies);
  }
}

// Learned knowledge operations
export function getLearnedKnowledge(): LearnedKnowledge {
  return getItem(STORAGE_KEYS.knowledge, {
    banPatterns: [],
    successPatterns: [],
    lastUpdated: new Date().toISOString(),
    version: CURRENT_VERSION,
  });
}

export function setLearnedKnowledge(knowledge: LearnedKnowledge): void {
  setItem(STORAGE_KEYS.knowledge, knowledge);
}

export function addBanPattern(pattern: Omit<import('./types').BanPattern, 'id' | 'occurrences' | 'lastSeen' | 'confidence'>): void {
  const knowledge = getLearnedKnowledge();
  const existing = knowledge.banPatterns.find((p) => p.pattern === pattern.pattern);

  if (existing) {
    existing.occurrences += 1;
    existing.lastSeen = new Date().toISOString();
    existing.severity = Math.min(100, existing.severity + 5);
  } else {
    knowledge.banPatterns.push({
      ...pattern,
      id: crypto.randomUUID(),
      occurrences: 1,
      lastSeen: new Date().toISOString(),
      confidence: 30, // Low confidence for new patterns
    });
  }

  knowledge.lastUpdated = new Date().toISOString();
  setLearnedKnowledge(knowledge);
}

export function addSuccessPattern(pattern: Omit<import('./types').SuccessPattern, 'id' | 'occurrences' | 'lastApplied' | 'confidence' | 'successRate'>): void {
  const knowledge = getLearnedKnowledge();
  const existing = knowledge.successPatterns.find((p) => p.pattern === pattern.pattern);

  if (existing) {
    existing.occurrences += 1;
    existing.lastApplied = new Date().toISOString();
    // Recalculate success rate
    existing.successRate = Math.min(100, existing.successRate + 2);
    existing.confidence = Math.min(95, existing.confidence + 5);
  } else {
    knowledge.successPatterns.push({
      ...pattern,
      id: crypto.randomUUID(),
      occurrences: 1,
      lastApplied: new Date().toISOString(),
      successRate: 85, // Assume good for new patterns
      confidence: 50,
    });
  }

  knowledge.lastUpdated = new Date().toISOString();
  setLearnedKnowledge(knowledge);
}

// AI config
export interface AIConfig {
  provider: 'anthropic' | 'openai';
  apiKey: string;
  model: string;
  features: {
    banAnalysis: boolean;
    sourceRecommendations: boolean;
    lpRiskScanning: boolean;
    identityGeneration: boolean;
    healthPredictions: boolean;
  };
}

export function getAIConfig(): AIConfig | null {
  return getItem(STORAGE_KEYS.aiConfig, null);
}

export function setAIConfig(config: AIConfig): void {
  setItem(STORAGE_KEYS.aiConfig, config);
}

// Data version migration
export function checkAndMigrateData(): void {
  if (!isClient()) return;

  const version = localStorage.getItem(STORAGE_KEYS.dataVersion);
  if (version !== CURRENT_VERSION) {
    // Migration logic goes here
    // For now, just set the version
    localStorage.setItem(STORAGE_KEYS.dataVersion, CURRENT_VERSION);
  }
}

// Export/Backup all data
export function exportAllData(): string {
  const data = {
    accounts: getAccounts(),
    auditLog: getAuditLog(),
    browserProfiles: getBrowserProfiles(),
    vccs: getVCCs(),
    proxies: getProxies(),
    knowledge: getLearnedKnowledge(),
    exportedAt: new Date().toISOString(),
    version: CURRENT_VERSION,
  };
  return JSON.stringify(data, null, 2);
}

// Import data
export function importAllData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.accounts) setAccounts(data.accounts);
    if (data.auditLog) setItem(STORAGE_KEYS.auditLog, data.auditLog);
    if (data.browserProfiles) setBrowserProfiles(data.browserProfiles);
    if (data.vccs) setVCCs(data.vccs);
    if (data.proxies) setProxies(data.proxies);
    if (data.knowledge) setLearnedKnowledge(data.knowledge);
    return true;
  } catch (e) {
    console.error('Import failed:', e);
    return false;
  }
}

// Clear all data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
}

// Generate unique ID
export function generateId(): string {
  return crypto.randomUUID();
}
