// Name generation
const FIRST_NAMES = [
  'James', 'Michael', 'Robert', 'David', 'William', 'Richard', 'Joseph', 'Thomas',
  'Christopher', 'Charles', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald',
  'Steven', 'Paul', 'Andrew', 'Joshua', 'Kenneth', 'Kevin', 'Brian', 'George',
  'Timothy', 'Ronald', 'Edward', 'Jason', 'Jeffrey', 'Ryan', 'Jacob', 'Gary',
  'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Larry', 'Justin', 'Scott', 'Brandon',
  'Benjamin', 'Samuel', 'Raymond', 'Gregory', 'Frank', 'Alexander', 'Patrick',
  'Raymond', 'Jack', 'Dennis', 'Jerry', 'Tyler', 'Aaron', 'Jose', 'Adam', 'Nathan',
  'Henry', 'Douglas', 'Zachary', 'Peter', 'Kyle', 'Noah', 'Ethan', 'Jeremy',
  'Walter', 'Christian', 'Keith', 'Roger', 'Terry', 'Austin', 'Sean', 'Gerald',
  'Carl', 'Dylan', 'Harold', 'Jordan', 'Jesse', 'Bryan', 'Billy', 'Bruce',
  'Gabriel', 'Joe', 'Logan', 'Albert', 'Willie', 'Alan', 'Eugene', 'Russell',
  'Vincent', 'Philip', 'Bobby', 'Johnny', 'Bradley', 'Roy', 'Ralph', 'Eugene',
  'Randy', 'Howard', 'Louis', 'Jerry', 'Kyle', 'Alex', 'Victor', 'Martin'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
  'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
  'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
  'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey',
  'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson', 'Watson',
  'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes',
  'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross', 'Foster'
];

const COMPANY_SUFFIXES = ['Inc', 'LLC', 'Corp', 'Solutions', 'Digital', 'Media', 'Group', 'Labs', 'Tech', 'Systems'];
const COMPANY_PREFIXES = ['Global', 'Prime', 'Elite', 'Apex', 'Nova', 'Vertex', 'Matrix', 'Quantum', 'Cyber', 'Nexus'];

// Email domains
const EMAIL_DOMAINS = [
  'gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'proton.me',
  'icloud.com', 'mail.com', 'fastmail.com', 'aol.com', 'protonmail.com'
];

// Country to timezone/region mapping
const COUNTRY_CONFIGS: Record<string, { timezone: string; language: string; resolution: string }> = {
  US: { timezone: 'America/New_York', language: 'en-US', resolution: '1920x1080' },
  UK: { timezone: 'Europe/London', language: 'en-GB', resolution: '1920x1080' },
  DE: { timezone: 'Europe/Berlin', language: 'de-DE', resolution: '1920x1080' },
  FR: { timezone: 'Europe/Paris', language: 'fr-FR', resolution: '1920x1080' },
  IT: { timezone: 'Europe/Rome', language: 'it-IT', resolution: '1920x1080' },
  ES: { timezone: 'Europe/Madrid', language: 'es-ES', resolution: '1920x1080' },
  NL: { timezone: 'Europe/Amsterdam', language: 'nl-NL', resolution: '1920x1080' },
  PL: { timezone: 'Europe/Warsaw', language: 'pl-PL', resolution: '1920x1080' },
  BR: { timezone: 'America/Sao_Paulo', language: 'pt-BR', resolution: '1366x768' },
  MX: { timezone: 'America/Mexico_City', language: 'es-MX', resolution: '1366x768' },
  JP: { timezone: 'Asia/Tokyo', language: 'ja-JP', resolution: '1920x1080' },
  KR: { timezone: 'Asia/Seoul', language: 'ko-KR', resolution: '1920x1080' },
  IN: { timezone: 'Asia/Kolkata', language: 'en-IN', resolution: '1366x768' },
  AU: { timezone: 'Australia/Sydney', language: 'en-AU', resolution: '1920x1080' },
  CA: { timezone: 'America/Toronto', language: 'en-CA', resolution: '1920x1080' },
};

// User agent patterns
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
];

// Helper functions
function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Generate realistic first name
export function generateFirstName(): string {
  return randomItem(FIRST_NAMES);
}

// Generate realistic last name
export function generateLastName(): string {
  return randomItem(LAST_NAMES);
}

// Generate full name
export function generateName(): string {
  return `${generateFirstName()} ${generateLastName()}`;
}

// Generate email
export function generateEmail(network: string, name: string): string {
  const parts = name.toLowerCase().split(' ');
  const firstName = parts[0];
  const lastName = parts[1] || '';
  const domain = randomItem(EMAIL_DOMAINS);

  const patterns = [
    `${firstName}${lastName}`,
    `${firstName}.${lastName}`,
    `${firstName}${lastName}${randomNumber(1, 99)}`,
    `${firstName[0]}${lastName}`,
    `${firstName}${lastName[0]}`,
  ];

  const localPart = randomItem(patterns);
  return `${localPart}@${domain}`;
}

// Generate secure password
export function generatePassword(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < 16; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password;
}

// Generate company name
export function generateCompany(): string {
  const prefix = randomItem(COMPANY_PREFIXES);
  const suffix = randomItem(COMPANY_SUFFIXES);
  return `${prefix} ${suffix}`;
}

// Get country config
export function getCountryConfig(country: string): { timezone: string; language: string; resolution: string } {
  return COUNTRY_CONFIGS[country] || COUNTRY_CONFIGS.US;
}

// Generate browser fingerprint
export function generateFingerprint(country: string = 'US'): {
  timezone: string;
  resolution: string;
  userAgent: string;
  language: string;
  canvas: { mode: 'real' | 'noise' };
  webgl: { mode: 'real' | 'noise' };
} {
  const config = getCountryConfig(country);
  return {
    timezone: config.timezone,
    resolution: config.resolution,
    userAgent: randomItem(USER_AGENTS),
    language: config.language,
    canvas: { mode: 'real' },
    webgl: { mode: 'real' },
  };
}

// Get available countries
export function getAvailableCountries(): string[] {
  return Object.keys(COUNTRY_CONFIGS);
}

// Format proxy for display
export function formatProxy(ip: string, port: number): string {
  return `${ip}:${port}`;
}
