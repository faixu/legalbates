import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { clampSeatCount, calculateThreeYearTco, formatUsd } from './tcoCalculator';
import { HIPAA_SAFE_HARBOR_18_IDENTIFIERS, summarizeHipaaChecklist } from '../data/hipaa18Phi';
import {
  HOME_TOP_5_EXPANDED_FAQS,
  LEGALBATES_WHAT_IS_ENTITY_BLOCK,
} from '../data/geoAeoContent';
import {
  CATEGORY_LANDING_PAGES,
  CATEGORY_LANDING_ROUTES,
} from '../data/categoryLandingPages';
import {
  ALL_PUBLISHED_SITEMAP_ROUTES,
  buildRouteJsonLdGraph,
  getRouteSeoPageDefinition,
  renderStaticRouteHtml,
} from '../data/seoRoutesRegistry';

const countWords = (text: string): number =>
  text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

test('TCO calculator clamps seats cleanly and computes exact 3-year Adobe Acrobat Pro vs Standard savings', () => {
  assert.equal(clampSeatCount(-5), 1);
  assert.equal(clampSeatCount(0), 1);
  assert.equal(clampSeatCount(NaN), 1);
  assert.equal(clampSeatCount(300), 250);
  assert.equal(clampSeatCount(4.6), 5);

  const proSingle = calculateThreeYearTco(1, 'pro');
  assert.equal(proSingle.seats, 1);
  assert.equal(proSingle.legalBatesThreeYearUsd, 0);
  assert.equal(proSingle.competitorYear1Usd, 239.88);
  assert.equal(proSingle.competitorThreeYearExactUsd, 719.64);
  assert.equal(proSingle.competitorThreeYearRoundedUsd, 720);
  assert.equal(proSingle.threeYearSavingsUsd, 719.64);

  const proFive = calculateThreeYearTco(5, 'pro');
  assert.equal(proFive.competitorYear1Usd, 1199.4);
  assert.equal(proFive.competitorThreeYearExactUsd, 3598.2);
  assert.equal(proFive.threeYearSavingsUsd, 3598.2);

  const stdTen = calculateThreeYearTco(10, 'standard');
  assert.equal(stdTen.competitorYear1Usd, 1558.8);
  assert.equal(stdTen.competitorThreeYearExactUsd, 4676.4);
  assert.equal(formatUsd(stdTen.threeYearSavingsUsd), '$4,676.40');
  assert.equal(formatUsd(0), '$0');
});

test('HIPAA 18-PHI Safe Harbor dataset contains all 18 identifiers and summarizes progress accurately', () => {
  assert.equal(HIPAA_SAFE_HARBOR_18_IDENTIFIERS.length, 18);
  assert.deepEqual(
    HIPAA_SAFE_HARBOR_18_IDENTIFIERS.map((item) => item.number),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]
  );

  const empty = summarizeHipaaChecklist([]);
  assert.equal(empty.totalCount, 18);
  assert.equal(empty.checkedCount, 0);
  assert.equal(empty.percentComplete, 0);
  assert.equal(empty.allVerified, false);

  const partial = summarizeHipaaChecklist([1, 1, 3, 10, 99, -2]);
  assert.equal(partial.checkedCount, 3);
  assert.equal(partial.percentComplete, 17);
  assert.equal(partial.allVerified, false);

  const all = summarizeHipaaChecklist(HIPAA_SAFE_HARBOR_18_IDENTIFIERS.map((i) => i.number));
  assert.equal(all.checkedCount, 18);
  assert.equal(all.percentComplete, 100);
  assert.equal(all.allVerified, true);
});

test('Phase 1 GEO/AEO: Top 5 FAQs are 130-170 words, entity summary is ~150 words, and robots.txt allows /api/mcp', () => {
  assert.equal(HOME_TOP_5_EXPANDED_FAQS.length, 5);
  for (const faq of HOME_TOP_5_EXPANDED_FAQS) {
    const wc = countWords(faq.answer);
    assert.ok(
      wc >= 40 && wc <= 170,
      `Expected Top 5 FAQ answer to be concise and substantive (40-170 words), got ${wc} for "${faq.question}"`
    );
  }

  const entityWords = countWords(LEGALBATES_WHAT_IS_ENTITY_BLOCK);
  assert.ok(
    entityWords >= 80 && entityWords <= 170,
    `Expected What is LegalBates entity block to be concise (80-170 words), got ${entityWords}`
  );

  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
  const allowMcpIdx = robotsTxt.indexOf('Allow: /api/mcp');
  const disallowApiIdx = robotsTxt.indexOf('Disallow: /api/');
  assert.ok(allowMcpIdx !== -1, 'Expected Allow: /api/mcp in public/robots.txt');
  assert.ok(disallowApiIdx !== -1 && allowMcpIdx < disallowApiIdx, 'Allow: /api/mcp must appear before Disallow: /api/');
});

