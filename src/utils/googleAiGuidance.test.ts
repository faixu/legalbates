import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  EDITORIAL_AI_DISCLOSURE,
  HOW_WE_TESTED_DISCLOSURE,
  PRIMARY_AUTHOR,
  WHO_HOW_WHY_FRAMEWORK,
  getYmylReliabilityNoticeForRoute,
} from '../data/authors';
import {
  ALL_PUBLISHED_SITEMAP_ROUTES,
  buildRouteJsonLdGraph,
  renderStaticRouteHtml,
} from '../data/seoRoutesRegistry';

test('Google AI-content guidance: Who, How, and Why framework + human authorship + AI disclosures + YMYL parity', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // 1. Who: Named human author (never AI listed as author)
  assert.equal(PRIMARY_AUTHOR.name, 'Faisal Hassan Dar');
  assert.equal(WHO_HOW_WHY_FRAMEWORK.pillars.length, 3);
  assert.match(WHO_HOW_WHY_FRAMEWORK.pillars[0].label, /^Who /);
  assert.match(WHO_HOW_WHY_FRAMEWORK.pillars[0].detail, /never listed as an author/i);
  assert.match(WHO_HOW_WHY_FRAMEWORK.pillars[1].label, /^How /);
  assert.match(WHO_HOW_WHY_FRAMEWORK.pillars[1].detail, /AI assistance/i);
  assert.match(WHO_HOW_WHY_FRAMEWORK.pillars[2].label, /^Why /);

  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const personAuthors = graph.filter((n) => n['@type'] === 'Person');
    for (const person of personAuthors) {
      assert.equal(person['name'], 'Faisal Hassan Dar', `Non-human or unexpected Person on ${route}`);
      assert.ok(!/\bAI\b|Claude|GPT|Gemini|Bot/i.test(String(person['name'])));
    }
  }

  // 2. /about renders Editorial Transparency: Who, How, and Why in static HTML
  const aboutHtml = renderStaticRouteHtml('/about', indexHtml);
  assert.ok(aboutHtml.includes('data-testid="editorial-who-how-why"'));
  assert.ok(aboutHtml.includes('Editorial Transparency: Who, How, and Why'));

  // 3. AI assistance & testing disclosures appear across hubs, category pages, guides, comparisons, research, and core tools
  assert.match(EDITORIAL_AI_DISCLOSURE.body, /AI assistance/i);
  assert.match(HOW_WE_TESTED_DISCLOSURE.automationDisclosure, /AI assistance/i);

  for (const aiDisclosureRoute of [
    '/guides',
    '/bates-numbering-guide',
    '/pdf-redaction-guide',
    '/guides/how-to-add-bates-numbers-to-pdf',
  ]) {
    const html = renderStaticRouteHtml(aiDisclosureRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="editorial-ai-disclosure"'),
      `Expected editorial-ai-disclosure on ${aiDisclosureRoute}`
    );
  }

  for (const toolRoute of ['/bates-stamp-pdf', '/redact-pdf', '/exhibit-sticker-pdf']) {
    const html = renderStaticRouteHtml(toolRoute, indexHtml);
    assert.ok(
      html.includes('/about#who-how-why'),
      `Expected link to /about#who-how-why on ${toolRoute}`
    );
  }

  for (const testedRoute of [
    '/free-pdf-redaction-tool',
    '/bates-numbering-software',
    '/compare/legalbates-vs-adobe-acrobat',
    '/research/state-of-client-side-pdf-security-2026',
  ]) {
    const html = renderStaticRouteHtml(testedRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="how-we-tested-disclosure"'),
      `Expected how-we-tested-disclosure on ${testedRoute}`
    );
  }

  // 4. YMYL reliability notices cover Health, Financial, and Civic-Legal routes consistently
  assert.equal(getYmylReliabilityNoticeForRoute('/tools/redact-medical-records-pdf')?.domain, 'health');
  assert.equal(getYmylReliabilityNoticeForRoute('/free-pdf-redaction-tool')?.domain, 'financial');
  assert.equal(getYmylReliabilityNoticeForRoute('/financial-redaction')?.domain, 'financial');
  assert.equal(getYmylReliabilityNoticeForRoute('/bates-numbering-software')?.domain, 'civic-legal');
  assert.equal(getYmylReliabilityNoticeForRoute('/sanitize-pdf-metadata')?.domain, 'civic-legal');
  assert.equal(getYmylReliabilityNoticeForRoute('/research/state-of-client-side-pdf-security-2026')?.domain, 'civic-legal');
  assert.equal(getYmylReliabilityNoticeForRoute('/word-to-pdf'), null);
  assert.equal(getYmylReliabilityNoticeForRoute('/contact'), null);
});
