import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GENERIC_PDF_MEGA_MENU_COLUMNS,
  HEADER_UTILITY_LINKS,
  LEGAL_MEGA_MENU_COLUMNS,
  WORKSPACE_DEDICATED_TOOL_LINKS,
  filterGenericPdfMenuColumns,
  isAnyGenericPdfToolRouteActive,
  isAnyLegalToolRouteActive,
  isMegaMenuItemActive,
} from '../data/legalToolsMenu';
import { ALL_PUBLISHED_SITEMAP_ROUTES } from '../data/seoRoutesRegistry';

test('mega-menu contains exact two columns with 4 Discovery & 6 Court Filing tools including Exhibit Sticker', () => {
  assert.equal(LEGAL_MEGA_MENU_COLUMNS.length, 2);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].heading, 'DISCOVERY & REDACTION');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[0].items.length, 4);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].heading, 'COURT FILING & EXHIBITS');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items.length, 6);
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items[0].id, 'exhibit-sticker');
  assert.equal(LEGAL_MEGA_MENU_COLUMNS[1].items[0].route, '/exhibit-sticker-pdf');
});

test('PDF Tools dropdown contains all 5 categories and 34 unique published generic PDF tool routes', () => {
  assert.equal(GENERIC_PDF_MEGA_MENU_COLUMNS.length, 5);
  const allGenericRoutes = GENERIC_PDF_MEGA_MENU_COLUMNS.flatMap((col) =>
    col.items.map((item) => item.route)
  );
  assert.equal(allGenericRoutes.length, 34);
  assert.equal(new Set(allGenericRoutes).size, 34);

  for (const route of allGenericRoutes) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(route),
      `Expected generic PDF tool route "${route}" to exist in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
  }

  assert.equal(isAnyGenericPdfToolRouteActive('/merge-pdf'), true);
  assert.equal(isAnyGenericPdfToolRouteActive('/word-to-pdf'), true);
  assert.equal(isAnyGenericPdfToolRouteActive('/compare-pdf'), true);
  assert.equal(isAnyGenericPdfToolRouteActive('/'), false);
  assert.equal(isAnyGenericPdfToolRouteActive('/bates-stamp-pdf'), false);
  assert.equal(isAnyGenericPdfToolRouteActive('/guides'), false);
});

test('filterGenericPdfMenuColumns filters tools across categories cleanly', () => {
  const all = filterGenericPdfMenuColumns(GENERIC_PDF_MEGA_MENU_COLUMNS, '   ');
  assert.equal(all.length, 5);
  assert.equal(
    all.reduce((sum, col) => sum + col.items.length, 0),
    34
  );

  const wordMatches = filterGenericPdfMenuColumns(GENERIC_PDF_MEGA_MENU_COLUMNS, 'word');
  const wordRoutes = wordMatches.flatMap((col) => col.items.map((i) => i.route));
  assert.ok(wordRoutes.includes('/word-to-pdf'));
  assert.ok(wordRoutes.includes('/pdf-to-word'));

  const none = filterGenericPdfMenuColumns(GENERIC_PDF_MEGA_MENU_COLUMNS, 'xyznonexistent');
  assert.equal(none.length, 0);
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
});

test('isMegaMenuItemActive tracks homepage toolMode and dedicated sub-routes accurately', () => {
  const batesItem = LEGAL_MEGA_MENU_COLUMNS[0].items[0];
  const redactItem = LEGAL_MEGA_MENU_COLUMNS[0].items[1];
  const metadataItem = LEGAL_MEGA_MENU_COLUMNS[0].items[2];
  const exhibitStickerItem = LEGAL_MEGA_MENU_COLUMNS[1].items[0];
  const mergerItem = LEGAL_MEGA_MENU_COLUMNS[1].items[1];
  const presetsItem = LEGAL_MEGA_MENU_COLUMNS[1].items[5];

  assert.equal(isMegaMenuItemActive(batesItem, '/', 'bates'), true);
  assert.equal(isMegaMenuItemActive(redactItem, '/', 'bates'), false);
  assert.equal(isMegaMenuItemActive(redactItem, '/', 'redact'), true);
  assert.equal(isMegaMenuItemActive(metadataItem, '/', 'metadata'), true);
  assert.equal(isMegaMenuItemActive(exhibitStickerItem, '/', 'exhibit-sticker'), true);
  assert.equal(isMegaMenuItemActive(exhibitStickerItem, '/exhibit-sticker-pdf', 'bates'), true);

  assert.equal(isMegaMenuItemActive(mergerItem, '/merge-court-exhibits', 'bates'), true);
  assert.equal(isMegaMenuItemActive(mergerItem, '/exhibit-sticker-pdf', 'exhibit-sticker'), false);
  assert.equal(isMegaMenuItemActive(batesItem, '/merge-court-exhibits', 'bates'), false);
  assert.equal(isMegaMenuItemActive(presetsItem, '/discovery-productions', 'bates'), true);

  assert.equal(isAnyLegalToolRouteActive('/guides', 'bates'), false);
  assert.equal(isAnyLegalToolRouteActive('/split-discovery-pdf', 'bates'), true);
  assert.equal(isAnyLegalToolRouteActive('/exhibit-sticker-pdf', 'exhibit-sticker'), true);
});

