/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * IndexNow client, URL normalizer, and payload builder for notifying Bing,
 * Yandex, Naver, Seznam, and Yep whenever LegalBates URLs are created,
 * updated, or deleted.
 */

import crypto from 'node:crypto';
import { INDEXABLE_CANONICAL_SITEMAP_ROUTES } from '../data/seoRoutesRegistry';

export const INDEXNOW_HOST = 'www.legalbates.com';
export const DEFAULT_INDEXNOW_API_KEY = 'eea65bbeb9624deda5ad030d24b70ed8';
export const INDEXNOW_API_ENDPOINT = 'https://api.indexnow.org/IndexNow';
export const INDEXNOW_MAX_URLS_PER_BATCH = 10_000;

export function getIndexNowKey(): string {
  const envKey =
    typeof process !== 'undefined' && process.env?.INDEXNOW_API_KEY
      ? process.env.INDEXNOW_API_KEY.trim()
      : '';
  return envKey || DEFAULT_INDEXNOW_API_KEY;
}

export const INDEXNOW_KEY = getIndexNowKey();
export const INDEXNOW_KEY_FILENAME = `${INDEXNOW_KEY}.txt`;
export const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY_FILENAME}`;

export function getIndexNowKeyLocation(key: string = getIndexNowKey()): string {
  return `https://${INDEXNOW_HOST}/${key}.txt`;
}

export interface IndexNowPayload {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
}

export interface IndexNowSubmitResult {
  ok: boolean;
  status: number;
  submittedCount: number;
  endpoint: string;
  message: string;
  urlList: string[];
}

export interface IndexNowSubmitOptions {
  fetchImpl?: typeof fetch;
  logger?: Pick<Console, 'info' | 'warn' | 'error'>;
  timeoutMs?: number;
}

export function describeIndexNowStatus(status: number): string {
  switch (status) {
    case 200:
    case 202:
      return 'Successful URL submission.';
    case 400:
      return 'Bad Request — Invalid format.';
    case 403:
      return 'Forbidden — Key not valid or key file not matching.';
    case 422:
      return 'Unprocessable Entity — URLs do not belong to www.legalbates.com or key schema mismatch.';
    case 429:
      return 'Too Many Requests — Rate limited / potential spam.';
    default:
      return status > 0
        ? `Unexpected HTTP status ${status} from IndexNow.`
        : 'Network error — IndexNow endpoint unreachable.';
  }
}

export function normalizeIndexNowUrl(rawInput: string): string | null {
  if (typeof rawInput !== 'string') {
    return null;
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return null;
  }

  // Block protocol-relative external redirects (//evil.com) and non-HTTP(S) schemes
  if (trimmed.startsWith('//')) {
    return null;
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  let parsed: URL;
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      parsed = new URL(trimmed);
    } else {
      const relativePath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
      parsed = new URL(relativePath, `https://${INDEXNOW_HOST}`);
    }
  } catch {
    return null;
  }

  if (parsed.hostname.toLowerCase() !== INDEXNOW_HOST) {
    return null;
  }

  parsed.protocol = 'https:';
  parsed.hash = '';
  if (parsed.pathname.length > 1) {
    parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  }

  return parsed.toString();
}

export function getCanonicalIndexNowUrls(): string[] {
  return Array.from(new Set(INDEXABLE_CANONICAL_SITEMAP_ROUTES)).map((route) =>
    route === '/' ? `https://${INDEXNOW_HOST}/` : `https://${INDEXNOW_HOST}${route}`
  );
}

export function normalizeIndexNowUrlList(candidateUrls?: string[]): string[] {
  const canonicalUrls = getCanonicalIndexNowUrls();
  if (!candidateUrls || candidateUrls.length === 0) {
    return canonicalUrls;
  }

  const normalized: string[] = [];
  const seen = new Set<string>();
  for (const candidate of candidateUrls) {
    const resolved = normalizeIndexNowUrl(candidate);
    if (resolved && !seen.has(resolved)) {
      seen.add(resolved);
      normalized.push(resolved);
    }
  }

  if (normalized.length === 0) {
    throw new Error('No valid canonical LegalBates URLs provided for IndexNow submission.');
  }

  return normalized;
}

export function buildIndexNowPayload(
  candidateUrls?: string[],
  keyOverride?: string
): IndexNowPayload {
  const key = (keyOverride || getIndexNowKey()).trim() || DEFAULT_INDEXNOW_API_KEY;
  const urlList = normalizeIndexNowUrlList(candidateUrls).slice(0, INDEXNOW_MAX_URLS_PER_BATCH);

  return {
    host: INDEXNOW_HOST,
    key,
    keyLocation: getIndexNowKeyLocation(key),
    urlList,
  };
}

