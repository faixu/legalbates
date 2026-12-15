export type ConsentDecision = 'pending' | 'accepted' | 'declined';

export interface CookieConsentRecord {
  status: Exclude<ConsentDecision, 'pending'>;
  analytics: boolean;
  updatedAt: string;
  version: number;
}

export interface CookieInventoryItem {
  id: string;
  name: string;
  category: 'Essential' | 'Analytics (Opt-In)';
  storageType: string;
  retention: string;
  purpose: string;
  isAdvertisingOrRemarketing: false;
}

export const COOKIE_CONSENT_STORAGE_KEY = 'legalbates_cookie_consent_v1';
export const COOKIE_CONSENT_VERSION = 1;
export const COOKIE_CONSENT_EVENT = 'legalbates:consent-changed';
export const GTM_CONTAINER_ID = 'GTM-TQ8VX382';

export const COOKIE_INVENTORY: readonly CookieInventoryItem[] = [
  {
    id: 'consent-preference',
    name: COOKIE_CONSENT_STORAGE_KEY,
    category: 'Essential',
    storageType: 'First-party localStorage',
    retention: 'Until cleared',
    purpose:
      'Stores your cookie consent preference so LegalBates remembers whether to enable or block Google Analytics on future visits.',
    isAdvertisingOrRemarketing: false,
  },
  {
    id: 'pwa-static-cache',
    name: 'Workbox static asset cache',
    category: 'Essential',
    storageType: 'First-party Cache Storage',
    retention: 'Automatic refresh',
    purpose:
      'Caches static interface scripts, stylesheets, and icons for fast repeat loads and offline Airplane Mode execution. Never stores your PDFs.',
    isAdvertisingOrRemarketing: false,
  },
  {
    id: 'google-analytics',
    name: '_ga, _ga_* (Google Analytics via GTM)',
    category: 'Analytics (Opt-In)',
    storageType: 'First-party analytics cookies',
    retention: 'Up to 2 years',
    purpose:
      'Measures aggregate site traffic and page performance. Fires only after you click Accept. Advertising and remarketing signals remain disabled.',
    isAdvertisingOrRemarketing: false,
  },
] as const;

type StorageReader = Pick<Storage, 'getItem'>;
type StorageWriter = Pick<Storage, 'setItem'>;
type StorageRemover = Pick<Storage, 'removeItem'>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __legalbatesLoadAnalytics?: () => void;
    [key: string]: unknown;
  }
}

export function parseConsentRecord(raw: string | null | undefined): CookieConsentRecord | null {
  if (!raw || typeof raw !== 'string') {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const candidate = parsed as Partial<CookieConsentRecord>;
    if (candidate.version !== COOKIE_CONSENT_VERSION) {
      return null;
    }
    if (candidate.status !== 'accepted' && candidate.status !== 'declined') {
      return null;
    }
    if (typeof candidate.analytics !== 'boolean') {
      return null;
    }
    if (typeof candidate.updatedAt !== 'string' || !candidate.updatedAt) {
      return null;
    }

    return {
      status: candidate.status,
      analytics: candidate.status === 'accepted' && candidate.analytics,
      updatedAt: candidate.updatedAt,
      version: COOKIE_CONSENT_VERSION,
    };
  } catch {
    return null;
  }
}

function getSafeBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readCookieConsentRecord(storage?: StorageReader | null): CookieConsentRecord | null {
  const target = storage === undefined ? getSafeBrowserStorage() : storage;
  if (!target) {
    return null;
  }

  try {
    return parseConsentRecord(target.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function readCookieConsent(storage?: StorageReader | null): ConsentDecision {
  const record = readCookieConsentRecord(storage);
  return record ? record.status : 'pending';
}

export function hasAnalyticsConsent(storage?: StorageReader | null): boolean {
  const record = readCookieConsentRecord(storage);
  return Boolean(record && record.status === 'accepted' && record.analytics);
}

export function writeCookieConsent(
  decision: Exclude<ConsentDecision, 'pending'>,
  storage?: StorageWriter | null,
  now: () => string = () => new Date().toISOString()
): CookieConsentRecord {
  const record: CookieConsentRecord = {
    status: decision,
    analytics: decision === 'accepted',
    updatedAt: now(),
    version: COOKIE_CONSENT_VERSION,
  };

  const target = storage === undefined ? getSafeBrowserStorage() : storage;
  if (target) {
    try {
      target.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore quota/private-mode storage write failures gracefully.
    }
  }

  return record;
}

export function clearCookieConsent(storage?: StorageRemover | null): void {
  const target = storage === undefined ? getSafeBrowserStorage() : storage;
  if (!target) {
    return;
  }
  try {
    target.removeItem(COOKIE_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors in restricted browser modes.
  }
}

function clearGoogleAnalyticsCookies(): void {
  if (typeof document === 'undefined' || !document.cookie) {
    return;
  }

  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const hostParts = host.split('.');
  const candidateDomains = new Set<string>(['']);
  if (host) {
    candidateDomains.add(host);
    candidateDomains.add(`.${host}`);
    if (hostParts.length >= 2) {
      const rootDomain = hostParts.slice(-2).join('.');
      candidateDomains.add(rootDomain);
      candidateDomains.add(`.${rootDomain}`);
    }
  }

  const cookieNames = document.cookie
    .split(';')
    .map((entry) => entry.trim().split('=')[0])
    .filter((name) => name === '_ga' || name === '_gid' || name === '_gat' || name.startsWith('_ga_'));

  for (const name of cookieNames) {
    for (const domain of candidateDomains) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}; SameSite=Lax`;
    }
  }
}

export function applyCookieConsentDecision(
  decision: Exclude<ConsentDecision, 'pending'>
): CookieConsentRecord {
  const record = writeCookieConsent(decision);

  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
      window.gtag = function gtagFallback() {
        window.dataLayer?.push(arguments);
      };
    }

    if (decision === 'accepted') {
      window[`ga-disable-${GTM_CONTAINER_ID}`] = false;
      window.gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      if (typeof window.__legalbatesLoadAnalytics === 'function') {
        window.__legalbatesLoadAnalytics();
      }
    } else {
      window[`ga-disable-${GTM_CONTAINER_ID}`] = true;
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
      clearGoogleAnalyticsCookies();
    }

    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, {
        detail: record,
      })
    );
  }

  return record;
}
