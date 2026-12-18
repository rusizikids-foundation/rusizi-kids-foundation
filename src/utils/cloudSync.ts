import type {
  AdultMembership,
  Announcement,
  ChildProfile,
  ChildRegistration,
  ContactMessage,
  Donor,
  DonorInquiry,
  GalleryItem,
  LeadershipMember,
  Partner,
  PartnershipInquiry,
  Program,
  ShowcaseSlide,
  WebsiteSettings,
} from '../types/index.ts';

export interface SiteDataPayload {
  version: number;
  publishedAt: string;
  settings: WebsiteSettings;
  showcaseSlides: ShowcaseSlide[];
  programs: Program[];
  children: ChildProfile[];
  announcements: Announcement[];
  donors: Donor[];
  partners: Partner[];
  gallery: GalleryItem[];
  leadership: LeadershipMember[];
}

export interface IndexNowPingResult {
  status: 'notified' | 'queued' | 'skipped' | 'error';
  httpStatus?: number;
  message: string;
  pingedAt: string;
  keyLocation: string;
  urlsCount: number;
}

export interface LiveCmsResponse {
  data: SiteDataPayload;
  cloudBackend: 'supabase' | 'server-db';
  indexNowKeyLocation: string;
  lastIndexNow: IndexNowPingResult | null;
}

export interface AdminAuthStatusResponse {
  needsInitialSetup: boolean;
  authenticated: boolean;
  email: string | null;
}

export interface AdminInquiriesBundle {
  childRegistrations: ChildRegistration[];
  adultMemberships: AdultMembership[];
  contactMessages: ContactMessage[];
  donorInquiries: DonorInquiry[];
  partnershipInquiries: PartnershipInquiry[];
}

export const GITHUB_SYNC_CONFIG = {
  owner: 'rusizikids-foundation',
  repo: 'rusizi-kids-foundation',
  path: 'public/site-data.json',
};

export const GITHUB_TOKEN_STORAGE_KEY = 'rkf_github_sync_token';

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function computeSiteDataHash(
  payload: Pick<
    SiteDataPayload,
    | 'publishedAt'
    | 'settings'
    | 'showcaseSlides'
    | 'programs'
    | 'children'
    | 'announcements'
    | 'donors'
    | 'partners'
    | 'gallery'
    | 'leadership'
  >
): string {
  const serialized = JSON.stringify({
    publishedAt: payload.publishedAt || '',
    settings: payload.settings,
    showcaseSlides: payload.showcaseSlides,
    programs: payload.programs,
    children: payload.children,
    announcements: payload.announcements,
    donors: payload.donors,
    partners: payload.partners,
    gallery: payload.gallery,
    leadership: payload.leadership,
  });

  // Dual 32-bit FNV-1a / DJB2 hash for fast synchronous change detection
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < serialized.length; i++) {
    const code = serialized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 = (Math.imul(h2, 33) ^ code) >>> 0;
  }
  return `${(h1 >>> 0).toString(16)}:${h2.toString(16)}:${serialized.length}`;
}

export async function fetchRemoteSiteData(): Promise<SiteDataPayload | null> {
  try {
    const response = await fetch(`/site-data.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Partial<SiteDataPayload>;
    if (!data || typeof data !== 'object' || !data.settings) {
      return null;
    }
    return data as SiteDataPayload;
  } catch {
    return null;
  }
}

export async function fetchLiveCmsState(): Promise<LiveCmsResponse | null> {
  try {
    const response = await fetch(`/api/cms?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
    if (!response.ok) return null;
    const json = (await response.json()) as Partial<LiveCmsResponse>;
    if (!json || !json.data || !json.data.settings) return null;
    return {
      data: json.data,
      cloudBackend: json.cloudBackend || 'server-db',
      indexNowKeyLocation: json.indexNowKeyLocation || '',
      lastIndexNow: json.lastIndexNow || null,
    };
  } catch {
    return null;
  }
}

export async function saveLiveCmsState(
  payload: SiteDataPayload,
  bearerToken: string
): Promise<{
  success: boolean;
  message: string;
  data?: SiteDataPayload;
  cloudBackend?: 'supabase' | 'server-db';
  indexNow?: IndexNowPingResult;
}> {
  if (!bearerToken.trim()) {
    return { success: false, message: 'Administrator session required to save live changes.' };
  }
  try {
    const response = await fetch('/api/cms', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken.trim()}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok || !json.success) {
      return {
        success: false,
        message: json.message || `Cloud CMS save failed (${response.status}).`,
      };
    }
    return {
      success: true,
      message:
        json.cloudBackend === 'supabase'
          ? 'Saved to Supabase Cloud DB, dynamic /llms.txt & /sitemap.xml updated.'
          : 'Saved to live server DB, dynamic /llms.txt & /sitemap.xml updated.',
      data: json.data,
      cloudBackend: json.cloudBackend,
      indexNow: json.indexNow,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Network error saving to Cloud CMS.',
    };
  }
}