export async function submitToIndexNow(
  urls?: string[],
  optionsOrFetch: IndexNowSubmitOptions | typeof fetch = {}
): Promise<IndexNowSubmitResult> {
  const options: IndexNowSubmitOptions =
    typeof optionsOrFetch === 'function' ? { fetchImpl: optionsOrFetch } : optionsOrFetch;
  const fetchImpl = options.fetchImpl ?? fetch;
  const logger = options.logger ?? console;
  const timeoutMs = options.timeoutMs ?? 10_000;

  const allUrls = normalizeIndexNowUrlList(urls);
  const key = getIndexNowKey();
  const keyLocation = getIndexNowKeyLocation(key);

  const chunks: string[][] = [];
  for (let i = 0; i < allUrls.length; i += INDEXNOW_MAX_URLS_PER_BATCH) {
    chunks.push(allUrls.slice(i, i + INDEXNOW_MAX_URLS_PER_BATCH));
  }

  let finalResult: IndexNowSubmitResult = {
    ok: true,
    status: 200,
    submittedCount: 0,
    endpoint: INDEXNOW_API_ENDPOINT,
    message: 'Successful URL submission.',
    urlList: allUrls,
  };

  for (const chunk of chunks) {
    const payload: IndexNowPayload = {
      host: INDEXNOW_HOST,
      key,
      keyLocation,
      urlList: chunk,
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(INDEXNOW_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const bodyText = await response.text().catch(() => '');
      const statusText = describeIndexNowStatus(response.status);

      if (response.status === 200 || response.status === 202) {
        logger.info(
          `[IndexNow] ${response.status} — Submitted ${chunk.length} URL(s) to ${INDEXNOW_API_ENDPOINT} (${INDEXNOW_HOST}).`
        );
        finalResult = {
          ok: true,
          status: response.status,
          submittedCount: finalResult.submittedCount + chunk.length,
          endpoint: INDEXNOW_API_ENDPOINT,
          message: bodyText || statusText,
          urlList: allUrls,
        };
      } else {
        logger.warn(`[IndexNow] HTTP ${response.status}: ${statusText}`);
        return {
          ok: false,
          status: response.status,
          submittedCount: finalResult.submittedCount,
          endpoint: INDEXNOW_API_ENDPOINT,
          message: bodyText ? `${statusText} (${bodyText})` : statusText,
          urlList: allUrls,
        };
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      logger.error(`[IndexNow] Submission failed without blocking app execution: ${errMsg}`);
      return {
        ok: false,
        status: 0,
        submittedCount: finalResult.submittedCount,
        endpoint: INDEXNOW_API_ENDPOINT,
        message: `Network error — ${errMsg}`,
        urlList: allUrls,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return finalResult;
}

export const submitIndexNowBatch = submitToIndexNow;

/**
 * Non-blocking fire-and-forget helper so user requests, publishing flows,
 * or server startup never block or fail when IndexNow is unreachable.
 */
export function notifyIndexNowAsync(
  urls?: string[],
  options: IndexNowSubmitOptions = {}
): void {
  const logger = options.logger ?? console;
  queueMicrotask(() => {
    void submitToIndexNow(urls, options).catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      logger.warn(`[IndexNow] Async submission skipped: ${msg}`);
    });
  });
}

export function verifyIndexNowAdminAuth(authHeader: string | undefined): {
  configured: boolean;
  authorized: boolean;
} {
  const configuredSecret = (
    process.env.INDEXNOW_ADMIN_SECRET ||
    process.env.INDEXNOW_SUBMIT_TOKEN ||
    ''
  ).trim();

  if (!configuredSecret || configuredSecret === 'MY_INDEXNOW_SUBMIT_TOKEN') {
    return { configured: false, authorized: false };
  }

  const rawHeader = typeof authHeader === 'string' ? authHeader : '';
  const providedToken = rawHeader.startsWith('Bearer ') ? rawHeader.slice(7).trim() : '';
  const expectedBuf = Buffer.from(configuredSecret, 'utf8');
  const providedBuf = Buffer.from(providedToken, 'utf8');

  if (
    expectedBuf.length === 0 ||
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { configured: true, authorized: false };
  }

  return { configured: true, authorized: true };
}
