import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AdultMembership,
  ChildRegistration,
  ContactMessage,
  DonorInquiry,
  PartnershipInquiry,
} from '../src/types/index.ts';
import {
  initialAnnouncements,
  initialChildren,
  initialDonors,
  initialGallery,
  initialLeadership,
  initialPartners,
  initialPrograms,
  initialSettings,
  initialShowcaseSlides,
} from '../src/data/initialData.ts';
import type { SiteDataPayload } from '../src/utils/cloudSync.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'rkf-db.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'rkf-inquiries.json');
const AUTH_FILE = path.join(DATA_DIR, 'rkf-admin-auth.json');
const INDEXNOW_KEY_FILE = path.join(DATA_DIR, 'indexnow-key.txt');
const PUBLIC_SITE_DATA_FILE = path.join(ROOT_DIR, 'public', 'site-data.json');

export interface InquiriesBundle {
  childRegistrations: ChildRegistration[];
  adultMemberships: AdultMembership[];
  contactMessages: ContactMessage[];
  donorInquiries: DonorInquiry[];
  partnershipInquiries: PartnershipInquiry[];
}

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

export interface IndexNowPingResult {
  status: 'notified' | 'queued' | 'skipped' | 'error';
  httpStatus?: number;
  message: string;
  pingedAt: string;
  keyLocation: string;
  urlsCount: number;
}

const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonSafe<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDataDir();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

export function buildDefaultSiteData(): SiteDataPayload {
  return {
    version: 1,
    publishedAt: new Date().toISOString(),
    settings: initialSettings,
    showcaseSlides: initialShowcaseSlides,
    programs: initialPrograms,
    children: initialChildren,
    announcements: initialAnnouncements,
    donors: initialDonors,
    partners: initialPartners,
    gallery: initialGallery,
    leadership: initialLeadership,
  };
}

export function normalizePayload(raw: Partial<SiteDataPayload> | null | undefined): SiteDataPayload {
  const defaults = buildDefaultSiteData();
  if (!raw || typeof raw !== 'object') return defaults;
  const rawSettings = raw.settings || ({} as SiteDataPayload['settings']);
  return {
    version: typeof raw.version === 'number' ? raw.version : 1,
    publishedAt: typeof raw.publishedAt === 'string' && raw.publishedAt ? raw.publishedAt : defaults.publishedAt,
    settings: {
      ...defaults.settings,
      ...rawSettings,
      stats: Array.isArray(rawSettings.stats) ? rawSettings.stats : defaults.settings.stats,
      aboutCoreValues: Array.isArray(rawSettings.aboutCoreValues)
        ? rawSettings.aboutCoreValues
        : defaults.settings.aboutCoreValues,
      aboutStoryParagraphs: Array.isArray(rawSettings.aboutStoryParagraphs)
        ? rawSettings.aboutStoryParagraphs
        : defaults.settings.aboutStoryParagraphs,
      officialPhones: Array.isArray(rawSettings.officialPhones)
        ? rawSettings.officialPhones
        : defaults.settings.officialPhones,
      faqs: Array.isArray(rawSettings.faqs) ? rawSettings.faqs : defaults.settings.faqs,
    },
    showcaseSlides: Array.isArray(raw.showcaseSlides) ? raw.showcaseSlides : defaults.showcaseSlides,
    programs: Array.isArray(raw.programs) ? raw.programs : defaults.programs,
    children: Array.isArray(raw.children) ? raw.children : defaults.children,
    announcements: Array.isArray(raw.announcements) ? raw.announcements : defaults.announcements,
    donors: Array.isArray(raw.donors) ? raw.donors : defaults.donors,
    partners: Array.isArray(raw.partners) ? raw.partners : defaults.partners,
    gallery: Array.isArray(raw.gallery) ? raw.gallery : defaults.gallery,
    leadership: Array.isArray(raw.leadership) ? raw.leadership : defaults.leadership,
  };
}

// Optional Supabase REST backend configuration (configured exclusively via server env vars)
function getSupabaseConfig(): { url: string; key: string; table: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  } catch {
    return null;
  }
  return { url, key, table: process.env.SUPABASE_CMS_TABLE?.trim() || 'rkf_cms_state' };
}

export function getCloudBackendName(): 'supabase' | 'server-db' {
  return getSupabaseConfig() ? 'supabase' : 'server-db';
}

async function readFromSupabase(): Promise<SiteDataPayload | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/${encodeURIComponent(cfg.table)}?id=eq.main&select=payload`,
      {
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${cfg.key}`,
          Accept: 'application/json',
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ payload?: Partial<SiteDataPayload> }>;
    if (Array.isArray(rows) && rows[0]?.payload) {
      return normalizePayload(rows[0].payload);
    }
    return null;
  } catch {
    return null;
  }
}

