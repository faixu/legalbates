import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/IndexNow';
export const SITE_HOST = 'www.legalbates.com';
export const INDEXNOW_KEY = '3f444b0ab88046d5921eb5e25cdb37be';
export const INDEXNOW_KEY_LOCATION = `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_MAX_URLS = 10_000;

const FALLBACK_MAIN_URLS = [
  'https://www.legalbates.com/',
  'https://www.legalbates.com/bates-stamp-pdf',
  'https://www.legalbates.com/bates-numbering',
  'https://www.legalbates.com/redact-pdf',
  'https://www.legalbates.com/redact-text-in-pdf',
  'https://www.legalbates.com/strip-pdf-metadata',
  'https://www.legalbates.com/sanitize-pdf-metadata',
  'https://www.legalbates.com/exhibit-sticker-pdf',
  'https://www.legalbates.com/merge-court-exhibits',
  'https://www.legalbates.com/split-discovery-pdf',
  'https://www.legalbates.com/privilege-watermark-pdf',
  'https://www.legalbates.com/normalize-pdf-margins',
  'https://www.legalbates.com/evidence-photo-prep',
  'https://www.legalbates.com/tools/redact-medical-records-pdf',
  'https://www.legalbates.com/free-pdf-redaction-tool',
  'https://www.legalbates.com/bates-numbering-software',
  'https://www.legalbates.com/court-exhibits',
  'https://www.legalbates.com/discovery-productions',
  'https://www.legalbates.com/redact-ssn-pii',
  'https://www.legalbates.com/confidential-stamps',
  'https://www.legalbates.com/financial-redaction',
  'https://www.legalbates.com/repair-pdf',
  'https://www.legalbates.com/guides',
  'https://www.legalbates.com/compare/all-tools',
  'https://www.legalbates.com/research/state-of-client-side-pdf-security-2026',
  'https://www.legalbates.com/about',
  'https://www.legalbates.com/privacy',
  'https://www.legalbates.com/terms',
  'https://www.legalbates.com/contact',
  'https://www.legalbates.com/sitemap',
];

/**
 * Only submit during Vercel production deploys or when --force is passed.
 */
export function shouldSubmitIndexNow(
  env = process.env,
  argv = process.argv.slice(2)
) {
  const isForce = argv.includes('--force');
  const isVercelProduction = env?.VERCEL_ENV === 'production';
  return {
    shouldRun: isVercelProduction || isForce,
    isForce,
    isVercelProduction,
  };
}

/**
 * Extracts canonical https://www.legalbates.com URLs from sitemap.xml content.
 */
export function extractIndexNowUrlsFromSitemap(xmlContent) {
  if (typeof xmlContent !== 'string' || !xmlContent.trim()) {
    return [];
  }

  const urls = [];
  const seen = new Set();
  const locRegex = /<loc>\s*(https:\/\/www\.legalbates\.com[^<\s]*)\s*<\/loc>/gi;
  let match;
  while ((match = locRegex.exec(xmlContent)) !== null) {
    const url = match[1].trim();
    if (url && !seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }

  const rootUrl = `https://${SITE_HOST}/`;
  if (urls.length > 0 && !seen.has(rootUrl)) {
    urls.unshift(rootUrl);
  }

  return urls.slice(0, INDEXNOW_MAX_URLS);
}

/**
 * Reads all main site URLs from dist/sitemap.xml or public/sitemap.xml, falling
 * back to the core canonical routes if neither sitemap file is available.
 */
export function loadSiteUrlList(rootDir) {
  const resolvedRoot =
    rootDir || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

  const candidateSitemaps = [
    path.join(resolvedRoot, 'dist', 'sitemap.xml'),
    path.join(resolvedRoot, 'public', 'sitemap.xml'),
  ];

  for (const sitemapPath of candidateSitemaps) {
    try {
      if (fs.existsSync(sitemapPath)) {
        const xml = fs.readFileSync(sitemapPath, 'utf-8');
        const extracted = extractIndexNowUrlsFromSitemap(xml);
        if (extracted.length > 0) {
          return extracted;
        }
      }
    } catch {
      // Fall through to next candidate or fallback list
    }
  }

  return [...FALLBACK_MAIN_URLS];
}

export function buildIndexNowBody(urlList) {
  return {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList: Array.isArray(urlList) && urlList.length > 0 ? urlList : [...FALLBACK_MAIN_URLS],
  };
}

export async function submitIndexNow(options = {}) {
  const env = options.env ?? process.env;
  const argv = options.argv ?? process.argv.slice(2);
  const fetchImpl = options.fetchImpl ?? fetch;
  const logger = options.logger ?? console;
  const timeoutMs = options.timeoutMs ?? 10_000;

  const { shouldRun, isForce } = shouldSubmitIndexNow(env, argv);
  if (!shouldRun) {
    const currentEnv = env?.VERCEL_ENV || 'local';
    logger.log(
      `[IndexNow] Skipping submission (VERCEL_ENV=${currentEnv}, --force not passed).`
    );
    return { skipped: true, ok: true, status: 0, submittedCount: 0, exitCode: 0 };
  }

  const urlList = options.urlList ?? loadSiteUrlList(options.rootDir);
  const payload = buildIndexNowBody(urlList);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    logger.log(
      `[IndexNow] Submitting ${payload.urlList.length} URL(s) for ${payload.host} (${isForce ? 'forced' : 'production'})...`
    );
    const response = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const bodyText = await response.text().catch(() => '');
    const ok = response.status >= 200 && response.status < 300;
    logger.log(
      `[IndexNow] HTTP status: ${response.status}${bodyText ? ` — ${bodyText.slice(0, 200)}` : ''}`
    );

    return {
      skipped: false,
      ok,
      status: response.status,
      submittedCount: payload.urlList.length,
      exitCode: 0,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error(`[IndexNow] Request failed (ignored so build succeeds): ${message}`);
    return {
      skipped: false,
      ok: false,
      status: 0,
      submittedCount: payload.urlList.length,
      exitCode: 0,
      error: message,
    };
  } finally {
    clearTimeout(timer);
  }
}

const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  submitIndexNow()
    .then(() => {
      process.exitCode = 0;
    })
    .catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[IndexNow] Unexpected error (exiting 0): ${message}`);
      process.exitCode = 0;
    });
}
