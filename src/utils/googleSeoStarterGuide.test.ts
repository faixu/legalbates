import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_PUBLISHED_SITEMAP_ROUTES,
  getRouteSeoPageDefinition,
  getRouteIndexability,
  renderStaticRouteHtml,
  buildRouteJsonLdGraph,
} from '../data/seoRoutesRegistry';
import { OFFICIAL_STATUTORY_URLS } from '../data/authors';

test('Google SEO Starter Guide: No obsolete <meta name="keywords"> tags in HTML or templates', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(
    !indexHtml.includes('<meta name="keywords"'),
    'index.html must not contain obsolete <meta name="keywords"> tag'
  );

  // Check sample rendered routes across different directories
  const sampleRoutes = [
    '/',
    '/bates-stamp-pdf',
    '/free-pdf-redaction-tool',
    '/bates-numbering-guide',
    '/guides/how-to-add-bates-numbers-to-pdf',
    '/compare/legalbates-vs-adobe-acrobat',
    '/about',
  ];

  for (const route of sampleRoutes) {
    const rendered = renderStaticRouteHtml(route, indexHtml);
    assert.ok(
      !rendered.includes('<meta name="keywords"'),
      `Rendered route ${route} must not include <meta name="keywords">`
    );
  }
});

test('Google SEO Starter Guide: Descriptive URLs, Title Links, and Meta Description Snippets', () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const def = getRouteSeoPageDefinition(route);
    const indexability = getRouteIndexability(route);

    // 1. Descriptive, lowercase, clean URLs
    assert.ok(
      route === '/' || /^\/[a-z0-9_/-]+$/.test(route),
      `Route ${route} must use clean, descriptive, lowercase URL characters`
    );
    assert.ok(!route.includes('?'), `Canonical route ${route} must not contain query parameters`);
    assert.ok(!route.endsWith('/') || route === '/', `Route ${route} must not have trailing slash`);

    // 2. Clear, concise, unique title link
    assert.ok(def.title && def.title.trim().length > 10, `Title too short on ${route}`);
    assert.ok(def.title.length <= 95, `Title too long on ${route}: "${def.title}"`);
    assert.ok(!titles.has(def.title), `Duplicate title detected on ${route}: "${def.title}"`);
    titles.add(def.title);

    // 3. Clear, descriptive, unique meta description for snippet generation
    if (indexability.indexable) {
      assert.ok(
        def.description && def.description.trim().length >= 50,
        `Description too short on indexable route ${route}`
      );
      assert.ok(
        def.description.length <= 250,
        `Description too long on ${route}: "${def.description}"`
      );
      assert.ok(
        !descriptions.has(def.description),
        `Duplicate meta description detected on ${route}: "${def.description}"`
      );
      descriptions.add(def.description);
    }
  }
});

test('Google SEO Starter Guide: BreadcrumbList structured data for search breadcrumb rich elements', () => {
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const breadcrumb = graph.find((n) => n['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumb, `Missing BreadcrumbList schema on ${route}`);

    const items = breadcrumb['itemListElement'] as Array<Record<string, unknown>> | undefined;
    assert.ok(Array.isArray(items) && items.length >= 1, `BreadcrumbList on ${route} must have >= 1 item`);

    // First item is always Home
    assert.equal(items[0]['position'], 1);
    assert.equal(items[0]['item'], 'https://www.legalbates.com/');
  }
});

test('Google SEO Starter Guide: Image optimization (descriptive alt text, dimensions, and WebP sources)', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // Prerender representative multimodal routes
  const routesWithDiagrams = [
    '/bates-numbering-guide',
    '/pdf-redaction-guide',
    '/free-pdf-redaction-tool',
    '/bates-numbering-software',
  ];

  for (const route of routesWithDiagrams) {
    const rendered = renderStaticRouteHtml(route, indexHtml);

    // Must contain responsive <picture> with webp srcset and fallback img
    assert.ok(
      rendered.includes('<picture>') && rendered.includes('type="image/webp"'),
      `Expected responsive <picture> with WebP on ${route}`
    );

    // Must have width and height to prevent CLS
    assert.ok(
      rendered.includes('width="920"') && rendered.includes('height="360"'),
      `Expected width and height attributes on diagram img on ${route}`
    );

    // Alt text must be descriptive (> 20 characters)
    const altMatch = rendered.match(/<img[^>]*\balt="([^"]+)"[^>]*>/);
    assert.ok(altMatch && altMatch[1].length >= 20, `Descriptive alt text missing on ${route}`);
  }
});

test('Google SEO Starter Guide: Crawlability and robots.txt access to assets', () => {
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');

  // Googlebot must be explicitly allowed to crawl /assets/ for CSS/JS/images
  assert.ok(robotsTxt.includes('Allow: /assets/'), 'robots.txt must allow /assets/ for Googlebot rendering');
  assert.ok(
    robotsTxt.includes('Sitemap: https://www.legalbates.com/sitemap.xml'),
    'robots.txt must declare sitemap location'
  );
  assert.ok(
    !robotsTxt.includes('Disallow: /css') && !robotsTxt.includes('Disallow: /js'),
    'robots.txt must not block CSS or JS'
  );
});

test('Google SEO Starter Guide: Authoritative primary references use HTTPS official .gov domains', () => {
  assert.ok(
    OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2.startsWith('https://www.uscourts.gov/'),
    'FRCP Rule 5.2 must link to uscourts.gov over HTTPS'
  );
  assert.ok(
    OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR.startsWith('https://www.hhs.gov/'),
    'HIPAA Safe Harbor must link to hhs.gov over HTTPS'
  );
  assert.ok(
    OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902.startsWith('https://www.uscourts.gov/'),
    'FRE Rule 901/902 must link to uscourts.gov over HTTPS'
  );
});
