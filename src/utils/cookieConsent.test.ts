import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COOKIE_CONSENT_STORAGE_KEY,
  COOKIE_CONSENT_VERSION,
  COOKIE_INVENTORY,
  clearCookieConsent,
  hasAnalyticsConsent,
  parseConsentRecord,
  readCookieConsent,
  readCookieConsentRecord,
  writeCookieConsent,
} from './cookieConsent';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
  };
}

test('cookie consent defaults to pending and blocks analytics when unset or storage unavailable', () => {
  const storage = createMemoryStorage();
  assert.equal(readCookieConsent(storage), 'pending');
  assert.equal(hasAnalyticsConsent(storage), false);
  assert.equal(readCookieConsent(null), 'pending');
  assert.equal(hasAnalyticsConsent(null), false);
});

test('writeCookieConsent persists accepted and declined decisions cleanly', () => {
  const storage = createMemoryStorage();

  const accepted = writeCookieConsent('accepted', storage, () => '2026-12-14T00:00:00.000Z');
  assert.deepEqual(accepted, {
    status: 'accepted',
    analytics: true,
    updatedAt: '2026-12-14T00:00:00.000Z',
    version: COOKIE_CONSENT_VERSION,
  });
  assert.equal(readCookieConsent(storage), 'accepted');
  assert.equal(hasAnalyticsConsent(storage), true);
  assert.deepEqual(readCookieConsentRecord(storage), accepted);

  const declined = writeCookieConsent('declined', storage, () => '2026-12-14T00:05:00.000Z');
  assert.deepEqual(declined, {
    status: 'declined',
    analytics: false,
    updatedAt: '2026-12-14T00:05:00.000Z',
    version: COOKIE_CONSENT_VERSION,
  });
  assert.equal(readCookieConsent(storage), 'declined');
  assert.equal(hasAnalyticsConsent(storage), false);

  clearCookieConsent(storage);
  assert.equal(readCookieConsent(storage), 'pending');
  assert.equal(hasAnalyticsConsent(storage), false);
});

test('parseConsentRecord rejects malformed, stale-version, or tampered payloads', () => {
  assert.equal(parseConsentRecord(null), null);
  assert.equal(parseConsentRecord('not-json'), null);
  assert.equal(parseConsentRecord('{}'), null);
  assert.equal(
    parseConsentRecord(
      JSON.stringify({
        status: 'accepted',
        analytics: true,
        updatedAt: '2026-12-14T00:00:00.000Z',
        version: 999,
      })
    ),
    null
  );
  assert.equal(
    parseConsentRecord(
      JSON.stringify({
        status: 'unknown',
        analytics: true,
        updatedAt: '2026-12-14T00:00:00.000Z',
        version: COOKIE_CONSENT_VERSION,
      })
    ),
    null
  );

  // Declined status can never activate analytics even if raw boolean was edited
  const coerced = parseConsentRecord(
    JSON.stringify({
      status: 'declined',
      analytics: true,
      updatedAt: '2026-12-14T00:00:00.000Z',
      version: COOKIE_CONSENT_VERSION,
    })
  );
  assert.ok(coerced);
  assert.equal(coerced.status, 'declined');
  assert.equal(coerced.analytics, false);
});

test('COOKIE_INVENTORY documents essential storage and opt-in Google Analytics with zero ad trackers', () => {
  assert.ok(COOKIE_INVENTORY.length >= 2);
  assert.ok(COOKIE_INVENTORY.some((item) => item.name === COOKIE_CONSENT_STORAGE_KEY && item.category === 'Essential'));
  assert.ok(COOKIE_INVENTORY.some((item) => item.id === 'google-analytics' && item.category === 'Analytics (Opt-In)'));
  assert.ok(COOKIE_INVENTORY.every((item) => item.isAdvertisingOrRemarketing === false));
});
