import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEADER_UTILITY_LINKS,
  LEGAL_MEGA_MENU_COLUMNS,
  WORKSPACE_DEDICATED_TOOL_LINKS,
  isAnyLegalToolRouteActive,
  isMegaMenuItemActive,
} from '../data/legalToolsMenu';
import { ALL_PUBLISHED_SITEMAP_ROUTES } from '../data/seoRoutesRegistry';

test('mega-menu contains exact two columns with 6 Discovery & 8 Court Filing tools (14 total)', () => {
  assert.equal(LEGAL_MEGA_MENU_COLUMNS.length, 2);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].heading, 'DISCOVERY & REDACTION');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].items.length, 6);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].items[4].id, 'auto-redact-pii');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].items[5].id, 'bates-production-log');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].heading, 'COURT FILING & EXHIBITS');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items.length, 8);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items[0].id, 'exhibit-sticker');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items[0].route, '/exhibit-sticker-pdf');
  const compressItem = LEGAL_MEGA_MENU_COLUMNS[1].items[5];
  assert.equal(compressItem.id, 'compress-pdf-efiling');
  assert.equal(compressItem.title, 'PDF Compressor (E-Filing Limits)');
  assert.equal(compressItem.route, '/compress-pdf-efiling');
  const pleadingItem = LEGAL_MEGA_MENU_COLUMNS[1].items[6];
  assert.equal(pleadingItem.id, 'pleading-paper-generator');
  assert.equal(pleadingItem.route, '/pleading-paper-generator');
  const totalTools = LEGAL_MEGA_MENU_COLUMNS.reduce((sum, col) => sum + col.items.length, 0);
  assert.equal(totalTools, 14);
});

test('every mega-menu route, quick link, and utility route maps to an existing published route', () => {
  const allMenuRoutes = LEGAL_MEGA_MENU_COLUMNS.flatMap((col) =>
    col.items.map((item) => item.route)
  );
  const allQuickLinkRoutes = WORKSPACE_DEDICATED_TOOL_LINKS.map((link) => link.route);
  const allUtilityRoutes = HEADER_UTILITY_LINKS.map((link) => link.route);

  for (const route of [...allMenuRoutes, ...allQuickLinkRoutes, ...allUtilityRoutes]) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(route),
      `Expected route "${route}" to exist in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
  }
  for (const requiredQuickRoute of [
    '/compress-pdf-efiling',
    '/auto-redact-pii',
    '/bates-production-log',
    '/pleading-paper-generator',
  ]) {
    assert.ok(
      WORKSPACE_DEDICATED_TOOL_LINKS.some((link) => link.route === requiredQuickRoute),
      `Expected ${requiredQuickRoute} in WORKSPACE_DEDICATED_TOOL_LINKS`
    );
  }
});

test('isMegaMenuItemActive tracks homepage toolMode and dedicated sub-routes accurately', () => {
  const batesItem = LEGAL_MEGA_MENU_COLUMNS[0].items[0];
  const redactItem = LEGAL_MEGA_MENU_COLUMNS[0].items[1];
  const metadataItem = LEGAL_MEGA_MENU_COLUMNS[0].items[2];
  const autoRedactItem = LEGAL_MEGA_MENU_COLUMNS[0].items[4];
  const productionLogItem = LEGAL_MEGA_MENU_COLUMNS[0].items[5];
  const exhibitStickerItem = LEGAL_MEGA_MENU_COLUMNS[1].items[0];
  const mergerItem = LEGAL_MEGA_MENU_COLUMNS[1].items[1];
  const compressItem = LEGAL_MEGA_MENU_COLUMNS[1].items[5];
  const pleadingItem = LEGAL_MEGA_MENU_COLUMNS[1].items[6];
  const presetsItem = LEGAL_MEGA_MENU_COLUMNS[1].items[7];

  assert.equal(isMegaMenuItemActive(batesItem, '/', 'bates'), true);
  assert.equal(isMegaMenuItemActive(redactItem, '/', 'bates'), false);
  assert.equal(isMegaMenuItemActive(redactItem, '/', 'redact'), true);
  assert.equal(isMegaMenuItemActive(metadataItem, '/', 'metadata'), true);
  assert.equal(isMegaMenuItemActive(autoRedactItem, '/auto-redact-pii', 'bates'), true);
  assert.equal(isMegaMenuItemActive(productionLogItem, '/bates-production-log', 'bates'), true);
  assert.equal(isMegaMenuItemActive(exhibitStickerItem, '/', 'exhibit-sticker'), true);
  assert.equal(isMegaMenuItemActive(exhibitStickerItem, '/exhibit-sticker-pdf', 'bates'), true);
  assert.equal(isMegaMenuItemActive(compressItem, '/compress-pdf-efiling', 'bates'), true);
  assert.equal(isMegaMenuItemActive(pleadingItem, '/pleading-paper-generator', 'bates'), true);
  assert.equal(isMegaMenuItemActive(compressItem, '/merge-court-exhibits', 'bates'), false);

  assert.equal(isMegaMenuItemActive(mergerItem, '/merge-court-exhibits', 'bates'), true);
  assert.equal(isMegaMenuItemActive(mergerItem, '/exhibit-sticker-pdf', 'exhibit-sticker'), false);
  assert.equal(isMegaMenuItemActive(batesItem, '/merge-court-exhibits', 'bates'), false);
  assert.equal(isMegaMenuItemActive(presetsItem, '/discovery-productions', 'bates'), true);

  assert.equal(isAnyLegalToolRouteActive('/guides', 'bates'), false);
  assert.equal(isAnyLegalToolRouteActive('/split-discovery-pdf', 'bates'), true);
  assert.equal(isAnyLegalToolRouteActive('/exhibit-sticker-pdf', 'exhibit-sticker'), true);
  assert.equal(isAnyLegalToolRouteActive('/compress-pdf-efiling', 'bates'), true);
  assert.equal(isAnyLegalToolRouteActive('/auto-redact-pii', 'bates'), true);
  assert.equal(isAnyLegalToolRouteActive('/pleading-paper-generator', 'bates'), true);
  assert.equal(isAnyLegalToolRouteActive('/bates-production-log', 'bates'), true);
});

