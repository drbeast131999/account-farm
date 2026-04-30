// Multilogin API integration
// API Docs: https://docs.multilogin.com/

const MULTILOGIN_API_BASE = 'https://api.multilogin.com/api/v1';

export interface MLProfile {
  id: string;
  name: string;
  browserId: string;
  status: 'created' | 'running' | 'stopped';
}

export interface FingerprintConfig {
  timezone: string;
  timezoneOffset: string;
  locale: string;
  geoLocation: string;
  resolution: string;
  userAgent: UserAgentConfig;
  canvas: CanvasConfig;
  webgl: WebGLConfig;
  webglVendor: string;
  audio: AudioConfig;
  screenResolution: string;
  fonts: string[];
}

interface UserAgentConfig {
  mode: 'random' | 'fixed';
  value?: string;
}

interface CanvasConfig {
  mode: 'noise' | 'real';
}

interface WebGLConfig {
  mode: 'noise' | 'real';
}

interface AudioConfig {
  mode: 'noise' | 'real';
}

// Optimal fingerprint settings for ad network accounts
export const OPTIMAL_FINGERPRINT: FingerprintConfig = {
  timezone: 'America/New_York',
  timezoneOffset: '-28800',
  locale: 'en-US',
  geoLocation: '{"accuracy": 100}',
  resolution: '1920x1080',
  userAgent: {
    mode: 'random',
  },
  canvas: {
    mode: 'real',
  },
  webgl: {
    mode: 'real',
  },
  webglVendor: 'Intel Inc.',
  audio: {
    mode: 'noise',
  },
  screenResolution: '1920x1080',
  fonts: [
    'Arial',
    'Helvetica',
    'Times New Roman',
    'Georgia',
    'Verdana',
    'Trebuchet MS',
    'Calibri',
    'Candara',
    'Consolas',
    'Courier New',
  ],
};

export interface MLBrowserConfig {
  name: string;
  platform: 'windows' | 'macos' | 'linux';
  browserVersion: string;
  language: string;
 UA: string;
  colorDepth: string;
  deviceMemory: string;
  hardwareConcurrency: string;
  timezone: string;
  timezoneOffset: string;
  locale: string;
  canvasMode: 'noise' | 'real';
  webglMode: 'noise' | 'real';
  webglVendor: string;
  audioMode: 'noise' | 'real';
  fonts: string[];
  portMode: 'random' | 'real';
  portsMode: 'disabled' | 'available' | 'random';
  args: string[];
}

export class MultiloginAPI {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${MULTILOGIN_API_BASE}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`ML API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Create new browser profile with optimal fingerprint
  async createProfile(config: Partial<MLBrowserConfig> & { name: string }): Promise<{ profileId: string }> {
    const defaultConfig: MLBrowserConfig = {
      platform: 'windows',
      browserVersion: 'latest',
      language: 'en-US',
      UA: OPTIMAL_FINGERPRINT.userAgent.mode === 'random' ? '' : OPTIMAL_FINGERPRINT.userAgent.value || '',
      colorDepth: '24',
      deviceMemory: '8',
      hardwareConcurrency: '8',
      timezone: OPTIMAL_FINGERPRINT.timezone,
      timezoneOffset: OPTIMAL_FINGERPRINT.timezoneOffset,
      locale: OPTIMAL_FINGERPRINT.locale,
      canvasMode: OPTIMAL_FINGERPRINT.canvas.mode,
      webglMode: OPTIMAL_FINGERPRINT.webgl.mode,
      webglVendor: OPTIMAL_FINGERPRINT.webglVendor,
      audioMode: OPTIMAL_FINGERPRINT.audio.mode,
      fonts: OPTIMAL_FINGERPRINT.fonts,
      portMode: 'real',
      portsMode: 'disabled',
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-dev-shm-usage',
        '--no-sandbox',
      ],
      ...config,
    };

    return this.request('/browser_profiles', {
      method: 'POST',
      body: JSON.stringify(defaultConfig),
    });
  }

  // Get all profiles
  async getProfiles(): Promise<{ profiles: MLProfile[] }> {
    return this.request('/browser_profiles');
  }

  // Get specific profile
  async getProfile(profileId: string): Promise<MLProfile> {
    return this.request(`/browser_profiles/${profileId}`);
  }

  // Start browser for profile
  async startBrowser(profileId: string): Promise<{ data: { wsUrl: string; websocketDebuggerUrl: string } }> {
    return this.request(`/browser_profiles/${profileId}/start?automation=playwright`, {
      method: 'POST',
    });
  }

  // Stop browser
  async stopBrowser(profileId: string): Promise<void> {
    return this.request(`/browser_profiles/${profileId}/stop`, {
      method: 'POST',
    });
  }

  // Delete profile
  async deleteProfile(profileId: string): Promise<void> {
    return this.request(`/browser_profiles/${profileId}`, {
      method: 'DELETE',
    });
  }
}

// Generate optimal fingerprint based on country
export function generateOptimalFingerprint(country: string): FingerprintConfig {
  const countryConfigs: Record<string, Partial<FingerprintConfig>> = {
    US: {
      timezone: 'America/New_York',
      timezoneOffset: '-28800',
      locale: 'en-US',
    },
    UK: {
      timezone: 'Europe/London',
      timezoneOffset: '0',
      locale: 'en-GB',
    },
    DE: {
      timezone: 'Europe/Berlin',
      timezoneOffset: '-3600',
      locale: 'de-DE',
    },
    FR: {
      timezone: 'Europe/Paris',
      timezoneOffset: '-3600',
      locale: 'fr-FR',
    },
    NL: {
      timezone: 'Europe/Amsterdam',
      timezoneOffset: '-3600',
      locale: 'nl-NL',
    },
    BR: {
      timezone: 'America/Sao_Paulo',
      timezoneOffset: '-10800',
      locale: 'pt-BR',
    },
    JP: {
      timezone: 'Asia/Tokyo',
      timezoneOffset: '-32400',
      locale: 'ja-JP',
    },
    KR: {
      timezone: 'Asia/Seoul',
      timezoneOffset: '-32400',
      locale: 'ko-KR',
    },
    AU: {
      timezone: 'Australia/Sydney',
      timezoneOffset: '-36000',
      locale: 'en-AU',
    },
  };

  const countryConfig = countryConfigs[country] || countryConfigs.US;

  return {
    ...OPTIMAL_FINGERPRINT,
    ...countryConfig,
  };
}

// Network URLs for launching
export const NETWORK_URLS: Record<string, string> = {
  propellerads: 'https://propellerads.com/advertiser/#/signup',
  bidvertiser: 'https://www.bidvertiser.com/start.html',
  popcash: 'https://popcash.net/register/',
  popads: 'https://popads.net/signup',
  galaksion: 'https://galaksion.com/advertisers/',
};