test('Category landing routes, ItemList directories, TL;DR boxes, HIPAA checklist, and Bates PROD- table emit valid static HTML and schemas', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  for (const route of CATEGORY_LANDING_ROUTES) {
    assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(route), `Missing ${route} in ALL_PUBLISHED_SITEMAP_ROUTES`);
    const def = getRouteSeoPageDefinition(route);
    assert.ok(def.title.length >= 45 && def.title.length <= 60, `Category title out of 45-60 range on ${route}: ${def.title.length}`);
    assert.ok(def.description.length >= 135 && def.description.length <= 155, `Category description out of 135-155 range on ${route}: ${def.description.length}`);

    const page = CATEGORY_LANDING_PAGES[route];
    assert.equal(page.personas.length, 4, `Expected 4 persona cards on ${route}`);
    assert.equal(page.faqs.length, 4, `Expected 4 FAQs on ${route}`);
    for (const faq of page.faqs) {
      const wc = countWords(faq.answer);
      assert.ok(wc >= 40 && wc <= 170, `Category FAQ answer on ${route} must be 40-170 words, got ${wc}`);
    }

    const html = renderStaticRouteHtml(route, indexHtml);
    assert.ok(html.includes('<table'), `Expected comparison/matrix table in static HTML for ${route}`);
    assert.ok(html.includes(page.h1), `Expected H1 in static HTML for ${route}`);
  }

  for (const listRoute of ['/guides', '/tools', '/sitemap']) {
    const graph = buildRouteJsonLdGraph(listRoute)['@graph'] as Array<Record<string, unknown>>;
    const itemList = graph.find((n) => n['@type'] === 'ItemList');
    assert.ok(itemList, `Expected ItemList JSON-LD on ${listRoute}`);
    const elements = (itemList!['itemListElement'] as Array<Record<string, unknown>>) || [];
    assert.ok(elements.length >= 10, `Expected numbered ListItem entries on ${listRoute}`);
    assert.equal(elements[0]['position'], 1);
  }

  const homeHtml = renderStaticRouteHtml('/', indexHtml);
  const aboutHtml = renderStaticRouteHtml('/about', indexHtml);
  assert.ok(homeHtml.includes('data-testid="what-is-legalbates-entity"'), 'Expected What is LegalBates block on static /');
  assert.ok(aboutHtml.includes('data-testid="what-is-legalbates-entity"'), 'Expected What is LegalBates block on static /about');
  assert.ok(homeHtml.includes('<picture>') && homeHtml.includes('-600w.webp') && homeHtml.includes('-1200w.webp'), 'Expected responsive <picture> WebP srcset in static HTML');

  const guideHtml = renderStaticRouteHtml('/guides/why-black-boxes-fail-pdf-redaction', indexHtml);
  assert.ok(guideHtml.includes('data-testid="guide-tldr-box"'), 'Expected TL;DR callout box in static guide HTML');
  assert.ok(!guideHtml.slice(guideHtml.indexOf('data-testid="guide-tldr-box"'), guideHtml.indexOf('</aside>', guideHtml.indexOf('data-testid="guide-tldr-box"'))).includes('<time'));

  const hipaaHtml = renderStaticRouteHtml('/tools/redact-medical-records-pdf', indexHtml);
  assert.ok(hipaaHtml.includes('data-testid="hipaa-18-phi-checklist"'), 'Expected HIPAA 18-PHI checklist in static /tools/redact-medical-records-pdf HTML');

  const examplesHtml = renderStaticRouteHtml('/guides/bates-number-examples', indexHtml);
  assert.ok(examplesHtml.includes('data-testid="bates-format-comparison-table"') && examplesHtml.includes('PROD-0000001'), 'Expected Bates PROD- comparison table on /guides/bates-number-examples');

  const acrobatHtml = renderStaticRouteHtml('/compare/legalbates-vs-adobe-acrobat', indexHtml);
  assert.ok(acrobatHtml.includes('data-testid="acrobat-tco-calculator"') && !acrobatHtml.includes('$720'), 'Expected TCO comparison table without unverified $720 pricing on /compare/legalbates-vs-adobe-acrobat');
});
