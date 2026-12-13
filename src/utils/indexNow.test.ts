import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildIndexNowPayload,
  DEFAULT_INDEXNOW_API_KEY,
  describeIndexNowStatus,
  getCanonicalIndexNowUrls,
  getIndexNowKey,
  getIndexNowKeyLocation,
  INDEXNOW_API_ENDPOINT,
  INDEXNOW_HOST,
  INDEXNOW_KEY,
  INDEXNOW_KEY_FILENAME,
  INDEXNOW_KEY_LOCATION,
  normalizeIndexNowUrl,
  submitToIndexNow,
  verifyIndexNowAdminAuth,
} from './indexNow';
import { INDEXABLE_CANONICAL_SITEMAP_ROUTES } from '../data/seoRoutesRegistry';

test('IndexNow verification key file matches eea65bbeb9624deda5ad030d24b70ed8 and follows protocol format', () => {
  assert.equal(DEFAULT_INDEXNOW_API_KEY, 'eea65bbeb9624deda5ad030d24b70ed8');
  assert.equal(INDEXNOW_KEY, 'eea65bbeb9624deda5ad030d24b70ed8');
  assert.match(INDEXNOW_KEY, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal(INDEXNOW_KEY_FILENAME, 'eea65bbeb9624deda5ad030d24b70ed8.txt');
  assert.equal(INDEXNOW_KEY_LOCATION, 'https://www.legalbates.com/eea65bbeb9624deda5ad030d24b70ed8.txt');
  assert.equal(INDEXNOW_API_ENDPOINT, 'https://api.indexnow.org/IndexNow');

  const keyPath = path.resolve(process.cwd(), 'public', INDEXNOW_KEY_FILENAME);
  assert.equal(fs.existsSync(keyPath), true, `Expected ${INDEXNOW_KEY_FILENAME} in public/`);
  const fileContents = fs.readFileSync(keyPath, 'utf-8');
  assert.equal(fileContents, INDEXNOW_KEY);
});

test('getIndexNowKey reads INDEXNOW_API_KEY from env with eea65bbeb9624deda5ad030d24b70ed8 fallback', () => {
  const prev = process.env.INDEXNOW_API_KEY;
  try {
    delete process.env.INDEXNOW_API_KEY;
    assert.equal(getIndexNowKey(), 'eea65bbeb9624deda5ad030d24b70ed8');
    assert.equal(
      getIndexNowKeyLocation(),
      'https://www.legalbates.com/eea65bbeb9624deda5ad030d24b70ed8.txt'
    );

    process.env.INDEXNOW_API_KEY = 'customtestkey1234567890abcdef1234';
    assert.equal(getIndexNowKey(), 'customtestkey1234567890abcdef1234');
    assert.equal(
      getIndexNowKeyLocation(),
      'https://www.legalbates.com/customtestkey1234567890abcdef1234.txt'
    );
  } finally {
    if (prev === undefined) {
      delete process.env.INDEXNOW_API_KEY;
    } else {
      process.env.INDEXNOW_API_KEY = prev;
    }
  }
});

test('normalizeIndexNowUrl and buildIndexNowPayload normalize relative paths and reject unallowed hosts', () => {
  assert.equal(normalizeIndexNowUrl('/'), 'https://www.legalbates.com/');
  assert.equal(normalizeIndexNowUrl('/url1'), 'https://www.legalbates.com/url1');
  assert.equal(normalizeIndexNowUrl('url2/'), 'https://www.legalbates.com/url2');
  assert.equal(
    normalizeIndexNowUrl('http://www.legalbates.com/bates-stamp-pdf/'),
    'https://www.legalbates.com/bates-stamp-pdf'
  );
  assert.equal(normalizeIndexNowUrl('https://evil.example.com/phishing'), null);
  assert.equal(normalizeIndexNowUrl('//evil.example.com/phishing'), null);
  assert.equal(normalizeIndexNowUrl('javascript:alert(1)'), null);

  const payload = buildIndexNowPayload();
  assert.equal(payload.host, INDEXNOW_HOST);
  assert.equal(payload.key, INDEXNOW_KEY);
  assert.equal(payload.keyLocation, INDEXNOW_KEY_LOCATION);
  assert.equal(payload.urlList.length, INDEXABLE_CANONICAL_SITEMAP_ROUTES.length);
  assert.ok(payload.urlList.includes('https://www.legalbates.com/'));
  assert.ok(payload.urlList.includes('https://www.legalbates.com/bates-stamp-pdf'));
  assert.ok(payload.urlList.includes('https://www.legalbates.com/terms'));

  const subset = buildIndexNowPayload([
    '/',
    '/url1',
    'https://evil.example.com/phishing',
    'https://www.legalbates.com/redact-pdf',
  ]);
  assert.deepEqual(subset.urlList, [
    'https://www.legalbates.com/',
    'https://www.legalbates.com/url1',
    'https://www.legalbates.com/redact-pdf',
  ]);

  assert.throws(() => buildIndexNowPayload(['https://evil.example.com/only-external']), /No valid canonical/);
});

test('submitToIndexNow sends valid POST JSON payload and handles 200/202/400/403/422/429 & network failures gracefully', async () => {
  let capturedUrl = '';
  let capturedBody = '';
  let capturedMethod = '';
  let capturedHeaders: Record<string, string> = {};

  const logs: string[] = [];
  const mockLogger = {
    info: (msg: string) => logs.push(msg),
    warn: (msg: string) => logs.push(msg),
    error: (msg: string) => logs.push(msg),
  };

  const mockFetchOk = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedMethod = init?.method || '';
    capturedBody = String(init?.body || '');
    capturedHeaders = (init?.headers as Record<string, string>) || {};
    return new Response('', { status: 202, statusText: 'Accepted' });
  }) as typeof fetch;

  const result = await submitToIndexNow(['/bates-stamp-pdf', 'https://www.legalbates.com/redact-pdf'], {
    fetchImpl: mockFetchOk,
    logger: mockLogger,
  });
  assert.equal(result.ok, true);
  assert.equal(result.status, 202);
  assert.equal(result.submittedCount, 2);
  assert.equal(capturedUrl, INDEXNOW_API_ENDPOINT);
  assert.equal(capturedMethod, 'POST');
  assert.equal(capturedHeaders['Content-Type'], 'application/json; charset=utf-8');
  const parsed = JSON.parse(capturedBody);
  assert.equal(parsed.host, INDEXNOW_HOST);
  assert.equal(parsed.key, INDEXNOW_KEY);
  assert.equal(parsed.keyLocation, INDEXNOW_KEY_LOCATION);
  assert.deepEqual(parsed.urlList, [
    'https://www.legalbates.com/bates-stamp-pdf',
    'https://www.legalbates.com/redact-pdf',
  ]);

  const statusCases: Array<[number, string]> = [
    [400, 'Bad Request — Invalid format.'],
    [403, 'Forbidden — Key not valid or key file not matching.'],
    [422, 'Unprocessable Entity — URLs do not belong to www.legalbates.com or key schema mismatch.'],
    [429, 'Too Many Requests — Rate limited / potential spam.'],
  ];

  for (const [statusCode, expectedMsg] of statusCases) {
    assert.equal(describeIndexNowStatus(statusCode), expectedMsg);
    const errRes = await submitToIndexNow(['/bates-stamp-pdf'], {
      fetchImpl: (async () => new Response('', { status: statusCode })) as typeof fetch,
      logger: mockLogger,
    });
    assert.equal(errRes.ok, false);
    assert.equal(errRes.status, statusCode);
    assert.ok(logs.some((entry) => entry.includes(expectedMsg)));
  }

  const netFail = await submitToIndexNow(['/bates-stamp-pdf'], {
    fetchImpl: (async () => {
      throw new Error('ECONNREFUSED');
    }) as typeof fetch,
    logger: mockLogger,
  });
  assert.equal(netFail.ok, false);
  assert.equal(netFail.status, 0);
  assert.match(netFail.message, /ECONNREFUSED/);

  const allDefaults = await submitToIndexNow(undefined, mockFetchOk);
  assert.equal(allDefaults.submittedCount, getCanonicalIndexNowUrls().length);
});

