// Network types
export type Network = 'propellerads' | 'bidvertiser' | 'popcash' | 'popads' | 'galaksion';

// Account status
export type AccountStatus =
  | 'signup_pending'
  | 'warmup'
  | 'payment_added'
  | 'campaign_approved'
  | 'active'
  | 'flagged'
  | 'retired';

// Browser profile
export interface BrowserProfile {
  id: string;
  name: string;
  browser: string;
  fingerprint: {
    timezone: string;
    resolution: string;
    userAgent: string;
    language: string;
  };
  linkedAccounts: string[];
  status: 'active' | 'burned';
  createdAt: string;
}

// VCC
export interface VCC {
  id: string;
  name: string;
  balance: number;
  expiry: string;
  issuer: string;
  linkedAccounts: string[];
  status: 'active' | 'depleted' | 'expired';
  createdAt: string;
}

// Proxy
export interface Proxy {
  id: string;
  name: string;
  ip: string;
  port: number;
  country: string;
  type: 'residential' | 'mobile';
  linkedAccounts: string[];
  status: 'active' | 'burned';
  createdAt: string;
}

// Account
export interface Account {
  id: string;
  network: Network;
  name: string;
  status: AccountStatus;
  browserProfileId?: string;
  vccId?: string;
  proxyId?: string;
  email?: string;
  generatedName?: string;
  company?: string;
  landingPages: string[];
  offers: string[];
  createdAt: string;
  flaggedAt?: string;
  flaggedReason?: string;
  notes: string;
}

// Audit entry
export interface AuditEntry {
  id: string;
  accountId: string;
  action: string;
  note: string;
  timestamp: string;
}

// Ban pattern for self-learning
export interface BanPattern {
  id: string;
  pattern: string;
  category: 'landing_page' | 'payment' | 'targeting' | 'identity' | 'other';
  severity: number;
  occurrences: number;
  fixes: string[];
  lastSeen: string;
  confidence: number;
  network?: Network;
}

// Success pattern
export interface SuccessPattern {
  id: string;
  pattern: string;
  category: string;
  occurrences: number;
  successRate: number;
  lastApplied: string;
  confidence: number;
  notes: string;
}

// Learned knowledge
export interface LearnedKnowledge {
  banPatterns: BanPattern[];
  successPatterns: SuccessPattern[];
  lastUpdated: string;
  version: string;
}

// Network configuration
export interface NetworkConfig {
  id: Network;
  name: string;
  minBudget: number;
  allowedFormats: string[];
  restrictedCategories: string[];
  warmupHours: number;
  notes: string;
}

// Wizard state
export interface WizardState {
  step: number;
  network?: Network;
  generatedName?: string;
  generatedEmail?: string;
  generatedPassword?: string;
  phone?: string;
  company?: string;
  browserProfileId?: string;
  vccId?: string;
  proxyId?: string;
  accountName?: string;
  landingPages: string[];
  offers: string[];
  notes?: string;
}

// Flag reasons
export const FLAG_REASONS = [
  { value: 'lp_spammed', label: 'Landing page spammed' },
  { value: 'lp_banned', label: 'Landing page banned by network' },
  { value: 'payment_declined', label: 'Payment declined' },
  { value: 'payment_flagged', label: 'Payment method flagged' },
  { value: 'policy_violation', label: 'Policy violation' },
  { value: 'suspicious_activity', label: 'Suspicious activity detected' },
  { value: 'account_restricted', label: 'Account restricted' },
  { value: 'campaign_rejected', label: 'Campaign rejected' },
  { value: 'other', label: 'Other' },
] as const;

// Network configs
export const NETWORKS: NetworkConfig[] = [
  {
    id: 'propellerads',
    name: 'PropellerAds',
    minBudget: 5,
    allowedFormats: ['pop-under', 'interstitial'],
    restrictedCategories: ['adult_unverified', 'gambling_unlicensed'],
    warmupHours: 48,
    notes: 'Strict on adult content. Pre-approval for some categories.',
  },
  {
    id: 'bidvertiser',
    name: 'BidVertiser',
    minBudget: 1,
    allowedFormats: ['pop-under', 'display', 'direct_link'],
    restrictedCategories: ['illegal_content'],
    warmupHours: 24,
    notes: 'Easier approval. Direct links allowed.',
  },
  {
    id: 'popcash',
    name: 'PopCash',
    minBudget: 5,
    allowedFormats: ['pop-under'],
    restrictedCategories: ['adult', 'gambling'],
    warmupHours: 24,
    notes: 'Popular for popunder traffic. Real-time approval.',
  },
  {
    id: 'popads',
    name: 'PopAds',
    minBudget: 5,
    allowedFormats: ['pop-under', 'popup'],
    restrictedCategories: ['adult', 'gambling'],
    warmupHours: 24,
    notes: 'High volume. Competitive pricing.',
  },
  {
    id: 'galaksion',
    name: 'Galaksion',
    minBudget: 10,
    allowedFormats: ['native', 'display'],
    restrictedCategories: ['adult', 'political'],
    warmupHours: 48,
    notes: 'Native/display focus. Requires careful compliance.',
  },
];