export async function triggerIndexNowPing(bearerToken: string): Promise<{
  success: boolean;
  indexNow?: IndexNowPingResult;
  message: string;
}> {
  if (!bearerToken.trim()) {
    return { success: false, message: 'Administrator session required.' };
  }
  try {
    const response = await fetch('/api/indexnow', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${bearerToken.trim()}`,
      },
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        success: false,
        message: json.message || `IndexNow ping failed (${response.status}).`,
      };
    }
    return {
      success: Boolean(json.success),
      indexNow: json.indexNow,
      message: json.indexNow?.message || 'IndexNow notification processed.',
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Network error pinging IndexNow.',
    };
  }
}

export async function fetchAdminAuthStatus(bearerToken?: string): Promise<AdminAuthStatusResponse> {
  try {
    const headers: Record<string, string> = {};
    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
    }
    const response = await fetch('/api/auth/status', { cache: 'no-store', headers });
    if (!response.ok) {
      return { needsInitialSetup: false, authenticated: false, email: null };
    }
    return (await response.json()) as AdminAuthStatusResponse;
  } catch {
    return { needsInitialSetup: false, authenticated: false, email: null };
  }
}

export async function setupInitialAdminServer(
  email: string,
  password: string
): Promise<{ success: boolean; message: string; email?: string; token?: string }> {
  try {
    const response = await fetch('/api/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await response.json().catch(() => ({}));
    return {
      success: Boolean(response.ok && json.success),
      message: json.message || 'Initial administrator setup failed.',
      email: json.email,
      token: json.token,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Network error during setup.',
    };
  }
}

const STATIC_AUTHORIZED_ADMIN_EMAILS = ['danexeditor@gmail.com', 'amissabora@gmail.com'];
const STATIC_ADMIN_PASSCODE = 'RKF2026';

export async function loginAdminServer(
  email: string,
  password: string
): Promise<{
  success: boolean;
  message?: string;
  needsInitialSetup?: boolean;
  email?: string;
  token?: string;
}> {
  const normalizedEmail = email.trim().toLowerCase();
  const trimmedPass = password.trim();

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalizedEmail, password: trimmedPass }),
    });
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await response.json().catch(() => ({}));
      return {
        success: Boolean(response.ok && json.success),
        message: json.message,
        needsInitialSetup: Boolean(json.needsInitialSetup),
        email: json.email,
        token: json.token,
      };
    }
  } catch {
    // Fall through to static SPA auth check when no backend API server is running (e.g., static hosting)
  }

  if (
    STATIC_AUTHORIZED_ADMIN_EMAILS.includes(normalizedEmail) &&
    trimmedPass === STATIC_ADMIN_PASSCODE
  ) {
    return {
      success: true,
      email: normalizedEmail,
      token: 'rkf-spa-session',
    };
  }

  return {
    success: false,
    message: 'Invalid credentials. Please verify your administrator email and password.',
  };
}

export async function changeAdminPasswordServer(
  currentPassword: string,
  newPassword: string,
  bearerToken: string
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await response.json().catch(() => ({}));
    return {
      success: Boolean(response.ok && json.success),
      message: json.message || 'Unable to change administrator password.',
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Network error updating password.',
    };
  }
}

export async function fetchServerInquiries(
  bearerToken: string
): Promise<AdminInquiriesBundle | null> {
  if (!bearerToken.trim()) return null;
  try {
    const response = await fetch('/api/inquiries', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${bearerToken.trim()}` },
    });
    if (!response.ok) return null;
    const json = await response.json();
    if (!json.success) return null;
    return {
      childRegistrations: Array.isArray(json.childRegistrations) ? json.childRegistrations : [],
      adultMemberships: Array.isArray(json.adultMemberships) ? json.adultMemberships : [],
      contactMessages: Array.isArray(json.contactMessages) ? json.contactMessages : [],
      donorInquiries: Array.isArray(json.donorInquiries) ? json.donorInquiries : [],
      partnershipInquiries: Array.isArray(json.partnershipInquiries)
        ? json.partnershipInquiries
        : [],
    };
  } catch {
    return null;
  }
}

export async function publishSiteDataToGitHub(
  payload: SiteDataPayload,
  token: string
): Promise<{ success: boolean; message: string; commitUrl?: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return {
      success: false,
      message: 'Please enter your GitHub Sync Token first in Website Settings.',
    };
  }

  const { owner, repo, path } = GITHUB_SYNC_CONFIG;
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${cleanToken}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  try {
    let existingSha: string | undefined;
    const getRes = await fetch(apiUrl, { headers, cache: 'no-store' });

    if (getRes.ok) {
      const existingData = await getRes.json();
      existingSha = existingData.sha;
    } else if (getRes.status === 401) {
      return {
        success: false,
        message: 'GitHub rejected the token (401 Unauthorized). Verify your token is valid.',
      };
    } else if (getRes.status === 403) {
      return {
        success: false,
        message: 'Permission denied (403). Ensure the token has Contents Read & Write access.',
      };
    } else if (getRes.status !== 404) {
      const errBody = await getRes.json().catch(() => ({}));
      return {
        success: false,
        message: errBody.message || `GitHub lookup failed (${getRes.status}).`,
      };
    }

    const jsonString = JSON.stringify(payload, null, 2);
    const base64Content = utf8ToBase64(jsonString);

    const putBody: Record<string, string> = {
      message: `CMS Update: Publish Rusizi Kids Foundation live content (${new Date()
        .toISOString()
        .slice(0, 16)
        .replace('T', ' ')} UTC)`,
      content: base64Content,
    };
    if (existingSha) {
      putBody.sha = existingSha;
    }

    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(putBody),
    });

    if (!putRes.ok) {
      const errBody = await putRes.json().catch(() => ({}));
      if (putRes.status === 404) {
        return {
          success: false,
          message: `Repository ${owner}/${repo} not accessible. Confirm token permissions cover this repository.`,
        };
      }
      return {
        success: false,
        message: errBody.message || `GitHub publish failed (${putRes.status}).`,
      };
    }

    const result = await putRes.json();
    return {
      success: true,
      message:
        'Published live to GitHub! Every phone & computer worldwide will receive the update once Vercel rebuilds (~15s).',
      commitUrl: result?.commit?.html_url,
    };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error
          ? `Network error contacting GitHub: ${err.message}`
          : 'Network error contacting GitHub.',
    };
  }
}
