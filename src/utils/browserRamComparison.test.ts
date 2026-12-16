import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BROWSER_RAM_BOTTOM_LINKS,
  BROWSER_RAM_COMPARISON_ROWS,
  BROWSER_RAM_EYEBROW,
  BROWSER_RAM_TITLE,
  BROWSER_RAM_VALUE_CARDS,
} from '../data/browserRamComparison';
import { ALL_PUBLISHED_SITEMAP_ROUTES } from '../data/seoRoutesRegistry';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

test('Browser-RAM editorial section defines exact header, 3 core value cards, 4 comparison rows, and valid published routes', () => {
  assert.equal(
    BROWSER_RAM_EYEBROW,
    'ZERO-UPLOAD ARCHITECTURE • HIPAA, ABA & IRS PUB. 4557 ALIGNED'
  );
  assert.equal(
    BROWSER_RAM_TITLE,
    'Why Litigation Teams & CPAs Choose Browser-RAM Processing'
  );
  assert.equal(BROWSER_RAM_VALUE_CARDS.length, 3);
  assert.equal(BROWSER_RAM_COMPARISON_ROWS.length, 4);
  assert.equal(BROWSER_RAM_BOTTOM_LINKS.length, 3);

  const allRoutes = [
    ...BROWSER_RAM_VALUE_CARDS.map((card) => card.route),
    ...BROWSER_RAM_BOTTOM_LINKS.map((link) => link.route),
  ];

  assert.deepEqual(allRoutes, [
    '/guides/how-client-side-redaction-works',
    '/financial-redaction',
    '/guides/why-black-boxes-fail-pdf-redaction',
    '/tools/redact-medical-records-pdf',
    '/bates-numbering',
    '/exhibit-sticker-pdf',
  ]);

  for (const route of allRoutes) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(route),
      `Expected Browser-RAM link target "${route}" to be published in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
    const title = getDescriptiveLinkTitle(route);
    assert.ok(title && !title.startsWith('/'), `Expected descriptive title for "${route}"`);
  }
});