test('verifyIndexNowAdminAuth checks INDEXNOW_ADMIN_SECRET securely', () => {
  const prevSecret = process.env.INDEXNOW_ADMIN_SECRET;
  const prevLegacy = process.env.INDEXNOW_SUBMIT_TOKEN;
  try {
    delete process.env.INDEXNOW_ADMIN_SECRET;
    delete process.env.INDEXNOW_SUBMIT_TOKEN;
    assert.deepEqual(verifyIndexNowAdminAuth('Bearer anything'), {
      configured: false,
      authorized: false,
    });

    process.env.INDEXNOW_ADMIN_SECRET = 'super-secret-admin-token-999';
    assert.deepEqual(verifyIndexNowAdminAuth(undefined), {
      configured: true,
      authorized: false,
    });
    assert.deepEqual(verifyIndexNowAdminAuth('Bearer wrong-token'), {
      configured: true,
      authorized: false,
    });
    assert.deepEqual(verifyIndexNowAdminAuth('Bearer super-secret-admin-token-999'), {
      configured: true,
      authorized: true,
    });
  } finally {
    if (prevSecret === undefined) delete process.env.INDEXNOW_ADMIN_SECRET;
    else process.env.INDEXNOW_ADMIN_SECRET = prevSecret;
    if (prevLegacy === undefined) delete process.env.INDEXNOW_SUBMIT_TOKEN;
    else process.env.INDEXNOW_SUBMIT_TOKEN = prevLegacy;
  }
});