async function writeToSupabase(payload: SiteDataPayload): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(cfg.table)}`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        id: 'main',
        payload,
        updated_at: payload.publishedAt,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

let cachedSiteData: SiteDataPayload | null = null;

export async function loadSiteData(): Promise<SiteDataPayload> {
  if (cachedSiteData) return cachedSiteData;

  const supabaseData = await readFromSupabase();
  if (supabaseData) {
    cachedSiteData = supabaseData;
    writeJsonAtomic(DB_FILE, supabaseData);
    return supabaseData;
  }

  const dbData = readJsonSafe<Partial<SiteDataPayload>>(DB_FILE);
  if (dbData && dbData.settings) {
    const normalized = normalizePayload(dbData);
    cachedSiteData = normalized;
    return normalized;
  }

  const publicSeed = readJsonSafe<Partial<SiteDataPayload>>(PUBLIC_SITE_DATA_FILE);
  const normalized = normalizePayload(publicSeed);
  cachedSiteData = normalized;
  writeJsonAtomic(DB_FILE, normalized);
  return normalized;
}

export function getCachedSiteDataSync(): SiteDataPayload {
  if (cachedSiteData) return cachedSiteData;
  const dbData = readJsonSafe<Partial<SiteDataPayload>>(DB_FILE);
  if (dbData && dbData.settings) {
    cachedSiteData = normalizePayload(dbData);
    return cachedSiteData;
  }
  const publicSeed = readJsonSafe<Partial<SiteDataPayload>>(PUBLIC_SITE_DATA_FILE);
  cachedSiteData = normalizePayload(publicSeed);
  writeJsonAtomic(DB_FILE, cachedSiteData);
  return cachedSiteData;
}

export async function saveSiteData(rawPayload: Partial<SiteDataPayload>): Promise<{
  payload: SiteDataPayload;
  backend: 'supabase' | 'server-db';
}> {
  const next = normalizePayload({
    ...rawPayload,
    publishedAt: new Date().toISOString(),
  });
  cachedSiteData = next;
  writeJsonAtomic(DB_FILE, next);
  try {
    writeJsonAtomic(PUBLIC_SITE_DATA_FILE, next);
  } catch {
    // Public directory may be read-only in some serverless runtimes; DB_FILE/Supabase are primary
  }
  const supabaseSaved = await writeToSupabase(next);
  return {
    payload: next,
    backend: supabaseSaved ? 'supabase' : 'server-db',
  };
}

// Inquiries persistence
const DEFAULT_INQUIRIES: InquiriesBundle = {
  childRegistrations: [],
  adultMemberships: [],
  contactMessages: [],
  donorInquiries: [],
  partnershipInquiries: [],
};

export function loadInquiries(): InquiriesBundle {
  const stored = readJsonSafe<Partial<InquiriesBundle>>(INQUIRIES_FILE);
  return {
    childRegistrations: Array.isArray(stored?.childRegistrations) ? stored.childRegistrations : [],
    adultMemberships: Array.isArray(stored?.adultMemberships) ? stored.adultMemberships : [],
    contactMessages: Array.isArray(stored?.contactMessages) ? stored.contactMessages : [],
    donorInquiries: Array.isArray(stored?.donorInquiries) ? stored.donorInquiries : [],
    partnershipInquiries: Array.isArray(stored?.partnershipInquiries)
      ? stored.partnershipInquiries
      : [],
  };
}

export function saveInquiries(bundle: InquiriesBundle): void {
  writeJsonAtomic(INQUIRIES_FILE, bundle);
}

// IndexNow key management & search engine notifications
export function getIndexNowKey(): string {
  const envKey = process.env.INDEXNOW_KEY?.trim();
  if (envKey && /^[a-zA-Z0-9-]{8,128}$/.test(envKey)) {
    return envKey;
  }
  try {
    if (fs.existsSync(INDEXNOW_KEY_FILE)) {
      const saved = fs.readFileSync(INDEXNOW_KEY_FILE, 'utf8').trim();
      if (/^[a-zA-Z0-9-]{8,128}$/.test(saved)) {
        return saved;
      }
    }
  } catch {
    // fall through to generate key
  }
  ensureDataDir();
  const generated = crypto.randomUUID().replace(/-/g, '');
  fs.writeFileSync(INDEXNOW_KEY_FILE, generated, 'utf8');
  return generated;
}

const DEFAULT_PUBLIC_PATHS = [
  '/',
  '/about',
  '/programs',
  '/leadership',
  '/children',
  '/news',
  '/donate',
  '/gallery',
  '/join',
  '/contact',
  '/llms.txt',
  '/sitemap.xml',
];

let lastIndexNowResult: IndexNowPingResult | null = null;

export function getLastIndexNowResult(): IndexNowPingResult | null {
  return lastIndexNowResult;
}

export async function pingIndexNow(
  baseUrl: string = 'https://rusizi-kids-foundation.vercel.app',
  paths: string[] = DEFAULT_PUBLIC_PATHS
): Promise<IndexNowPingResult> {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  let host = 'rusizi-kids-foundation.vercel.app';
  try {
    const parsed = new URL(cleanBase);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      host = parsed.host;
    }
  } catch {
    // keep default production host
  }

  const key = getIndexNowKey();
  const keyLocation = `${cleanBase}/${key}.txt`;
  const urlList = paths.map((p) => `${cleanBase}${p.startsWith('/') ? p : `/${p}`}`);
  const pingedAt = new Date().toISOString();

  // Skip external IndexNow submission for loopback/local dev hostnames cleanly
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    lastIndexNowResult = {
      status: 'skipped',
      message: 'IndexNow verification key ready; automatic live ping runs when accessed on a public domain.',
      pingedAt,
      keyLocation,
      urlsCount: urlList.length,
    };
    return lastIndexNowResult;
  }

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        host,
        key,
        keyLocation,
        urlList,
      }),
    });

    const result: IndexNowPingResult = {
      status: response.ok || response.status === 202 ? 'notified' : 'error',
      httpStatus: response.status,
      message:
        response.ok || response.status === 202
          ? `IndexNow notified (${response.status}) for ${urlList.length} URLs.`
          : `IndexNow returned HTTP ${response.status}.`,
      pingedAt,
      keyLocation,
      urlsCount: urlList.length,
    };
    lastIndexNowResult = result;
    return result;
  } catch (err) {
    const result: IndexNowPingResult = {
      status: 'error',
      message: err instanceof Error ? err.message : 'Network error sending IndexNow ping.',
      pingedAt,
      keyLocation,
      urlsCount: urlList.length,
    };
    lastIndexNowResult = result;
    return result;
  }
}

// Server-side Admin authentication (env ADMIN_PASSCODE overrides; otherwise scrypt-hashed bootstrap credential)
function scryptHash(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAuthorizedAdminEmail(email: string, officialEmail?: string): boolean {
  const normalized = email.trim().toLowerCase();
  const dynamic = (officialEmail || '').trim().toLowerCase();
  return (
    normalized === 'amissabora@gmail.com' ||
    normalized === 'admin@rusizikids.org' ||
    (Boolean(dynamic) && normalized === dynamic)
  );
}

export function needsAdminInitialSetup(): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) return false;
  const rec = readJsonSafe<AdminCredentialRecord>(AUTH_FILE);
  return !(rec && rec.salt && rec.hash);
}

export function setupInitialAdminPassword(
  email: string,
  password: string,
  officialEmail?: string
): { success: boolean; message: string; token?: string } {
  if (!isAuthorizedAdminEmail(email, officialEmail)) {
    return {
      success: false,
      message: 'Access is restricted to authorized foundation administrator emails.',
    };
  }
  if (!needsAdminInitialSetup()) {
    return {
      success: false,
      message: 'Administrator access has already been configured. Please sign in.',
    };
  }
  const trimmed = password.trim();
  if (trimmed.length < 6) {
    return {
      success: false,
      message: 'Password must be at least 6 characters long.',
    };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = scryptHash(trimmed, salt);
  writeJsonAtomic(AUTH_FILE, {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  } satisfies AdminCredentialRecord);

  return {
    success: true,
    message: 'Administrator password claimed securely.',
    token: issueAdminToken(email.trim().toLowerCase()),
  };
}

export function verifyAdminPassword(password: string): boolean {
  const trimmed = password.trim();
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass) {
    return constantTimeMatch(trimmed, envPass);
  }
  const rec = readJsonSafe<AdminCredentialRecord>(AUTH_FILE);
  if (!rec || !rec.salt || !rec.hash) return false;
  const candidate = scryptHash(trimmed, rec.salt);
  return constantTimeMatch(candidate, rec.hash);
}

export function changeServerAdminPassword(
  currentPass: string,
  newPass: string
): { success: boolean; message: string } {
  if (process.env.ADMIN_PASSCODE?.trim()) {
    return {
      success: false,
      message:
        'Administrator passcode is managed by the server ADMIN_PASSCODE environment secret. Update it in Secrets settings.',
    };
  }
  if (!verifyAdminPassword(currentPass)) {
    return { success: false, message: 'Current administrator password is incorrect.' };
  }
  const trimmed = newPass.trim();
  if (trimmed.length < 6) {
    return { success: false, message: 'New password must be at least 6 characters long.' };
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = scryptHash(trimmed, salt);
  writeJsonAtomic(AUTH_FILE, {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  } satisfies AdminCredentialRecord);
  return {
    success: true,
    message: 'Administrator password updated securely on the server.',
  };
}

export function issueAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
  if (!constantTimeMatch(sigB64, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!decoded.email || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }
    return { email: decoded.email };
  } catch {
    return null;
  }
}
