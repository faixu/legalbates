import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  buildIndexNowBody,
  extractIndexNowUrlsFromSitemap,
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  loadSiteUrlList,
  shouldSubmitIndexNow,
  SITE_HOST,
  submitIndexNow,
} from '../../scripts/submit-indexnow.mjs';

test('public/3f444b0ab88046d5921eb5e25cdb37be.txt contains exact 32-byte UTF-8 key with no extra spaces or newlines', () => {
  const keyFilePath = path.resolve(process.cwd(), 'public', '3f444b0ab88046d5921eb5e25cdb37be.txt');
  assert.equal(fs.existsSync(keyFilePath), true);
  const rawBuffer = fs.readFileSync(keyFilePath);
  assert.equal(rawBuffer.toString('utf-8'), '3f444b0ab88046d5921eb5e25cdb37be');
  assert.equal(rawBuffer.byteLength, 32);
});

test('shouldSubmitIndexNow runs only when VERCEL_ENV=production or --force is passed', () => {
  assert.equal(shouldSubmitIndexNow({}, []).shouldRun, false);
  assert.equal(shouldSubmitIndexNow({ VERCEL_ENV: 'preview' }, []).shouldRun, false);
  assert.equal(shouldSubmitIndexNow({ VERCEL_ENV: 'development' }, []).shouldRun, false);
  assert.equal(shouldSubmitIndexNow({ VERCEL_ENV: 'production' }, []).shouldRun, true);
  assert.equal(shouldSubmitIndexNow({ VERCEL_ENV: 'preview' }, ['--force']).shouldRun, true);
  assert.equal(shouldSubmitIndexNow({}, ['--force']).shouldRun, true);
});

test('loadSiteUrlList and buildIndexNowBody include all main site routes for www.legalbates.com', () => {
  const urls = loadSiteUrlList(process.cwd());
  assert.ok(urls.length >= 25, `Expected main site routes, got ${urls.length}`);
  assert.equal(urls[0], 'https://www.legalbates.com/');
  assert.ok(urls.includes('https://www.legalbates.com/bates-stamp-pdf'));
  assert.ok(urls.includes('https://www.legalbates.com/redact-pdf'));
  assert.ok(urls.includes('https://www.legalbates.com/exhibit-sticker-pdf'));
  assert.ok(urls.includes('https://www.legalbates.com/guides'));

  const extracted = extractIndexNowUrlsFromSitemap(
    '<urlset><url><loc>https://www.legalbates.com/bates-numbering</loc></url></urlset>'
  );
  assert.deepEqual(extracted, [
    'https://www.legalbates.com/',
    'https://www.legalbates.com/bates-numbering',
  ]);

  const body = buildIndexNowBody(urls);
  assert.equal(body.host, SITE_HOST);
  assert.equal(body.host, 'www.legalbates.com');
  assert.equal(body.key, INDEXNOW_KEY);
  assert.equal(body.key, '3f444b0ab88046d5921eb5e25cdb37be');
  assert.equal(body.keyLocation, INDEXNOW_KEY_LOCATION);
  assert.equal(
    body.keyLocation,
    'https://www.legalbates.com/3f444b0ab88046d5921eb5e25cdb37be.txt'
  );
  assert.deepEqual(body.urlList, urls);
});

test('submitIndexNow posts JSON payload on production/--force and always returns exitCode 0 even on failures', async () => {
  const logs: string[] = [];
  const errors: string[] = [];
  const mockLogger = {
    log: (msg: string) => logs.push(msg),
    error: (msg: string) => errors.push(msg),
  };

  let capturedUrl = '';
  let capturedMethod = '';
  let capturedContentType = '';
  let capturedJson: Record<string, unknown> = {};

  const okRes = await submitIndexNow({
    env: { VERCEL_ENV: 'production' },
    argv: [],
    logger: mockLogger,
    fetchImpl: (async (url: string, init?: RequestInit) => {
      capturedUrl = url;
      capturedMethod = init?.method || '';
      capturedContentType =
        (init?.headers as Record<string, string>)?.['Content-Type'] || '';
      capturedJson = JSON.parse(String(init?.body || '{}'));
      return new Response('', { status: 202 });
    }) as typeof fetch,
  });

  assert.equal(okRes.skipped, false);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.status, 202);
  assert.equal(okRes.exitCode, 0);
  assert.equal(capturedUrl, INDEXNOW_ENDPOINT);
  assert.equal(capturedMethod, 'POST');
  assert.equal(capturedContentType, 'application/json; charset=utf-8');
  assert.equal(capturedJson.host, 'www.legalbates.com');
  assert.equal(capturedJson.key, '3f444b0ab88046d5921eb5e25cdb37be');
  assert.equal(
    capturedJson.keyLocation,
    'https://www.legalbates.com/3f444b0ab88046d5921eb5e25cdb37be.txt'
  );
  assert.ok(Array.isArray(capturedJson.urlList) && capturedJson.urlList.length >= 25);
  assert.ok(logs.some((line) => line.includes('HTTP status: 202')));

  const httpErrRes = await submitIndexNow({
    env: {},
    argv: ['--force'],
    logger: mockLogger,
    fetchImpl: (async () => new Response('Temporary outage', { status: 503 })) as typeof fetch,
  });
  assert.equal(httpErrRes.ok, false);
  assert.equal(httpErrRes.status, 503);
  assert.equal(httpErrRes.exitCode, 0);
  assert.ok(logs.some((line) => line.includes('HTTP status: 503')));

  const netErrRes = await submitIndexNow({
    env: { VERCEL_ENV: 'production' },
    argv: [],
    logger: mockLogger,
    fetchImpl: (async () => {
      throw new Error('ENOTFOUND api.indexnow.org');
    }) as typeof fetch,
  });
  assert.equal(netErrRes.ok, false);
  assert.equal(netErrRes.status, 0);
  assert.equal(netErrRes.exitCode, 0);
  assert.ok(errors.some((line) => line.includes('ENOTFOUND api.indexnow.org')));
});

test('CLI execution skips preview deploys cleanly with exit code 0 and package.json scripts match spec', () => {
  const proc = spawnSync(process.execPath, ['scripts/submit-indexnow.mjs'], {
    cwd: process.cwd(),
    env: { ...process.env, VERCEL_ENV: 'preview' },
    encoding: 'utf-8',
  });
  assert.equal(proc.status, 0);
  assert.match(proc.stdout, /Skipping submission \(VERCEL_ENV=preview/);

  const pkg = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8')
  ) as { scripts?: Record<string, string> };
  assert.equal(pkg.scripts?.['submit:indexnow'], 'node scripts/submit-indexnow.mjs --force');
  assert.equal(pkg.scripts?.postbuild, 'node scripts/submit-indexnow.mjs');
});
