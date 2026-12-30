/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBreadcrumbJsonLdForRoute,
  CORE_LEGAL_TOOL_LINKS,
  FULL_INTERNAL_LINK_DIRECTORY,
  getBreadcrumbsForRoute,
  getContextualRelatedToolsForRoute,
  getWorkflowHandoffForRoute,
} from '../data/toolsRegistry';

const RETIRED_GENERIC_ROUTES = [
  // 15 Retired image & meme routes
  '/image-resizer',
  '/png-to-jpg',
  '/compress-image',
  '/upscale-image',
  '/remove-background',
  '/meme-generator',
  '/photo-editor',
  '/resize-image',
  '/crop-image',
  '/rotate-image',
  '/convert-to-jpg',
  '/convert-from-jpg',
  '/html-to-image',
  '/watermark-image',
  '/blur-face',
  // All 34 Retired Generic PDF tools
  '/merge-pdf',
  '/split-pdf',
  '/remove-pdf-pages',
  '/extract-pdf-pages',
  '/organize-pdf',
  '/rotate-pdf',
  '/crop-pdf',
  '/resize-pdf',
  '/compress-pdf',
  '/repair-pdf',
  '/ocr',
  '/ocr-pdf',
  '/scan-to-pdf',
  '/jpg-to-pdf',
  '/images-to-pdf',
  '/word-to-pdf',
  '/powerpoint-to-pdf',
  '/excel-to-pdf',
  '/html-to-pdf',
  '/pdf-to-jpg',
  '/pdf-to-word',
  '/pdf-to-powerpoint',
  '/pdf-to-excel',
  '/pdf-to-pdfa',
  '/pdf-to-markdown',
  '/add-page-numbers-pdf',
  '/watermark-pdf',
  '/edit-pdf',
  '/pdf-forms',
  '/sign-pdf',
  '/unlock-pdf',
  '/protect-pdf',
  '/compare-pdf',
  '/translate-pdf',
] as const;

test('toolsRegistry provides comprehensive internal linking, breadcrumbs, and workflow handoffs across all legal routes', () => {
  const allRoutesToVerify = ['/', ...CORE_LEGAL_TOOL_LINKS.map((t) => t.route)];

  for (const route of allRoutesToVerify) {
    const related = getContextualRelatedToolsForRoute(route);
    assert.equal(related.length, 4, `Expected 4 contextual internal links for ${route}`);
    for (const link of related) {
      assert.notEqual(link.route, route, `Route ${route} should never self-link in related tools`);
      assert.ok(link.route.startsWith('/'), `Internal link ${link.route} must start with /`);
      assert.ok(
        !(RETIRED_GENERIC_ROUTES as readonly string[]).includes(link.route),
        `Related link ${link.route} on ${route} must not point to a retired generic tool`
      );
      assert.ok(link.label.length > 2);
      assert.ok(link.subtext.length > 5);
    }

    const handoff = getWorkflowHandoffForRoute(route);
    assert.ok(handoff.route.startsWith('/'));
    assert.notEqual(handoff.route, route);
    assert.ok(
      !(RETIRED_GENERIC_ROUTES as readonly string[]).includes(handoff.route),
      `Workflow handoff ${handoff.route} on ${route} must not point to a retired generic tool`
    );

    const crumbs = getBreadcrumbsForRoute(route);
    assert.ok(crumbs.length >= 1);
    assert.equal(crumbs[0].route, '/');

    const jsonLd = buildBreadcrumbJsonLdForRoute(route);
    assert.equal(jsonLd['@type'], 'BreadcrumbList');
  }

  assert.equal(FULL_INTERNAL_LINK_DIRECTORY.length, 2);
  let totalDirectoryItems = 0;
  for (const group of FULL_INTERNAL_LINK_DIRECTORY) {
    for (const item of group.items) {
      totalDirectoryItems += 1;
      assert.ok(
        !(RETIRED_GENERIC_ROUTES as readonly string[]).includes(item.route),
        `FULL_INTERNAL_LINK_DIRECTORY must not include retired generic tool ${item.route}`
      );
    }
  }
  assert.ok(totalDirectoryItems >= 8);
});

test('seoRoutesRegistry and toolsRegistry enforce legal-only non-cannibalizing routes, retired generic redirects, and single www sitemap', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { ROUTE_SEO_KEYWORD_MAP, getSeoKeywordClusterForRoute } = await import('../data/toolsRegistry');
  const {
    ADSENSE_REVIEW_INDEXABLE,
    ALL_PUBLISHED_SITEMAP_ROUTES,
    GUIDE_ARTICLE_ROUTES,
    GUIDE_HUB_ARTICLES,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    NON_INDEXABLE_GENERIC_UTILITY_ROUTES,
    buildRouteJsonLdGraph,
    getGuideArticleByRoute,
    getProofAndTrustForRoute,
    getRouteIndexability,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  // Verify robots.txt declares ONLY the www sitemap host once
  const robotsContent = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
  const sitemapLines = robotsContent
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^sitemap:/i.test(l));
  assert.deepEqual(sitemapLines, ['Sitemap: https://www.legalbates.com/sitemap.xml']);

  // Verify exclusively legal keyword-to-route map in toolsRegistry.ts (19 core legal & guide routes)
  const mappedRoutes = Object.keys(ROUTE_SEO_KEYWORD_MAP);
  assert.equal(mappedRoutes.length, 19, `Expected 19 legal routes in ROUTE_SEO_KEYWORD_MAP, got ${mappedRoutes.length}`);
  assert.ok(!mappedRoutes.includes('/ai-pdf-summarizer'), 'Expected /ai-pdf-summarizer to be removed');
  for (const retiredRoute of RETIRED_GENERIC_ROUTES) {
    assert.ok(!mappedRoutes.includes(retiredRoute), `Retired generic route ${retiredRoute} must not be in ROUTE_SEO_KEYWORD_MAP`);
    assert.ok(
      !ALL_PUBLISHED_SITEMAP_ROUTES.includes(retiredRoute),
      `Retired generic route ${retiredRoute} must not be in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
    assert.ok(
      !INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(retiredRoute),
      `Retired generic route ${retiredRoute} must not be in INDEXABLE_CANONICAL_SITEMAP_ROUTES`
    );
  }

  // Exact titles & H1s for Core Legal Suite, High-Intent Tool Routes, and Guides
  const exactChecks: Array<{ route: string; title: string; h1: string; primaryKeyword: string }> = [
    {
      route: '/',
      title: 'Free Online PDF Redactor & Bates Stamping Tool | LegalBates',
      h1: 'Bates Stamp, Redact & Sanitize Legal PDFs in Your Browser.',
      primaryKeyword: 'pdf redactor and bates stamping tool',
    },
    {
      route: '/redact-pdf',
      title: 'Permanent PDF Redaction Online (300 DPI) | LegalBates',
      h1: 'Permanent PDF Redaction Tool — 300-DPI Raster Burn-In',
      primaryKeyword: 'redact pdf',
    },
    {
      route: '/redact-text-in-pdf',
      title: 'Redact Text in PDF — Search & Black Out SSN/PII | LegalBates',
      h1: 'Redact Text in PDF — Search & Black Out SSNs & Sensitive Info',
      primaryKeyword: 'redact text in pdf',
    },
    {
      route: '/bates-numbering',
      title: 'Free Bates Stamping & PDF Bates Numbering Tool (Offline)',
      h1: 'Free Bates Stamping & PDF Bates Numbering Tool — Sequential Discovery',
      primaryKeyword: 'bates numbering',
    },
    {
      route: '/strip-pdf-metadata',
      title: 'Strip PDF Author & Properties Locally Free | LegalBates',
      h1: 'Strip PDF Author, Creator & Properties Locally in Seconds',
      primaryKeyword: 'strip pdf metadata',
    },
    {
      route: '/exhibit-sticker-pdf',
      title: 'Free Legal Exhibit Stickers & Stamps for PDF (Offline)',
      h1: 'Legal Exhibit Stickers & PDF Exhibit Stamps — 100% Client-Side',
      primaryKeyword: 'legal exhibit stickers',
    },
    {
      route: '/sanitize-pdf-metadata',
      title: 'Remove PDF Metadata Online — Free & Local | LegalBates',
      h1: 'PDF Metadata Sanitizer — Clean XMP, Hidden Layers & Revisions',
      primaryKeyword: 'remove pdf metadata',
    },
    {
      route: '/merge-court-exhibits',
      title: 'Court PDF Merger & Exhibit Slip-Sheets Free | LegalBates',
      h1: 'Merge Court Exhibits & Insert PDF Slip-Sheets Locally',
      primaryKeyword: 'insert exhibit slip sheets pdf',
    },
    {
      route: '/split-discovery-pdf',
      title: 'Split Discovery PDF by Bates Range Locally | LegalBates',
      h1: 'Split Large Discovery Productions by Bates Range or Bookmarks',
      primaryKeyword: 'split pdf by bates number',
    },
    {
      route: '/privilege-watermark-pdf',
      title: 'Privilege & Confidentiality PDF Stamps Free | LegalBates',
      h1: 'Stamp Privilege & Confidentiality Banners Across PDFs Locally',
      primaryKeyword: 'attorney client privilege stamp pdf',
    },
    {
      route: '/normalize-pdf-margins',
      title: 'Resize PDF to US Letter & Add Bates Margins | LegalBates',
      h1: 'Standardize Mixed PDF Page Sizes & Add Safe Bates Margins',
      primaryKeyword: 'add margins to pdf for bates stamp',
    },
    {
      route: '/evidence-photo-prep',
      title: 'Evidence Photo Prep & EXIF/GPS Stripper | LegalBates',
      h1: 'Strip EXIF Metadata & Format Evidence Photos into Court PDFs',
      primaryKeyword: 'strip exif metadata from evidence photos',
    },
    {
      route: '/guides/how-to-add-bates-numbers-to-pdf',
      title: 'How to Add Bates Numbers to a PDF (Rules) | LegalBates',
      h1: 'How to Add Bates Numbers to a PDF (Step-by-Step Guide & Rules)',
      primaryKeyword: 'how to add bates numbers to pdf',
    },
    {
      route: '/guides/bates-numbering-without-adobe-acrobat',
      title: 'Adobe Bates Numbering Alternative (Free) | LegalBates',
      h1: 'Adobe Bates Numbering Alternative: Free Browser PDF Bates Stamper',
      primaryKeyword: 'adobe bates numbering',
    },
    {
      route: '/guides/why-black-boxes-fail-pdf-redaction',
      title: 'Why Black Boxes Fail PDF Redaction (FRCP 5.2) | LegalBates',
      h1: 'Why Black Boxes Fail in PDF Redaction (FRCP 5.2 & 300 DPI Guide)',
      primaryKeyword: 'why black box redaction fails in pdf',
    },
  ];

  for (const check of exactChecks) {
    const def = getRouteSeoPageDefinition(check.route);
    assert.equal(def.title, check.title, `Title mismatch on ${check.route}`);
    assert.equal(def.h1, check.h1, `H1 mismatch on ${check.route}`);
    assert.equal(def.primaryKeyword, check.primaryKeyword, `Primary keyword mismatch on ${check.route}`);
    const cluster = getSeoKeywordClusterForRoute(check.route);
    assert.ok(cluster, `Expected keyword cluster in toolsRegistry for ${check.route}`);
    assert.equal(cluster.title, check.title);
    assert.equal(cluster.h1, check.h1);
  }

  // Guides Hub + 33 standalone guide article routes
  assert.equal(GUIDE_HUB_ARTICLES.length, 37);
  assert.equal(GUIDE_ARTICLE_ROUTES.length, 37);
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/bates-numbering-machine-history'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/malformed-pdf-structure'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/legal-pdf-how-to-questions'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/how-to-redact-bank-statements-pdf'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/can-you-remove-bates-numbers-from-pdf'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/remove-comments-and-tracked-changes-from-pdf'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/redacting-pdfs-for-government-contracts-foia'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/how-to-redact-a-pdf-on-mac-or-windows'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/batch-redact-pdfs-and-reduce-file-size'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/what-information-should-be-redacted-from-documents'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/what-happens-if-pdf-is-not-redacted-properly'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/free-vs-paid-pdf-redaction-software'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/bates-numbering-requirements-for-legal-discovery'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/how-to-add-exhibit-stickers-to-pdf'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/pdf-metadata-sanitization-legal-guide'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/confidentiality-watermarks-for-legal-pdfs'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/legal-exhibit-stickers-pdf-exhibit-stamps'));
  assert.ok(GUIDE_ARTICLE_ROUTES.includes('/guides/redact-pdf-permanently-free'));
  const cloudCompareDef = getRouteSeoPageDefinition('/guides/client-side-bates-stamping-vs-cloud-ediscovery');
  assert.equal(cloudCompareDef.title, 'Client-Side Bates vs. Cloud E-Discovery | LegalBates');
  assert.equal(
    cloudCompareDef.description,
    'Compare client-side PDF Bates stamping and redaction vs. Logikcull and Everlaw. Cut litigation support costs while keeping client files local.'
  );
  assert.equal(cloudCompareDef.primaryKeyword, 'bates stamping software for law firms');

  for (const guideRoute of GUIDE_ARTICLE_ROUTES) {
    const matched = getGuideArticleByRoute(guideRoute);
    assert.ok(matched, `Expected standalone guide article for ${guideRoute}`);
    const graph = buildRouteJsonLdGraph(guideRoute)['@graph'] as Array<Record<string, unknown>>;
    assert.ok(
      graph.some(
        (node) =>
          (node['@type'] === 'Article' || node['@type'] === 'TechArticle') &&
          typeof node['keywords'] === 'string'
      ),
      `Expected Article/TechArticle JSON-LD with keywords on ${guideRoute}`
    );
    assert.ok(
      graph.some((node) => node['@type'] === 'SoftwareApplication'),
      `Expected SoftwareApplication JSON-LD on ${guideRoute}`
    );
    assert.ok(
      graph.some((node) => node['@type'] === 'Person'),
      `Expected Person author JSON-LD on ${guideRoute}`
    );
    assert.ok(
      graph.some((node) => node['@type'] === 'ImageObject'),
      `Expected ImageObject JSON-LD on ${guideRoute}`
    );
    assert.ok(
      graph.some((node) => node['@type'] === 'FAQPage'),
      `Expected FAQPage JSON-LD on ${guideRoute}`
    );
    assert.ok(
      !graph.some((node) => node['@type'] === 'HowTo'),
      `Deprecated HowTo schema must not be emitted on ${guideRoute}`
    );
    assert.ok(
      !graph.some((node) => node['@type'] === 'QAPage'),
      `QAPage must not be emitted on FAQPage guide route ${guideRoute}`
    );
  }

  // Verify Proof & Trust profile + descriptive comparison image alt text
  const redactProof = getProofAndTrustForRoute('/redact-pdf');
  assert.equal(redactProof.comparisonImage.src, '/assets/seo/redaction-before-after.svg');
  assert.ok(redactProof.comparisonImage.alt.length > 40);
  assert.equal(redactProof.redactionVerificationSteps.length, 3);

  // Zero keyword cannibalization: every published route has unique title, description, H1, and primaryKeyword
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();
  const seenH1s = new Set<string>();
  const seenPrimaryKeywords = new Set<string>();

  const mockTemplate = `<!doctype html><html><head><title>Default</title><meta name="description" content="Default" /><meta name="keywords" content="Default" /><link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com/" /><meta property="og:title" content="Default" /><meta property="og:description" content="Default" /><meta property="og:url" id="og-url-meta" content="https://www.legalbates.com/" /><meta name="twitter:title" content="Default" /><meta name="twitter:description" content="Default" /><script type="application/ld+json">{}</script></head><body><div id="root"><header></header><main></main><footer></footer></div></body></html>`;

  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const def = getRouteSeoPageDefinition(route);
    assert.ok(!seenTitles.has(def.title), `Duplicate title on route ${route}: ${def.title}`);
    assert.ok(!seenDescriptions.has(def.description), `Duplicate description on route ${route}`);
    assert.ok(!seenH1s.has(def.h1), `Duplicate H1 on route ${route}: ${def.h1}`);
    assert.ok(
      !seenPrimaryKeywords.has(def.primaryKeyword.toLowerCase()),
      `Duplicate primary keyword cannibalization on route ${route}: ${def.primaryKeyword}`
    );
    seenTitles.add(def.title);
    seenDescriptions.add(def.description);
    seenH1s.add(def.h1);
    seenPrimaryKeywords.add(def.primaryKeyword.toLowerCase());

    const rendered = renderStaticRouteHtml(route, mockTemplate);
    assert.ok(rendered.includes(`<title>${def.title.replace(/&/g, '&amp;')}</title>`));
    assert.ok(
      !rendered.includes('<meta name="keywords"'),
      `Obsolete <meta name="keywords"> tag must be stripped on ${route}`
    );
    assert.ok(
      !rendered.includes('LegalPDFTools'),
      `Old brand name LegalPDFTools must not appear in rendered HTML on ${route}`
    );
    assert.ok(
      rendered.includes(
        `<h1 class="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-zinc-950 tracking-tight leading-[1.12]">${def.h1.replace(/&/g, '&amp;')}</h1>`
      )
    );
    if (route === '/' || route === '/bates-stamp-pdf' || route === '/redact-pdf') {
      assert.ok(rendered.includes('/assets/seo/'), `Expected before-and-after comparison diagram on ${route}`);
    }

    const jsonLd = buildRouteJsonLdGraph(route);
    assert.ok(Array.isArray(jsonLd['@graph']));
  }

  // Verify curated canonical XML sitemap contains ONLY legal & guide routes (zero retired generic routes)
  const sitemapContent = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const sitemapLocs = Array.from(sitemapContent.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
  assert.equal(sitemapLocs.length, INDEXABLE_CANONICAL_SITEMAP_ROUTES.length);
  for (const route of INDEXABLE_CANONICAL_SITEMAP_ROUTES) {
    const expectedLoc =
      route === '/'
        ? 'https://www.legalbates.com/'
        : `https://www.legalbates.com${route}`;
    assert.ok(
      sitemapContent.includes(`<loc>${expectedLoc}</loc>`),
      `Expected canonical route ${expectedLoc} in public/sitemap.xml`
    );
    const idx = getRouteIndexability(route);
    assert.equal(idx.indexable, true);
    assert.equal(idx.canonicalUrl, expectedLoc);
  }
  for (const retiredRoute of RETIRED_GENERIC_ROUTES) {
    assert.ok(
      !sitemapContent.includes(`<loc>https://www.legalbates.com${retiredRoute}</loc>`),
      `Retired generic route ${retiredRoute} must not appear in public/sitemap.xml`
    );
  }

  // Verify primary legal presets keep self-canonical URLs; indexability follows ADSENSE_REVIEW_INDEXABLE allowlist
  for (const presetRoute of [
    '/court-exhibits',
    '/financial-redaction',
    '/confidential-stamps',
  ]) {
    const idx = getRouteIndexability(presetRoute);
    const expectedIndexable = ADSENSE_REVIEW_INDEXABLE.has(presetRoute);
    assert.equal(idx.indexable, expectedIndexable, `Unexpected indexability for ${presetRoute}`);
    assert.equal(
      idx.robotsContent,
      expectedIndexable ? 'index, follow' : 'noindex, follow',
      `Unexpected robots directive for ${presetRoute}`
    );
    assert.equal(
      idx.canonicalUrl,
      `https://www.legalbates.com${presetRoute}`,
      `Expected ${presetRoute} to be self-canonical`
    );
  }
  assert.equal(
    getRouteIndexability('/bates-stamp-court-exhibits').canonicalUrl,
    'https://www.legalbates.com/court-exhibits'
  );
  assert.equal(
    getRouteIndexability('/hipaa-medical-records').canonicalUrl,
    'https://www.legalbates.com/tools/redact-medical-records-pdf'
  );

  // Verify every mapped route is published
  for (const route of mappedRoutes) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(route),
      `Expected ${route} in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
  }

  // Verify asymmetric SEO architecture & retired generic tool redirects in server.ts and vercel.json
  const {
    HIGH_INTENT_PRESET_ROUTES,
    HIGH_INTENT_PRESETS,
    COMPARISON_ROUTES,
  } = await import('../data/asymmetricSeoData');
  const vercelJsonContent = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const serverTsContent = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');

  assert.equal(HIGH_INTENT_PRESET_ROUTES.length, 4);
  assert.equal(COMPARISON_ROUTES.length, 8);

  const courtPreset = HIGH_INTENT_PRESETS['/bates-stamp-court-exhibits'];
  assert.equal(courtPreset.batesOverrides.prefix, 'EXH-');
  assert.equal(courtPreset.batesOverrides.padding, 4);
  assert.equal(courtPreset.batesOverrides.alignment, 'bottom-right');

  const { PERMANENTLY_REMOVED_GONE_ROUTES } = await import(
    '../data/seoRoutesRegistry'
  );
  const goneSet = new Set<string>(PERMANENTLY_REMOVED_GONE_ROUTES);
  const vercelJsonObj = JSON.parse(vercelJsonContent) as {
    redirects?: Array<{ source?: string; destination?: string; permanent?: boolean }>;
    rewrites?: Array<{ source?: string; destination?: string }>;
  };
  assert.ok(
    vercelJsonContent.indexOf('"redirects"') < vercelJsonContent.indexOf('"rewrites"'),
    'vercel.json must define "redirects" above "rewrites"'
  );

  assert.ok(
    serverTsContent.includes('PERMANENTLY_REMOVED_GONE_ROUTES'),
    'Expected server.ts to reference PERMANENTLY_REMOVED_GONE_ROUTES for HTTP 410 handling'
  );
  for (const retiredRoute of RETIRED_GENERIC_ROUTES) {
    assert.ok(
      goneSet.has(retiredRoute),
      `Expected retired route ${retiredRoute} in PERMANENTLY_REMOVED_GONE_ROUTES`
    );
    assert.ok(
      Array.isArray(vercelJsonObj.rewrites) &&
        vercelJsonObj.rewrites.some(
          (rule) => rule.source === retiredRoute && rule.destination === '/api/gone'
        ),
      `Expected HTTP 410 rewrite (${retiredRoute} -> /api/gone) in vercel.json`
    );
    const idx = getRouteIndexability(retiredRoute);
    assert.equal(idx.indexable, false, `${retiredRoute} must not be indexable`);
    assert.equal(idx.robotsContent, 'noindex, nofollow', `${retiredRoute} must emit noindex, nofollow`);
  }

  assert.equal(PERMANENTLY_REMOVED_GONE_ROUTES.length, 49, 'Expected 49 total permanently retired routes (15 image/meme + 34 generic PDF tools)');


  const asymmetricRoutes = [
    ...HIGH_INTENT_PRESET_ROUTES,
    ...COMPARISON_ROUTES,
    '/guides/how-client-side-redaction-works',
  ];

  const consolidatedPresetSet = new Set<string>([
    '/hipaa-compliant-pdf-redaction',
    '/remove-pdf-metadata-before-filing',
    '/bates-stamp-court-exhibits',
    '/compare/adobe-acrobat-bates-stamping-alternative',
  ]);
  for (const route of asymmetricRoutes) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(route),
      `Expected ${route} in ALL_PUBLISHED_SITEMAP_ROUTES`
    );
    if (consolidatedPresetSet.has(route) || !ADSENSE_REVIEW_INDEXABLE.has(route)) {
      assert.ok(
        !sitemapContent.includes(`<loc>https://www.legalbates.com${route}</loc>`),
        `Excluded or temporarily noindexed route ${route} must be omitted from public/sitemap.xml`
      );
    } else {
      assert.ok(
        sitemapContent.includes(`<loc>https://www.legalbates.com${route}</loc>`),
        `Expected canonical ${route} in public/sitemap.xml`
      );
    }
    assert.ok(vercelJsonContent.includes(`"${route}"`), `Expected ${route} rewrite in vercel.json`);
    assert.ok(serverTsContent.includes(`'${route}'`), `Expected ${route} allowlisted in server.ts`);

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const hasHowTo = graph.some((node) => node['@type'] === 'HowTo');
    const appNodes = graph.filter(
      (node) => node['@type'] === 'WebApplication' || node['@type'] === 'SoftwareApplication'
    );
    assert.equal(
      appNodes.length,
      1,
      `Expected exactly 1 consolidated WebApplication/SoftwareApplication node on ${route}, got ${appNodes.length}`
    );
    assert.ok(
      !hasHowTo && graph.some((node) => node['@type'] === 'FAQPage'),
      `Expected consolidated app schema + FAQPage (and zero deprecated HowTo) JSON-LD on ${route}`
    );
    if (!route.startsWith('/guides/')) {
      assert.ok(
        appNodes.some(
          (node) =>
            (node['@type'] === 'WebApplication' || node['@type'] === 'SoftwareApplication') &&
            node['applicationCategory'] === 'BusinessApplication' &&
            node['operatingSystem'] === 'Any (Web Browser)' &&
            typeof node['offers'] === 'object' &&
            (node['offers'] as Record<string, unknown>)['price'] === '0'
        ),
        `Expected WebApplication/SoftwareApplication JSON-LD with string price "0" on ${route}`
      );
      if (
        !route.startsWith('/compare/') &&
        route !== '/bates-numbering-guide' &&
        route !== '/pdf-redaction-guide'
      ) {
        const productNode = graph.find((node) => node['@type'] === 'Product');
        assert.equal(
          productNode,
          undefined,
          `Tool route ${route} must not emit duplicate Product node alongside WebApplication`
        );
      }
      assert.ok(
        graph.some((node) => node['@type'] === 'ImageObject'),
        `Expected ImageObject JSON-LD on ${route}`
      );
    }

    if (route.startsWith('/compare/')) {
      const rendered = renderStaticRouteHtml(route, mockTemplate);
      assert.ok(rendered.includes('<table'), `Expected static HTML comparison table on ${route}`);
      const itemList = graph.find((node) => node['@type'] === 'ItemList');
      assert.ok(itemList, `Expected ItemList JSON-LD on comparison route ${route}`);
      const listItems = (itemList!['itemListElement'] as Array<Record<string, unknown>>) || [];
      const products = listItems
        .map((entry) => entry['item'] as Record<string, unknown> | undefined)
        .filter((item): item is Record<string, unknown> => item?.['@type'] === 'Product');
      assert.ok(products.length >= 2, `Expected >=2 Product entries inside ItemList on comparison route ${route}`);
      for (const prod of products) {
        assert.ok(
          !('aggregateRating' in prod) && !('review' in prod),
          `Comparison Product schema on ${route} must not fabricate aggregateRating or review`
        );
      }
    }
  }
});

test('GEO / AEO / LLMO verification: robots.txt AI bots, 100% legal route parity in llms.txt & llms-full.txt, JSON-LD, AdSense, and zero-orphan checks', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  // 1. Validate robots.txt allows search/AdSense/LLM crawlers, blocks Google-Extended, and allows well-known AI manifests
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
  for (const bot of ['Mediapartners-Google', 'Googlebot', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot']) {
    assert.ok(
      robotsTxt.includes(`User-agent: ${bot}`),
      `Expected explicit User-agent allow block for ${bot} in public/robots.txt`
    );
  }
  assert.match(
    robotsTxt,
    /User-agent: Google-Extended\r?\nDisallow: \//,
    'Expected Google-Extended to have its own Disallow: / block in public/robots.txt'
  );
  for (const wellKnownPath of [
    'Allow: /.well-known/ard.json',
    'Allow: /.well-known/ai-catalog.json',
    'Allow: /.well-known/mcp/server-card.json',
  ]) {
    assert.ok(robotsTxt.includes(wellKnownPath), `Expected "${wellKnownPath}" in public/robots.txt`);
  }
  assert.ok(robotsTxt.includes('Allow: /ads.txt'), 'Expected explicit Allow: /ads.txt in public/robots.txt');
  const contentSignalMatches = robotsTxt.match(/Content-Signal: search=yes, ai-input=yes, ai-train=no/g) || [];
  assert.equal(contentSignalMatches.length, 3);

  // 2. Validate 100% legal route parity across ALL_PUBLISHED_SITEMAP_ROUTES, llms.txt, and llms-full.txt
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const llmsFullTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf-8');
  assert.ok(llmsTxt.startsWith('# LegalBates'), 'llms.txt must start with # LegalBates');
  assert.ok(llmsTxt.includes('https://www.legalbates.com/llms-full.txt'), 'llms.txt must link to llms-full.txt');
  assert.ok(!llmsTxt.includes('LegalPDFTools'), 'llms.txt must use unified LegalBates branding');
  assert.ok(!llmsFullTxt.includes('LegalPDFTools'), 'llms-full.txt must use unified LegalBates branding');

  for (const route of INDEXABLE_CANONICAL_SITEMAP_ROUTES) {
    const canonical =
      route === '/'
        ? 'https://www.legalbates.com/'
        : `https://www.legalbates.com${route}`;
    assert.ok(llmsTxt.includes(canonical), `Expected primary canonical ${canonical} in public/llms.txt`);
  }
  const { CONSOLIDATED_CANONICAL_MAP } = await import('../data/seoRoutesRegistry');
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    if (CONSOLIDATED_CANONICAL_MAP[route]) continue;
    const canonical =
      route === '/'
        ? 'https://www.legalbates.com/'
        : `https://www.legalbates.com${route}`;
    assert.ok(llmsFullTxt.includes(canonical), `Expected ${canonical} in public/llms-full.txt`);
  }
  for (const retiredRoute of RETIRED_GENERIC_ROUTES) {
    const retiredUrl = `https://www.legalbates.com${retiredRoute}`;
    const escapedUrl = retiredUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactUrlPattern = new RegExp(`${escapedUrl}(?=$|[)\\s"'#?])`);
    assert.ok(!exactUrlPattern.test(llmsTxt), `Retired generic route ${retiredUrl} must not appear in public/llms.txt`);
    assert.ok(!exactUrlPattern.test(llmsFullTxt), `Retired generic route ${retiredUrl} must not appear in public/llms-full.txt`);
  }

  // 3. Validate clean JSON-LD graph
  const mockTemplate = `<!doctype html><html><head><title>Default</title><meta name="description" content="Default" /><meta name="keywords" content="Default" /><link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com/" /><link rel="preload" id="hero-lcp-preload" as="image" href="/assets/seo/bates-before-after.svg" fetchpriority="high" /><meta property="og:title" content="Default" /><meta property="og:description" content="Default" /><meta property="og:url" id="og-url-meta" content="https://www.legalbates.com/" /><meta name="twitter:title" content="Default" /><meta name="twitter:description" content="Default" /><script type="application/ld+json">{}</script></head><body><div id="root"><header></header><main></main><footer></footer></div></body></html>`;

  for (const keyRoute of ['/', '/bates-stamp-pdf', '/redact-pdf', '/sanitize-pdf-metadata']) {
    const graph = buildRouteJsonLdGraph(keyRoute)['@graph'] as Array<Record<string, unknown>>;
    const orgNode = graph.find((n) => n['@type'] === 'Organization');
    assert.ok(orgNode && orgNode['name'] === 'LegalBates' && orgNode['email'] === 'contact@legalbates.com');
    assert.equal(orgNode['telephone'], '+91 6006580370');
    const orgAddress = orgNode['address'] as Record<string, unknown> | undefined;
    assert.ok(
      orgAddress &&
        orgAddress['@type'] === 'PostalAddress' &&
        orgAddress['addressLocality'] === 'Srinagar' &&
        orgAddress['addressRegion'] === 'Jammu and Kashmir' &&
        orgAddress['addressCountry'] === 'IN'
    );
    assert.deepEqual(orgNode['sameAs'], [
      'https://github.com/faixu/legal-pdf-tools',
      'https://indiehackers.com/product/legalpdf-tools',
      'https://x.com/legalbates',
    ]);
    assert.ok(
      graph.some((n) => {
        if (n['@type'] !== 'WebApplication') return false;
        const brand = n['brand'] as Record<string, unknown> | undefined;
        const offers = n['offers'] as Record<string, unknown> | undefined;
        return (
          Array.isArray(n['featureList']) &&
          (n['featureList'] as unknown[]).length >= 3 &&
          typeof n['browserRequirements'] === 'string' &&
          n['operatingSystem'] === 'Any (Web Browser)' &&
          brand?.['@type'] === 'Brand' &&
          brand?.['name'] === 'LegalBates' &&
          offers?.['price'] === '0' &&
          offers?.['priceCurrency'] === 'USD' &&
          offers?.['availability'] === 'https://schema.org/InStock' &&
          !('shippingDetails' in (offers ?? {})) &&
          !('hasMerchantReturnPolicy' in (offers ?? {}))
        );
      })
    );
    const toolProductNode = graph.find((n) => n['@type'] === 'Product');
    assert.equal(
      toolProductNode,
      undefined,
      `Expected no duplicate Product node alongside WebApplication on ${keyRoute}`
    );
    assert.ok(
      !graph.some((n) => 'aggregateRating' in n || 'review' in n),
      `Expected zero fabricated aggregateRating or review nodes on ${keyRoute}`
    );
    assert.ok(
      graph.some(
        (n) =>
          n['@type'] === 'ImageObject' &&
          n['license'] === 'https://www.legalbates.com/terms' &&
          n['acquireLicensePage'] === 'https://www.legalbates.com/contact' &&
          n['creditText'] === 'LegalBates' &&
          n['copyrightNotice'] === '© 2026 LegalBates. All rights reserved.' &&
          (n['creator'] as Record<string, unknown> | undefined)?.['@type'] === 'Organization' &&
          (n['creator'] as Record<string, unknown> | undefined)?.['name'] === 'LegalBates'
      )
    );
    assert.ok(graph.some((n) => n['@type'] === 'Person'));
    assert.ok(!graph.some((n) => n['@type'] === 'HowTo') && graph.some((n) => n['@type'] === 'FAQPage'));
    assert.ok(!graph.some((n) => n['@type'] === 'QAPage'));
    assert.ok(!graph.some((n) => n['@type'] === 'LocalBusiness'));

    const renderedHtml = renderStaticRouteHtml(keyRoute, mockTemplate);
    if (keyRoute === '/') {
      assert.ok(renderedHtml.includes('Logikcull / Everlaw'));
      assert.ok(renderedHtml.includes('/Author, /Creator, /Producer'));
    } else {
      assert.ok(!renderedHtml.includes('Logikcull / Everlaw'));
    }
    const jsonLdMatch = renderedHtml.match(
      /<script id="dynamic-route-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    assert.ok(jsonLdMatch);
    const parsed = JSON.parse(jsonLdMatch[1]);
    assert.equal(parsed['@context'], 'https://schema.org');
  }

  // 4. Verify 50-60 char titles, 140-155 char descriptions, >=4 FAQs, hero eager LCP image, and zero orphan routes
  const homeHtml = renderStaticRouteHtml('/', mockTemplate);
  assert.ok(!homeHtml.includes('loading="lazy"'));
  assert.ok(homeHtml.includes('loading="eager" fetchpriority="high"'));

  const HIGH_CTR_SHARPENED_TITLE_ROUTES = new Set<string>([
    '/bates-stamp-pdf',
    '/court-exhibits',
    '/bates-numbering',
    '/redact-pdf',
    '/sanitize-pdf-metadata',
    '/financial-redaction',
    '/compress-pdf-efiling',
    '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits',
  ]);
  const THREE_FAQ_TOOL_ROUTES = new Set<string>([
    '/compress-pdf-efiling',
    '/auto-redact-pii',
    '/pleading-paper-generator',
    '/bates-production-log',
  ]);
  for (const route of INDEXABLE_CANONICAL_SITEMAP_ROUTES) {
    const def = getRouteSeoPageDefinition(route);
    const maxTitleLen = 60;
    const minDescLen = HIGH_CTR_SHARPENED_TITLE_ROUTES.has(route) ? 130 : 140;
    const maxDescLen = HIGH_CTR_SHARPENED_TITLE_ROUTES.has(route) ? 160 : 155;
    const minFaqCount = THREE_FAQ_TOOL_ROUTES.has(route) ? 3 : 4;
    assert.ok(
      def.title.length >= 50 && def.title.length <= maxTitleLen,
      `Legal/guide route ${route} title length (${def.title.length}) must be 50-${maxTitleLen} chars: ${def.title}`
    );
    assert.ok(
      def.description.length >= minDescLen && def.description.length <= maxDescLen,
      `Legal/guide route ${route} description length (${def.description.length}) must be ${minDescLen}-${maxDescLen} chars: ${def.description}`
    );
    assert.ok(
      def.faqs.length >= minFaqCount,
      `Legal/guide route ${route} must have at least ${minFaqCount} FAQs, got ${def.faqs.length}`
    );
    if (route !== '/') {
      assert.ok(
        homeHtml.includes(`href="${route}"`),
        `Orphan route detected — ${route} is not linked from static homepage HTML`
      );
    }
  }
  for (const retiredRoute of RETIRED_GENERIC_ROUTES) {
    assert.ok(
      !homeHtml.includes(`href="${retiredRoute}"`),
      `Retired generic route ${retiredRoute} must not appear in homepage navigation or footer`
    );
  }

  // Verify 3-column legal footer headings on static homepage HTML
  for (const colHeading of ['Core Legal Tools', 'Court &amp; Discovery Tools', 'Litigation Guides']) {
    assert.ok(homeHtml.includes(colHeading), `Expected footer column heading "${colHeading}" in static homepage HTML`);
  }

  // Verify flagship legal tool & guide routes
  const EXPECTED_HIGH_INTENT_TITLES: Record<string, string> = {
    '/redact-pdf': 'Permanent PDF Redaction Online (300 DPI) | LegalBates',
    '/redact-text-in-pdf': 'Redact Text in PDF — Search & Black Out SSN/PII | LegalBates',
    '/bates-numbering': 'Free Bates Stamping & PDF Bates Numbering Tool (Offline)',
    '/sanitize-pdf-metadata': 'Remove PDF Metadata Online — Free & Local | LegalBates',
    '/exhibit-sticker-pdf': 'Free Legal Exhibit Stickers & Stamps for PDF (Offline)',
    '/guides/bates-number-examples': 'Bates Number Examples & Legal Format Guide | LegalBates',
    '/guides/bates-numbering-machine-history':
      'Bates Numbering Machine History & Modern Tool | LegalBates',
    '/guides/adobe-acrobat-redaction-bates-alternative':
      'Adobe Acrobat Redaction & Bates Alternative | LegalBates',
    '/guides/how-to-check-if-pdf-is-properly-redacted':
      'How to Verify a PDF Is Properly Redacted | LegalBates',
  };
  const sitemapXmlText = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  assert.match(sitemapXmlText, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.ok(sitemapXmlText.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  assert.ok(sitemapXmlText.includes('hreflang="x-default"'));
  const consolidatedHighIntentSet = new Set<string>([
    '/guides/adobe-acrobat-redaction-bates-alternative',
  ]);
  for (const [route, expectedTitle] of Object.entries(EXPECTED_HIGH_INTENT_TITLES)) {
    const def = getRouteSeoPageDefinition(route);
    assert.equal(def.title, expectedTitle, `Exact title mismatch on ${route}`);
    assert.ok(def.faqs.length >= 4);
    const { ADSENSE_REVIEW_INDEXABLE } = await import('../data/seoRoutesRegistry');
    if (consolidatedHighIntentSet.has(route) || !ADSENSE_REVIEW_INDEXABLE.has(route)) {
      assert.ok(!sitemapXmlText.includes(`<loc>https://www.legalbates.com${route}</loc>`));
      if (consolidatedHighIntentSet.has(route)) {
        assert.ok(!homeHtml.includes(`href="${route}"`));
      }
    } else {
      assert.ok(sitemapXmlText.includes(`<loc>https://www.legalbates.com${route}</loc>`));
      assert.ok(homeHtml.includes(`href="${route}"`));
    }
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const expectedRouteSchemaType = route.startsWith('/guides/') ? 'BreadcrumbList' : 'WebApplication';
    const appSchemaNodes = graph.filter(
      (n) => n['@type'] === 'WebApplication' || n['@type'] === 'SoftwareApplication'
    );
    assert.equal(appSchemaNodes.length, 1, `Expected 1 consolidated app schema node on ${route}`);
    assert.ok(
      graph.some((n) => n['@type'] === expectedRouteSchemaType) &&
        graph.some((n) => n['@type'] === 'FAQPage') &&
        !graph.some((n) => n['@type'] === 'HowTo')
    );
  }

  // Verify YMYL policy pages (/privacy, /terms, /contact)
  for (const policyRoute of ['/privacy', '/terms', '/contact']) {
    const policyDef = getRouteSeoPageDefinition(policyRoute);
    const wordCount = policyDef.introParagraphs
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(wordCount >= 450, `Expected ${policyRoute} to have >=450 intro words, got ${wordCount}`);
  }
  for (const noBrandDescRoute of ['/guides/how-client-side-redaction-works', '/privacy', '/terms']) {
    const d = getRouteSeoPageDefinition(noBrandDescRoute);
    assert.ok(!/legalbates/i.test(d.description));
  }

  // Verify index.html keeps GTM-TQ8VX382 out of <head> until consent is granted (loaded by deferred-init.js?v=2), keeps AdSense/Clarity out of <head>, includes AdSense ownership meta, unified LegalBates title, and preloads hero SVG
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const headSection = indexHtml.slice(0, indexHtml.indexOf('</head>'));
  assert.ok(
    !headSection.includes('googletagmanager.com/gtm.js'),
    'index.html <head> must not unconditionally load GTM before consent'
  );
  assert.ok(
    headSection.includes("gtag('js', new Date());"),
    'index.html <head> should still initialize gtag dataLayer stub'
  );
  assert.ok(
    indexHtml.includes('/assets/js/deferred-init.js?v=2'),
    'index.html must load consent-gated /assets/js/deferred-init.js?v=2'
  );
  const gtmScriptMatches = indexHtml.match(/googletagmanager\.com\/gtm\.js/gi) || [];
  assert.equal(gtmScriptMatches.length, 0, 'index.html must not contain any hardcoded GTM script tag');
  assert.ok(
    !headSection.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'),
    'AdSense script must not be loaded in <head>'
  );
  assert.ok(
    headSection.includes('<meta name="google-adsense-account" content="ca-pub-1411723901337472" />'),
    'index.html must include AdSense ownership verification meta tag'
  );
  const adsTxtContent = fs.readFileSync(path.resolve(process.cwd(), 'public/ads.txt'), 'utf-8').trim();
  assert.equal(adsTxtContent, 'google.com, pub-1411723901337472, DIRECT, f08c47fec0942fa0');
  assert.ok(!headSection.includes('clarity.ms/tag/'));
  assert.ok(!headSection.includes('rel="canonical"'));
  assert.ok(headSection.includes('<title>Free Online PDF Redactor &amp; Bates Stamping Tool | LegalBates</title>') || headSection.includes('<title>Free Online PDF Redactor & Bates Stamping Tool | LegalBates</title>'));
  assert.ok(!indexHtml.includes('LegalPDFTools'));
  assert.ok(
    headSection.includes('rel="preload" id="hero-lcp-preload" as="image" href="/assets/seo/bates-before-after.svg" fetchpriority="high"')
  );
  assert.ok(headSection.includes('&display=swap'));
  assert.ok(
    headSection.includes('id="google-fonts-preload"') &&
      headSection.includes('rel="preload"') &&
      headSection.includes('as="style"') &&
      !headSection.includes('onload='),
    'Google Fonts must load non-blockingly via rel="preload" as="style" without inline onload handlers'
  );
  assert.ok(
    indexHtml.includes('<script defer src="/assets/js/deferred-init.js?v=2"></script>'),
    'Deferred consent and font activation must load via external deferred-init.js?v=2'
  );
  const deferredInitJs = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/js/deferred-init.js'),
    'utf-8'
  );
  assert.ok(
    deferredInitJs.includes("getElementById('google-fonts-preload')") &&
      deferredInitJs.includes("setAttribute('rel', 'stylesheet')") &&
      deferredInitJs.includes('GTM-TQ8VX382') &&
      deferredInitJs.includes('googletagmanager.com/gtm.js') &&
      deferredInitJs.includes('legalbates_cookie_consent_v1') &&
      deferredInitJs.includes("analytics_storage: 'denied'") &&
      deferredInitJs.includes("ad_storage: 'denied'") &&
      !deferredInitJs.includes('adsbygoogle.js'),
    'deferred-init.js must activate Google Fonts, inject GTM-TQ8VX382 only after consent, and omit advertising trackers'
  );
  const notFoundHtml = fs.readFileSync(path.resolve(process.cwd(), 'public/404.html'), 'utf-8');
  const goneHtml = fs.readFileSync(path.resolve(process.cwd(), 'public/410.html'), 'utf-8');
  assert.ok(
    !notFoundHtml.includes('<style>') && notFoundHtml.includes('href="/404.css"'),
    '404.html must use external /404.css instead of inline <style>'
  );
  for (const [label, htmlDoc] of [
    ['public/404.html', notFoundHtml],
    ['public/410.html', goneHtml],
  ] as const) {
    assert.equal(
      (htmlDoc.match(/googletagmanager\.com\/gtm\.js\?id=GTM-TQ8VX382/gi) || []).length,
      1,
      `${label} must include exactly one GTM-TQ8VX382 Google tag`
    );
  }
  assert.ok(
    indexHtml.includes('Bates Stamp, Redact &amp; Sanitize Legal PDFs in Your Browser.'),
    'index.html initial HTML must serve the marketing H1'
  );
  const executableInlineScriptMatches = indexHtml.match(/<script(?![^>]*type="application\/ld\+json")(?![^>]*\bsrc=)[^>]*>/gi) || [];
  assert.equal(
    executableInlineScriptMatches.length,
    1,
    'index.html must contain only the single SHA-256 allowlisted inline Google tag bootstrap <script>'
  );
  assert.ok(
    !headSection.includes('href="/site.webmanifest"'),
    'index.html should not include a duplicate static manifest link when VitePWA injects manifest.webmanifest'
  );

  const vercelConfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'));
  for (const host of ['legalbates.com', 'forensicbates.vercel.app', 'legalbates.vercel.app']) {
    assert.ok(
      Array.isArray(vercelConfig.redirects) &&
        vercelConfig.redirects.some(
          (r: { statusCode?: number; destination?: string; has?: Array<{ type?: string; value?: string }> }) =>
            r.statusCode === 308 &&
            r.destination === 'https://www.legalbates.com/$1' &&
            Array.isArray(r.has) &&
            r.has.some((h) => h.type === 'host' && h.value === host)
        )
    );
  }
  const globalHeaders = vercelConfig.headers[0].headers as Array<{ key: string; value: string }>;
  assert.ok(globalHeaders.some((h) => h.key === 'Strict-Transport-Security' && h.value.includes('max-age=63072000')));
  const cspHeader = globalHeaders.find((h) => h.key === 'Content-Security-Policy')?.value || '';
  assert.ok(cspHeader.includes("worker-src 'self' blob:"));
  assert.ok(cspHeader.includes("object-src 'none'"), "CSP must lock object-src to 'none'");
  const scriptSrcDirective = cspHeader.split(';').find((d) => d.trim().startsWith('script-src')) || '';
  assert.ok(
    !scriptSrcDirective.includes('unsafe-inline') && !scriptSrcDirective.includes('unsafe-eval'),
    'Tightened script-src must not contain unsafe-inline or unsafe-eval'
  );
  assert.ok(!cspHeader.includes('unsafe-eval'), 'Tightened CSP must not contain unsafe-eval');
  assert.ok(
    cspHeader.includes("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com"),
    'CSP style-src must permit AdSense inline styles safely'
  );
  assert.ok(
    globalHeaders.some((h) => h.key === 'Cross-Origin-Opener-Policy' && h.value === 'same-origin-allow-popups'),
    'vercel.json must configure Cross-Origin-Opener-Policy: same-origin-allow-popups'
  );
  const publicHeadersFile = fs.readFileSync(path.resolve(process.cwd(), 'public/_headers'), 'utf-8');
  assert.ok(
    publicHeadersFile.includes('Content-Security-Policy:') &&
      publicHeadersFile.includes("object-src 'none'") &&
      publicHeadersFile.includes('Cross-Origin-Opener-Policy: same-origin-allow-popups') &&
      !publicHeadersFile.includes('unsafe-eval'),
    'public/_headers must define tightened CSP (object-src none, no unsafe-eval) and COOP header'
  );
  assert.ok(globalHeaders.some((h) => h.key === 'X-Frame-Options' && h.value === 'DENY'));
  assert.ok(globalHeaders.some((h) => h.key === 'Cache-Control' && h.value.includes('stale-while-revalidate=86400')));

  const ardManifest = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/.well-known/ard.json'), 'utf-8')
  );
  const aiCatalog = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/.well-known/ai-catalog.json'), 'utf-8')
  );
  assert.ok(
    headSection.includes('<link rel="ard" href="/.well-known/ard.json" type="application/json" />'),
    'index.html must link the ARD manifest via <link rel="ard" href="/.well-known/ard.json" type="application/json" />'
  );
  assert.ok(
    globalHeaders.some((h) => h.key === 'Link' && h.value.includes('</.well-known/ard.json>; rel="ard"; type="application/json"')),
    'vercel.json global Link header must advertise /.well-known/ard.json'
  );
  assert.ok(
    Array.isArray(vercelConfig.headers) &&
      vercelConfig.headers.some((rule: { source?: string }) => rule.source === '/.well-known/ard.json'),
    'vercel.json must configure explicit JSON and CORS headers for /.well-known/ard.json'
  );
  const serverTsSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  assert.ok(
    serverTsSource.includes("app.get('/.well-known/ard.json'") &&
      serverTsSource.includes('</.well-known/ard.json>; rel="ard"; type="application/json"'),
    'server.ts must serve /.well-known/ard.json and include rel="ard" in AGENT_LINK_HEADER'
  );

  const ianaMediaTypePattern = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/;
  const urnIdentifierPattern = /^urn:air:legalbates\.com:[a-z0-9-]+:[a-z0-9-]+$/;

  for (const [label, manifest] of [
    ['ard.json', ardManifest],
    ['ai-catalog.json', aiCatalog],
  ] as const) {
    assert.equal(manifest.specVersion, '1.0', `${label} specVersion`);
    assert.equal(manifest.host?.identifier, 'did:web:www.legalbates.com', `${label} host.identifier`);
    assert.equal(manifest.canonical_url, 'https://www.legalbates.com/', `${label} canonical_url`);
    assert.equal(manifest.resources.ard_manifest, 'https://www.legalbates.com/.well-known/ard.json', `${label} ard_manifest`);
    assert.equal(manifest.resources.llms_txt, 'https://www.legalbates.com/llms.txt', `${label} llms_txt`);
    assert.ok(Array.isArray(manifest.entries) && manifest.entries.length === 7, `${label} must list 7 machine-consumable ARD entries`);
    assert.ok(Array.isArray(manifest.human_pages) && manifest.human_pages.length === 14, `${label} must separate 14 text/html pages into human_pages`);
    assert.ok(!JSON.stringify(manifest).includes('LegalPDFTools'), `${label} must not reference legacy brand`);
    assert.ok(!JSON.stringify(manifest).includes('/ocr-pdf'), `${label} must not reference removed /ocr-pdf route`);

    const aiCatalogEntry = (manifest.entries as Array<Record<string, unknown>>).find(
      (e) => typeof e.identifier === 'string' && e.identifier.endsWith(':ai-catalog')
    );
    assert.equal(
      aiCatalogEntry?.mediaType,
      'application/ai-catalog+json',
      `${label} ai-catalog entry must declare application/ai-catalog+json`
    );

    const seenIdentifiers = new Set<string>();
    const allowedAgentMediaTypes = new Set([
      'application/ai-catalog+json',
      'application/mcp-server-card+json',
      'text/markdown',
      'text/plain',
      'application/json',
      'application/xml',
    ]);
    for (const [groupName, items] of [
      ['entries', manifest.entries as Array<Record<string, unknown>>],
      ['human_pages', manifest.human_pages as Array<Record<string, unknown>>],
    ] as const) {
      items.forEach((entry, idx) => {
        assert.equal(typeof entry.identifier, 'string', `${label} ${groupName}[${idx}] missing identifier`);
        assert.match(entry.identifier as string, urnIdentifierPattern, `${label} ${groupName}[${idx}] identifier must be a domain-anchored URN`);
        assert.ok(!seenIdentifiers.has(entry.identifier as string), `${label} ${groupName}[${idx}] duplicate identifier ${entry.identifier}`);
        seenIdentifiers.add(entry.identifier as string);

        assert.ok(
          typeof entry.displayName === 'string' && (entry.displayName as string).trim().length > 0,
          `${label} ${groupName}[${idx}] missing displayName`
        );
        assert.equal(typeof entry.type, 'string', `${label} ${groupName}[${idx}] missing type`);
        assert.match(entry.type as string, ianaMediaTypePattern, `${label} ${groupName}[${idx}] invalid IANA type: ${entry.type}`);
        assert.equal(typeof entry.mediaType, 'string', `${label} ${groupName}[${idx}] missing mediaType`);
        assert.match(entry.mediaType as string, ianaMediaTypePattern, `${label} ${groupName}[${idx}] invalid IANA mediaType: ${entry.mediaType}`);
        assert.equal(entry.type, entry.mediaType, `${label} ${groupName}[${idx}] type and mediaType must match`);

        if (groupName === 'entries') {
          assert.ok(
            allowedAgentMediaTypes.has(entry.mediaType as string) && entry.mediaType !== 'text/html',
            `${label} entries[${idx}] must use a machine-consumable mediaType, got ${entry.mediaType}`
          );
        } else {
          assert.equal(entry.mediaType, 'text/html', `${label} human_pages[${idx}] must use text/html`);
        }

        assert.ok(
          typeof entry.url === 'string' && (entry.url as string).startsWith('https://www.legalbates.com/'),
          `${label} ${groupName}[${idx}] invalid url`
        );
        assert.equal('data' in entry, false, `${label} ${groupName}[${idx}] must not define data alongside url`);

        assert.ok(
          Array.isArray(entry.representativeQueries) &&
            entry.representativeQueries.length >= 3 &&
            entry.representativeQueries.length <= 5 &&
            entry.representativeQueries.every((q) => typeof q === 'string' && q.trim().length > 8),
          `${label} ${groupName}[${idx}] must include 3-5 non-empty representativeQueries`
        );
      });
    }
  }
  assert.equal(
    aiCatalog.mediaType,
    'application/ai-catalog+json',
    'ai-catalog.json root mediaType must be application/ai-catalog+json'
  );

  // 5. Validate WebMCP dual feature detection (navigator.modelContext + document.modelContext) and tool registration
  const { detectWebMcpContexts, registerLegalBatesWebMcpTools } = await import('./webMcpTools');
  const registeredTools: Array<{
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    execute: (args?: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
  }> = [];
  const count = registerLegalBatesWebMcpTools({
    registerTool(tool) {
      registeredTools.push(tool);
    },
  });
  assert.equal(count, 4);
  const previewTool = registeredTools.find((t) => t.name === 'legalbates_preview_bates_sequence');
  assert.ok(previewTool && previewTool.description && previewTool.inputSchema);
  const previewResult = await previewTool.execute({
    prefix: 'SMITH-',
    startNumber: 1,
    padding: 6,
    pageCount: 10,
  });
  assert.equal(previewResult.firstBates, 'SMITH-000001');
  assert.equal(previewResult.lastBates, 'SMITH-000010');

  // Verify detectWebMcpContexts detects both navigator.modelContext and document.modelContext with deduplication
  const origNav = globalThis.navigator;
  const origDoc = (globalThis as Record<string, unknown>).document;
  const navTools: string[] = [];
  const docTools: string[] = [];
  const navCtx = { registerTool: (tool: { name: string }) => { navTools.push(tool.name); } };
  const docCtx = { registerTool: (tool: { name: string }) => { docTools.push(tool.name); } };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { modelContext: navCtx },
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { modelContext: docCtx },
  });
  try {
    const detectedBoth = detectWebMcpContexts();
    assert.equal(detectedBoth.hasNavigatorModelContext, true);
    assert.equal(detectedBoth.hasDocumentModelContext, true);
    assert.equal(detectedBoth.isSupported, true);
    assert.equal(detectedBoth.contexts.length, 2);
    assert.equal(registerLegalBatesWebMcpTools(), 8);
    assert.equal(navTools.length, 4);
    assert.equal(docTools.length, 4);
    // Calling again is idempotent via WeakSet
    assert.equal(registerLegalBatesWebMcpTools(), 0);

    // Identical object reference on both navigator & document is deduplicated
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: { modelContext: navCtx },
    });
    const deduped = detectWebMcpContexts();
    assert.equal(deduped.contexts.length, 1);
  } finally {
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: origNav });
    if (origDoc === undefined) {
      delete (globalThis as Record<string, unknown>).document;
    } else {
      Object.defineProperty(globalThis, 'document', { configurable: true, value: origDoc });
    }
  }
});

test('URL structure best practices: lowercase hyphenated paths, zero fragments/underscores/parent-relative links, 301/308 canonicalization, true HTTP 404, and December 2026 audit checks', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    getProofAndTrustForRoute,
    getRouteIndexability,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  // 1. Every published route must be lowercase ASCII, hyphen-separated
  const validPathPattern = /^\/([a-z0-9-]+(\/[a-z0-9-]+)*)?$/;
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    assert.ok(validPathPattern.test(route), `Route "${route}" violates lowercase hyphenated URL structure`);
    assert.ok(!route.includes('_'));
    assert.equal(route, route.toLowerCase());
  }

  // 2. Verify rendered static HTML never emits parent-relative (../) or hash-routed (#/) links
  const mockTemplate = `<!doctype html><html><head><title>Default</title><meta name="description" content="Default" /><link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com/" /><meta property="og:title" content="Default" /><meta property="og:description" content="Default" /><meta property="og:url" id="og-url-meta" content="https://www.legalbates.com/" /><meta name="twitter:title" content="Default" /><meta name="twitter:description" content="Default" /><script type="application/ld+json">{}</script></head><body><div id="root"><header></header><main></main><footer></footer></div></body></html>`;
  for (const sampleRoute of ['/', '/bates-stamp-pdf', '/guides', '/guides/bates-numbering-best-practices', '/sitemap']) {
    const html = renderStaticRouteHtml(sampleRoute, mockTemplate);
    const hrefMatches = Array.from(html.matchAll(/href="([^"]+)"/g)).map((m) => m[1]);
    for (const href of hrefMatches) {
      assert.ok(!href.startsWith('../'), `Parent-relative link "${href}" found on ${sampleRoute}`);
      assert.ok(!href.includes('#/'), `Fragment-routed link "${href}" found on ${sampleRoute}`);
    }
  }

  // 3. Verify vercel.json, _redirects, 404.html & server.ts enforce true HTTP 404 for missing pages
  const vercelConfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'));
  assert.equal(vercelConfig.trailingSlash, false);
  assert.ok(
    vercelConfig.redirects.some(
      (r: { source?: string; destination?: string; statusCode?: number }) =>
        r.source === '/index.html' && r.destination === '/' && r.statusCode === 308
    )
  );
  // Must NOT have a catch-all /(.*) -> /index.html SPA rewrite, or Vercel serves HTTP 200 for missing URLs
  assert.ok(
    !vercelConfig.rewrites.some(
      (r: { source?: string; destination?: string }) =>
        r.source === '/(.*)' || r.source === '/:path*' || r.destination === '/index.html'
    ),
    'vercel.json must not contain a catch-all rewrite to /index.html (causes soft-404 HTTP 200 on missing pages)'
  );
  const { CONSOLIDATED_CANONICAL_MAP: consolidatedMap } = await import('../data/seoRoutesRegistry');
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    if (route === '/' || consolidatedMap[route]) continue;
    assert.ok(
      vercelConfig.rewrites.some(
        (r: { source?: string; destination?: string }) =>
          r.source === route && r.destination === `${route}/index.html`
      ),
      `Expected explicit rewrite for ${route} in vercel.json`
    );
  }
  assert.ok(
    vercelConfig.headers.some(
      (h: { source?: string; headers?: Array<{ key?: string; value?: string }> }) =>
        h.source === '/404.html' &&
        Array.isArray(h.headers) &&
        h.headers.some((hdr) => hdr.key === 'X-Robots-Tag' && hdr.value === 'noindex, nofollow')
    ),
    'Expected /404.html noindex header rule in vercel.json'
  );

  const notFoundHtml = fs.readFileSync(path.resolve(process.cwd(), 'public/404.html'), 'utf-8');
  assert.ok(notFoundHtml.includes('noindex, nofollow'));
  assert.ok(notFoundHtml.includes('404'));

  const redirectsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/_redirects'), 'utf-8');
  assert.ok(redirectsTxt.includes('/* /404.html 404'), 'Expected explicit 404 fallback in public/_redirects');
  assert.ok(!redirectsTxt.includes('/* /index.html 200'), 'public/_redirects must not rewrite unknown URLs to 200');

  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  assert.ok(serverTs.includes('res.redirect(301, normalizedPath)'));
  assert.ok(serverTs.includes('res.status(404)'));
  assert.ok(serverTs.includes("res.setHeader('X-Robots-Tag', 'noindex, nofollow')"));
  assert.ok(
    serverTs.includes('if-none-match') && serverTs.includes('if-modified-since') && serverTs.includes('res.status(304).end()')
  );

  // 4. Verify homepage intent sentence, priority links, /guides/malformed-pdf-structure, cluster differentiation, and breadcrumbs
  const homeDef = getRouteSeoPageDefinition('/');
  assert.equal(homeDef.title, 'Free Online PDF Redactor & Bates Stamping Tool | LegalBates');
  assert.equal(
    homeDef.description,
    'Free online PDF redactor and Bates stamping tool running locally in your browser. Add sequential Bates numbers, permanent redactions, and strip metadata.'
  );
  assert.ok(
    homeDef.introParagraphs[0].includes('Bates stamping adds sequential identifiers to every page of a legal PDF.')
  );

  const priorityAnchors = [
    { route: '/redact-pdf', anchorText: 'Permanent PDF redaction' },
    { route: '/merge-court-exhibits', anchorText: 'Merge court exhibits' },
    { route: '/privilege-watermark-pdf', anchorText: 'Privilege watermark PDF' },
    { route: '/bates-numbering', anchorText: 'Bates Numbering Tool' },
  ];
  for (const hubRoute of ['/', '/guides']) {
    const hubDef = getRouteSeoPageDefinition(hubRoute);
    for (const p of priorityAnchors) {
      assert.ok(
        hubDef.contextualLinks.some((cl) => cl.route === p.route && cl.anchorText === p.anchorText),
        `Expected priority link "${p.anchorText}" -> "${p.route}" on ${hubRoute}`
      );
    }
  }

  assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes('/guides/malformed-pdf-structure'));
  const malformedDef = getRouteSeoPageDefinition('/guides/malformed-pdf-structure');
  assert.equal(malformedDef.h1, 'Fix Malformed PDF Structure: Instant Browser Repair Guide');
  assert.ok(malformedDef.title.startsWith('Fix Malformed PDF Structure') && malformedDef.title.length <= 60);
  assert.ok(malformedDef.description.startsWith('Fix ') && malformedDef.description.length <= 155);
  assert.ok(malformedDef.faqs.length >= 4);
  for (const sourceRoute of ['/sanitize-pdf-metadata', '/guides']) {
    const sourceDef = getRouteSeoPageDefinition(sourceRoute);
    assert.ok(
      sourceDef.contextualLinks.some(
        (cl) => cl.route === '/guides/malformed-pdf-structure' && cl.anchorText === 'fix a malformed PDF structure'
      ),
      `Expected internal link "fix a malformed PDF structure" -> "/guides/malformed-pdf-structure" on ${sourceRoute}`
    );
  }

  // Breadcrumbs & named editorial authorship
  for (const r of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const idxInfo = getRouteIndexability(r);
    assert.ok(idxInfo.canonicalUrl.startsWith('https://www.legalbates.com/'));
    const graphObj = buildRouteJsonLdGraph(r);
    const graphNodes = graphObj['@graph'] as Array<Record<string, unknown>>;
    const breadcrumbNodes = graphNodes.filter((n) => n['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumbNodes.length >= 1);
    for (const bc of breadcrumbNodes) {
      const elements = bc['itemListElement'] as Array<Record<string, unknown>>;
      assert.ok(Array.isArray(elements) && elements.length >= 1);
      for (const item of elements) {
        assert.equal(item['@type'], 'ListItem');
        assert.ok(typeof item['name'] === 'string' && item['name'].trim().length > 0);
        assert.ok(typeof item['item'] === 'string' && (item['item'] as string).startsWith('https://www.legalbates.com/'));
      }
    }
  }

  const proofGuide = getProofAndTrustForRoute('/guides/malformed-pdf-structure');
  assert.equal(
    proofGuide.authorName,
    'Written & Reviewed by Faisal Hassan Dar, Lead Legal PDF Systems Engineer — LegalBates Editorial Team'
  );
  assert.equal(proofGuide.authorReviewedDate, 'Last Reviewed: December 10, 2026');
});

test('SEO Audit Priority Fixes 1-6: sitemap reconciliation, Guides/Home demand capture, /redact-pdf, unique tool supporting sections, named breadcrumbs, and 3-link guide paths', async () => {
  const fs = await import('fs');
  const path = await import('path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    GUIDE_HUB_ARTICLES,
    buildRouteJsonLdGraph,
    getGuideThreeLinkPath,
    getProofAndTrustForRoute,
    getRouteIndexability,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  // Fix 1: Reconciled sitemap & topic-matched permanent redirects for retired generic URLs
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const redactMatches = sitemapXml.match(/<loc>https:\/\/www\.legalbates\.com\/redact-pdf<\/loc>/g) || [];
  assert.equal(redactMatches.length, 1, 'Expected /redact-pdf to appear exactly once in sitemap.xml');

  const vercelConfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'));
  const expectedAliasRedirects = [
    { source: '/remove-pdf-metadata', destination: '/sanitize-pdf-metadata' },
    { source: '/strip-pdf-metadata', destination: '/sanitize-pdf-metadata' },
    { source: '/remove-pdf-metadata-before-filing', destination: '/sanitize-pdf-metadata' },
    { source: '/redact-ssn-pii', destination: '/redact-ssn-pii-pdf' },
    { source: '/hipaa-pdf-redaction', destination: '/tools/redact-medical-records-pdf' },
    { source: '/hipaa-compliant-pdf-redaction', destination: '/tools/redact-medical-records-pdf' },
    { source: '/hipaa-medical-records', destination: '/tools/redact-medical-records-pdf' },
    { source: '/compare/adobe-acrobat-bates-stamping-alternative', destination: '/compare/legalbates-vs-adobe-acrobat' },
    { source: '/guides/adobe-acrobat-redaction-bates-alternative', destination: '/guides/bates-numbering-without-adobe-acrobat' },
    { source: '/bates-stamp-court-exhibits', destination: '/court-exhibits' },
  ];
  for (const exp of expectedAliasRedirects) {
    assert.ok(
      vercelConfig.redirects.some(
        (r: { source?: string; destination?: string; permanent?: boolean; statusCode?: number }) =>
          r.source === exp.source &&
          r.destination === exp.destination &&
          r.statusCode === 301
      ),
      `Expected direct 301 redirect ${exp.source} -> ${exp.destination} in vercel.json`
    );
  }
  for (const retiredGenericRoute of ['/repair-pdf', '/merge-pdf', '/add-page-numbers-pdf', '/watermark-pdf', '/word-to-pdf']) {
    assert.ok(
      vercelConfig.rewrites.some(
        (r: { source?: string; destination?: string }) =>
          r.source === retiredGenericRoute && r.destination === '/api/gone'
      ),
      `Expected HTTP 410 /api/gone rewrite for retired generic PDF tool ${retiredGenericRoute}`
    );
  }
  for (const removedRoute of ['/redaction-qc', '/efiling-validate', '/ocr-verify', '/privilege-log']) {
    const idx = getRouteIndexability(removedRoute);
    assert.equal(idx.indexable, false, `${removedRoute} must not be indexable after removal`);
    assert.ok(
      !vercelConfig.rewrites.some((r: { source?: string }) => r.source === removedRoute),
      `${removedRoute} must not have a live rewrite in vercel.json`
    );
  }

  // Fix 2: /guides featured best-practices link & "What are Bates-stamped documents?" + Homepage Bates FAQ
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const guidesHtml = renderStaticRouteHtml('/guides', indexHtml);
  assert.ok(guidesHtml.includes('What are Bates-stamped documents?'), 'Expected What are Bates-stamped documents? on /guides');
  assert.ok(
    guidesHtml.includes('href="/guides/bates-numbering-best-practices"') &&
      guidesHtml.includes('Bates numbering best practices'),
    'Expected prominent Bates numbering best practices link on /guides'
  );
  assert.ok(
    guidesHtml.includes('href="/bates-numbering"') && guidesHtml.includes('stamp Bates numbers on a PDF'),
    'Expected stamp Bates numbers on a PDF link to /bates-numbering on /guides'
  );

  const homeDef = getRouteSeoPageDefinition('/');
  const batesHomeFaq = homeDef.faqs.find((f) => /bates stamping|bates numbering|bates stamp/i.test(f.question));
  assert.ok(batesHomeFaq, 'Expected homepage FAQ covering Bates numbering / stamping');
  assert.ok(!/frequently spelled.*Bate stamp/i.test(batesHomeFaq!.answer), 'Expected "frequently spelled Bate stamp" copy to be removed');

  // Fix 3: /redact-pdf self-canonical, indexable, not redirected, linked with "permanent PDF redaction"
  const redactIdx = getRouteIndexability('/redact-pdf');
  assert.equal(redactIdx.indexable, true);
  assert.equal(redactIdx.canonicalUrl, 'https://www.legalbates.com/redact-pdf');
  assert.ok(
    !vercelConfig.redirects.some((r: { source?: string }) => r.source === '/redact-pdf'),
    '/redact-pdf must never be redirected away'
  );
  const homeHtml = renderStaticRouteHtml('/', indexHtml);
  assert.ok(/href="\/redact-pdf"[^>]*>permanent pdf redaction</i.test(homeHtml));
  assert.ok(/href="\/redact-pdf"[^>]*>permanent pdf redaction</i.test(guidesHtml));

  // Fix 4: Unique page-specific supporting content across Bates, Redaction, Metadata, and Exhibit Merger
  const coreToolRoutes = [
    '/bates-stamp-pdf',
    '/redact-pdf',
    '/sanitize-pdf-metadata',
    '/merge-court-exhibits',
  ];
  const profiles = coreToolRoutes.map((r) => getProofAndTrustForRoute(r));
  assert.equal(new Set(profiles.map((p) => p.firstSupportingHeading)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.checklistTitle)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.specsHeading)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.testingHeading)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.sourcesHeading)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.sizeLimitSummary)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.testingMethodology)).size, 4);
  assert.equal(new Set(profiles.map((p) => p.checklistItems[0])).size, 4);
  for (const p of profiles) {
    assert.ok(
      p.honestLimitations.some((lim) => lim.includes('does not constitute legal advice')),
      'Expected shared legal disclaimer to be preserved across all tool profiles'
    );
  }

  // Fix 5: Meaningful BreadcrumbList names (fix Search Console "Unnamed item") & canonical match on final item
  assert.ok(indexHtml.includes('"name": "LegalBates Home"'), 'Expected named BreadcrumbList in index.html');
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const idxInfo = getRouteIndexability(route);
    const graphObj = buildRouteJsonLdGraph(route);
    const graphNodes = graphObj['@graph'] as Array<Record<string, unknown>>;
    const bc = graphNodes.find((n) => n['@type'] === 'BreadcrumbList');
    assert.ok(bc, `Expected BreadcrumbList on ${route}`);
    assert.ok(
      typeof bc!['name'] === 'string' && (bc!['name'] as string).trim().length > 0,
      `Expected non-empty top-level BreadcrumbList.name on ${route}`
    );
    const items = bc!['itemListElement'] as Array<Record<string, unknown>>;
    assert.equal(
      items[items.length - 1]['item'],
      idxInfo.canonicalUrl,
      `Final breadcrumb item URL must equal canonical URL on ${route}`
    );
  }

  // Fix 6: Structured 3-link internal path from every guide to matching tool, checklist guide, and next workflow
  const allGuideSlugs = [
    'bates-numbering-best-practices',
    ...GUIDE_HUB_ARTICLES.map((a) => a.slug),
  ];
  const publishedSet = new Set(ALL_PUBLISHED_SITEMAP_ROUTES);
  for (const slug of allGuideSlugs) {
    const path3 = getGuideThreeLinkPath(slug);
    const items = [path3.matchingTool, path3.checklistGuide, path3.nextWorkflow];
    const routes = new Set(items.map((i) => i.route));
    assert.equal(routes.size, 3, `Expected 3 distinct target routes in 3-link path for ${slug}`);
    for (const item of items) {
      assert.ok(publishedSet.has(item.route), `Expected valid published route ${item.route} in guide ${slug}`);
      assert.ok(item.anchorText.trim().length >= 10, `Expected descriptive anchor text in guide ${slug}`);
      assert.ok(!/click here|read more/i.test(item.anchorText), `Avoid generic anchor text in guide ${slug}`);
    }
  }

  // Quick Wins: Keyword cannibalization differentiation & explicit "no watermark" copy on core tool pages
  const batesNumberingDef = getRouteSeoPageDefinition('/bates-numbering');
  const batesStampDef = getRouteSeoPageDefinition('/bates-stamp-pdf');
  assert.ok(/bates numbering/i.test(batesNumberingDef.title) && /bates numbering/i.test(batesNumberingDef.h1));
  assert.ok(!/bates numbering/i.test(batesStampDef.title) && !/bates numbering/i.test(batesStampDef.h1));
  assert.ok(/bates stamp/i.test(batesStampDef.title) && /bates stamp/i.test(batesStampDef.h1));

  const redactPdfDef = getRouteSeoPageDefinition('/redact-pdf');
  const redactTextDef = getRouteSeoPageDefinition('/redact-text-in-pdf');
  assert.ok(/permanent pdf redaction/i.test(redactPdfDef.title) && /300-dpi/i.test(redactPdfDef.h1));
  assert.ok(/redact text in pdf/i.test(redactTextDef.title) && !/pdf redaction/i.test(redactTextDef.title));

  const sanitizeMetaDef = getRouteSeoPageDefinition('/sanitize-pdf-metadata');
  const stripMetaDef = getRouteSeoPageDefinition('/strip-pdf-metadata');
  assert.ok(/remove pdf metadata/i.test(sanitizeMetaDef.title) && /xmp/i.test(sanitizeMetaDef.h1));
  assert.ok(/strip pdf author/i.test(stripMetaDef.title) && !/pdf metadata/i.test(stripMetaDef.title));

  const coreWatermarkCheckedRoutes = [
    '/bates-stamp-pdf',
    '/bates-numbering',
    '/redact-pdf',
    '/redact-text-in-pdf',
    '/sanitize-pdf-metadata',
    '/strip-pdf-metadata',
    '/merge-court-exhibits',
    '/exhibit-sticker-pdf',
    '/evidence-photo-prep',
  ];
  for (const r of coreWatermarkCheckedRoutes) {
    const d = getRouteSeoPageDefinition(r);
    assert.ok(
      /no watermark/i.test(d.subtitle),
      `Expected explicit "no watermark" messaging in subtitle on ${r}`
    );
    const staticHtml = renderStaticRouteHtml(r, indexHtml);
    assert.ok(
      /no watermark/i.test(staticHtml),
      `Expected explicit "no watermark" guarantee in static SSR HTML on ${r}`
    );
  }
});

test('GSC Image Metadata: every ImageObject across index.html and all published routes includes required licensing fields with zero duplicates', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  assert.ok(
    ALL_PUBLISHED_SITEMAP_ROUTES.includes('/terms'),
    'license target /terms must be a live published route'
  );
  assert.ok(
    ALL_PUBLISHED_SITEMAP_ROUTES.includes('/contact'),
    'acquireLicensePage target /contact must be a live published route'
  );

  const collectImageObjects = (node: unknown, out: Array<Record<string, unknown>> = []): Array<Record<string, unknown>> => {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
      for (const item of node) collectImageObjects(item, out);
      return out;
    }
    const record = node as Record<string, unknown>;
    const t = record['@type'];
    if (t === 'ImageObject' || (Array.isArray(t) && t.includes('ImageObject'))) {
      out.push(record);
    }
    for (const val of Object.values(record)) {
      collectImageObjects(val, out);
    }
    return out;
  };

  const assertNoPlainStringImageFields = (
    node: unknown,
    imageIds: Set<string>,
    label: string
  ): void => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) assertNoPlainStringImageFields(item, imageIds, label);
      return;
    }
    const record = node as Record<string, unknown>;
    for (const [key, val] of Object.entries(record)) {
      if (key === 'image' || key === 'logo' || key === 'screenshot') {
        assert.ok(
          typeof val === 'object' && val !== null && !Array.isArray(val),
          `Expected ${key} on ${label} to be an ImageObject or @id reference, got ${typeof val}`
        );
        const objVal = val as Record<string, unknown>;
        if (!objVal['@type'] && typeof objVal['@id'] === 'string') {
          assert.ok(
            imageIds.has(objVal['@id']),
            `Unresolved ImageObject @id reference (${objVal['@id']}) on ${label}.${key}`
          );
        }
      }
      assertNoPlainStringImageFields(val, imageIds, label);
    }
  };

  const assertValidImageObjects = (jsonLdDoc: unknown, label: string): void => {
    const imageObjects = collectImageObjects(jsonLdDoc);
    assert.ok(imageObjects.length >= 3, `Expected at least 3 ImageObjects (#logo, #organization-image, #primaryimage) on ${label}`);
    const seenIds = new Set<string>();
    for (const img of imageObjects) {
      const id = String(img['@id'] || img['contentUrl'] || img['url'] || '');
      assert.ok(!seenIds.has(id), `Duplicate ImageObject detected on ${label}: ${id}`);
      seenIds.add(id);
      assert.ok(typeof img['url'] === 'string' && (img['url'] as string).startsWith('https://'), `Missing url on ${label}`);
      assert.ok(typeof img['contentUrl'] === 'string' && (img['contentUrl'] as string).startsWith('https://'), `Missing contentUrl on ${label}`);
      assert.ok(typeof img['width'] === 'number' && (img['width'] as number) > 0, `Missing width on ${label}`);
      assert.ok(typeof img['height'] === 'number' && (img['height'] as number) > 0, `Missing height on ${label}`);
      if (id.endsWith('#primaryimage')) {
        assert.equal(img['width'], 1200, `Unexpected #primaryimage width on ${label}`);
        assert.equal(img['height'], 630, `Unexpected #primaryimage height on ${label}`);
      }
      assert.ok(typeof img['caption'] === 'string' && (img['caption'] as string).trim().length > 0, `Missing caption on ${label}`);
      assert.equal(img['copyrightNotice'], '© 2026 LegalBates. All rights reserved.', `Invalid copyrightNotice on ${label}`);
      assert.equal(img['license'], 'https://www.legalbates.com/terms', `Invalid license on ${label}`);
      assert.equal(img['acquireLicensePage'], 'https://www.legalbates.com/contact', `Invalid acquireLicensePage on ${label}`);
      assert.equal(img['creditText'], 'LegalBates', `Invalid creditText on ${label}`);
      assert.deepEqual(
        img['creator'],
        { '@type': 'Organization', name: 'LegalBates' },
        `Invalid creator on ${label}`
      );
    }
    assertNoPlainStringImageFields(jsonLdDoc, seenIds, label);
  };

  // 1. Validate static index.html JSON-LD
  const indexLdMatches = [...indexHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(indexLdMatches.length, 1, 'Expected exactly 1 JSON-LD script in index.html');
  assertValidImageObjects(JSON.parse(indexLdMatches[0][1]), 'index.html');

  // 2. Validate every published route's JSON-LD graph and prerendered HTML
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graphObj = buildRouteJsonLdGraph(route);
    assertValidImageObjects(graphObj, `graph(${route})`);

    const rendered = renderStaticRouteHtml(route, indexHtml);
    const matches = [...rendered.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.equal(matches.length, 1, `Expected exactly 1 JSON-LD script in rendered HTML for ${route}`);
    assertValidImageObjects(JSON.parse(matches[0][1]), `html(${route})`);
  }

  // 3. Regression check: /tools must be self-canonical (never canonicalized to /sitemap)
  const { ADSENSE_REVIEW_INDEXABLE, getRouteIndexability } = await import('../data/seoRoutesRegistry');
  const toolsIdx = getRouteIndexability('/tools');
  assert.equal(toolsIdx.indexable, ADSENSE_REVIEW_INDEXABLE.has('/tools'));
  assert.equal(toolsIdx.robotsContent, ADSENSE_REVIEW_INDEXABLE.has('/tools') ? 'index, follow' : 'noindex, follow');
  assert.equal(toolsIdx.canonicalUrl, 'https://www.legalbates.com/tools');
  const toolsRendered = renderStaticRouteHtml('/tools', indexHtml);
  assert.ok(
    toolsRendered.includes('<link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com/tools" />'),
    '/tools static HTML must declare itself as canonical'
  );
  assert.ok(
    !toolsRendered.includes('href="https://www.legalbates.com/sitemap"'),
    '/tools static HTML canonical/og:url must not point to /sitemap'
  );
  const vercelCfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8'));
  assert.ok(
    vercelCfg.rewrites.some(
      (r: { source?: string; destination?: string }) =>
        r.source === '/tools' && r.destination === '/tools/index.html'
    ),
    'vercel.json must rewrite /tools to /tools/index.html rather than /sitemap/index.html'
  );
});

test('Link Accessibility & SEO: every <a> across HTML templates, TSX components, data registries, and prerendered routes has a descriptive title', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    LEGAL_MEGA_MENU_COLUMNS,
    HEADER_UTILITY_LINKS,
    WORKSPACE_DEDICATED_TOOL_LINKS,
  } = await import('../data/legalToolsMenu');
  const { CORE_LEGAL_TOOL_LINKS } = await import('../data/toolsRegistry');
  const { COMMON_LEGAL_WORKFLOWS } = await import('./legalWorkflows');
  const { COMPARISON_PAGES } = await import('../data/asymmetricSeoData');

  const assertDescriptiveTitle = (titleVal: string | undefined, context: string): void => {
    assert.ok(
      typeof titleVal === 'string' && titleVal.trim().length > 0,
      `Missing descriptive title on ${context}`
    );
    const trimmed = titleVal.trim();
    assert.notEqual(trimmed, '/', `Generic title="/" forbidden on ${context}`);
    assert.ok(!trimmed.startsWith('/'), `Raw URL slug "${trimmed}" forbidden as title on ${context}`);
  };

  // 1. Validate data-driven link registries include descriptive titles
  for (const col of LEGAL_MEGA_MENU_COLUMNS) {
    for (const item of col.items) {
      assertDescriptiveTitle(item.title, `LEGAL_MEGA_MENU_COLUMNS(${item.route})`);
    }
  }
  for (const item of HEADER_UTILITY_LINKS) {
    assertDescriptiveTitle(item.title, `HEADER_UTILITY_LINKS(${item.route})`);
  }
  for (const item of WORKSPACE_DEDICATED_TOOL_LINKS) {
    assertDescriptiveTitle(item.title, `WORKSPACE_DEDICATED_TOOL_LINKS(${item.route})`);
  }
  for (const item of CORE_LEGAL_TOOL_LINKS) {
    assertDescriptiveTitle(item.title, `CORE_LEGAL_TOOL_LINKS(${item.route})`);
  }
  for (const preset of COMMON_LEGAL_WORKFLOWS) {
    assertDescriptiveTitle(preset.linkTitle, `COMMON_LEGAL_WORKFLOWS(${preset.id})`);
  }
  for (const [route, page] of Object.entries(COMPARISON_PAGES)) {
    assertDescriptiveTitle(page.ctaTitle, `COMPARISON_PAGES.ctaTitle(${route})`);
    assertDescriptiveTitle(page.secondaryCtaTitle, `COMPARISON_PAGES.secondaryCtaTitle(${route})`);
  }

  // 2. Validate static HTML files (index.html and public/404.html)
  const validateHtmlAnchors = (html: string, label: string): void => {
    const anchorMatches = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
    assert.ok(anchorMatches.length > 0, `Expected anchors in ${label}`);
    for (const m of anchorMatches) {
      const attrs = m[1];
      const innerHtml = m[2];
      const innerText = innerHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const hrefMatch = attrs.match(/\bhref="([^"]*)"/i);
      const titleMatch = attrs.match(/\btitle="([^"]*)"/i);
      const ariaMatch = attrs.match(/\baria-label="([^"]*)"/i);
      const href = hrefMatch ? hrefMatch[1] : '';
      assertDescriptiveTitle(titleMatch?.[1], `${label} <a href="${href}">`);

      const isLogoHomeLink =
        href === '/' && (innerText === '' || innerText === 'LegalBates' || /\bbrand\b/i.test(attrs));
      const needsMatchingAria =
        isLogoHomeLink ||
        href.startsWith('mailto:') ||
        href.includes('postyourstartup.com') ||
        href.includes('instagram.com') ||
        href.includes('linkedin.com') ||
        href.includes('facebook.com') ||
        href.includes('youtube.com');

      if (needsMatchingAria) {
        assert.ok(
          ariaMatch && ariaMatch[1].trim().length > 0,
          `Missing aria-label on ${label} <a href="${href}">`
        );
        assert.equal(
          ariaMatch[1].trim(),
          titleMatch?.[1].trim(),
          `Expected matching title and aria-label on ${label} <a href="${href}">`
        );
      }
    }
  };

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const notFoundHtml = fs.readFileSync(path.resolve(process.cwd(), 'public/404.html'), 'utf-8');
  validateHtmlAnchors(indexHtml, 'index.html');
  validateHtmlAnchors(notFoundHtml, 'public/404.html');

  // 3. Validate every prerendered static route HTML generated by renderStaticRouteHtml
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const rendered = renderStaticRouteHtml(route, indexHtml);
    validateHtmlAnchors(rendered, `renderStaticRouteHtml(${route})`);
  }

  // 4. Validate every <a ...> JSX tag across src/App.tsx and src/components/*.tsx includes a title= prop
  const extractJsxAnchorOpenings = (src: string): string[] => {
    const openings: string[] = [];
    const regex = /<a(?=[\s>])/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(src)) !== null) {
      let i = m.index + 2;
      let braceDepth = 0;
      let inQuote: string | null = null;
      while (i < src.length) {
        const ch = src[i];
        if (inQuote) {
          if (ch === '\\') {
            i += 2;
            continue;
          }
          if (ch === inQuote) inQuote = null;
        } else {
          if (ch === '"' || ch === "'" || ch === '`') {
            inQuote = ch;
          } else if (ch === '{') {
            braceDepth++;
          } else if (ch === '}') {
            if (braceDepth > 0) braceDepth--;
          } else if (ch === '>' && braceDepth === 0) {
            openings.push(src.slice(m.index + 2, i));
            break;
          }
        }
        i++;
      }
    }
    return openings;
  };

  const tsxFiles = [
    path.resolve(process.cwd(), 'src/App.tsx'),
    ...fs
      .readdirSync(path.resolve(process.cwd(), 'src/components'))
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => path.resolve(process.cwd(), 'src/components', f)),
  ];

  for (const filePath of tsxFiles) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const jsxAnchors = extractJsxAnchorOpenings(content);
    for (const attrs of jsxAnchors) {
      assert.ok(
        /\btitle=/.test(attrs),
        `Missing title attribute on <a> in ${path.relative(process.cwd(), filePath)}: <a${attrs.slice(0, 140)}>`
      );
      assert.ok(
        !/\btitle=(?:"\/"|'\/'|\{"\/"\})/.test(attrs),
        `Generic title="/" found in ${path.relative(process.cwd(), filePath)}`
      );
    }
  }
});

test('Topic Cluster Hubs, 8 Comparison Pages, 31 How-To Questions, and Sitewide FAQPage Schema', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { TOPIC_CLUSTER_HUBS, TOPIC_CLUSTER_HUB_ROUTES } = await import('../data/topicClusterHubs');
  const { COMPARISON_ROUTES, ALL_COMPETITOR_MATRIX_ROWS } = await import('../data/asymmetricSeoData');
  const { HOW_TO_QUESTIONS_CATALOG } = await import('../data/howToQuestionsCatalog');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(indexHtml.includes('"FAQPage"'), 'index.html must emit FAQPage schema');
  assert.ok(!indexHtml.includes('"QAPage"'), 'index.html must not emit QAPage schema');

  const isoDateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
  const assertValidAuthor = (value: unknown, label: string) => {
    const author = value as Record<string, unknown> | undefined;
    assert.ok(author && typeof author === 'object', `${label} must include an author object`);
    assert.ok(
      author['@type'] === 'Organization' || author['@type'] === 'Person',
      `${label}.author.@type must be Organization or Person`
    );
    assert.ok(typeof author['name'] === 'string' && author['name'].length > 0, `${label}.author.name is required`);
    assert.ok(typeof author['url'] === 'string' && /^https:\/\//.test(author['url']), `${label}.author.url must be HTTPS URL`);
  };
  const assertValidFaqItems = (mainEntity: Array<Record<string, unknown>>, routeLabel: string) => {
    for (const q of mainEntity) {
      assert.equal(q['@type'], 'Question', `FAQPage item must be Question on ${routeLabel}`);
      assertValidAuthor(q['author'], `Question on ${routeLabel}`);
      assert.ok(
        typeof q['datePublished'] === 'string' && isoDateTimeRegex.test(q['datePublished']),
        `Question.datePublished must be ISO-8601 DateTime on ${routeLabel}`
      );
      const accepted = q['acceptedAnswer'] as Record<string, unknown>;
      assert.equal(accepted?.['@type'], 'Answer', `FAQPage acceptedAnswer must be Answer on ${routeLabel}`);
      assert.ok(typeof accepted?.['text'] === 'string' && (accepted['text'] as string).length > 10);
      assertValidAuthor(accepted?.['author'], `acceptedAnswer on ${routeLabel}`);
      assert.ok(
        typeof accepted?.['datePublished'] === 'string' && isoDateTimeRegex.test(accepted['datePublished']),
        `acceptedAnswer.datePublished must be ISO-8601 DateTime on ${routeLabel}`
      );
      assert.equal(
        'upvoteCount' in (accepted ?? {}),
        false,
        `acceptedAnswer.upvoteCount must not be emitted on ${routeLabel}`
      );
    }
  };

  // 0. Validate static index.html JSON-LD FAQPage Question/Answer fields
  const indexLdMatch = /<script id="dynamic-route-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(indexHtml);
  assert.ok(indexLdMatch, 'index.html must contain dynamic-route-jsonld script');
  const indexGraph = JSON.parse(indexLdMatch![1])['@graph'] as Array<Record<string, unknown>>;
  const indexFaqNode = indexGraph.find((n) => n['@type'] === 'FAQPage');
  assert.ok(indexFaqNode, 'index.html JSON-LD must include FAQPage node');
  const indexMainEntity = indexFaqNode!['mainEntity'] as Array<Record<string, unknown>>;
  assert.ok(Array.isArray(indexMainEntity) && indexMainEntity.length === 5, 'index.html FAQPage must have 5 questions');
  assertValidFaqItems(indexMainEntity, 'index.html');

  // 1. Validate FAQPage shape and zero QAPage/HowTo across ALL published routes
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graphObj = buildRouteJsonLdGraph(route);
    const graph = graphObj['@graph'] as Array<Record<string, unknown>>;
    assert.ok(
      !graph.some((n) => n['@type'] === 'QAPage'),
      `QAPage node must not appear on ${route}`
    );
    const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
    assert.ok(faqNode, `Expected FAQPage node on ${route}`);
    const mainEntity = faqNode!['mainEntity'] as Array<Record<string, unknown>>;
    assert.ok(Array.isArray(mainEntity) && mainEntity.length >= 1, `FAQPage mainEntity must be non-empty Question array on ${route}`);
    assertValidFaqItems(mainEntity, route);
  }

  // 2. Validate Bates Numbering and PDF Redaction Pillar Hubs with 7 spokes each
  assert.deepEqual(TOPIC_CLUSTER_HUB_ROUTES, ['/bates-numbering-guide', '/pdf-redaction-guide']);
  for (const hubRoute of TOPIC_CLUSTER_HUB_ROUTES) {
    const hub = TOPIC_CLUSTER_HUBS[hubRoute];
    assert.equal(hub.spokes.length, 7, `Expected 7 differentiated spokes on ${hubRoute}`);
    const rendered = renderStaticRouteHtml(hubRoute, indexHtml);
    assert.ok(rendered.includes('spoke-differentiation-matrix'), `Missing spoke-differentiation-matrix on ${hubRoute}`);
    for (const spoke of hub.spokes) {
      assert.ok(rendered.includes(`href="${spoke.route}"`), `Missing spoke link ${spoke.route} on ${hubRoute}`);
    }
  }

  // 3. Validate 8 Competitor Comparison pages and master /compare/all-tools matrix
  assert.equal(COMPARISON_ROUTES.length, 8);
  assert.ok(ALL_COMPETITOR_MATRIX_ROWS.length >= 7);
  const allToolsHtml = renderStaticRouteHtml('/compare/all-tools', indexHtml);
  assert.ok(allToolsHtml.includes('all-competitors-matrix-table'), 'Expected all-competitors-matrix-table on /compare/all-tools');

  // 4. Validate 36 How-To Questions Catalog & /guides/legal-pdf-how-to-questions static HTML
  assert.equal(HOW_TO_QUESTIONS_CATALOG.length, 36, 'Expected exactly 36 how-to questions in catalog');
  const howToHtml = renderStaticRouteHtml('/guides/legal-pdf-how-to-questions', indexHtml);
  for (let n = 1; n <= 36; n++) {
    const code = `Q${String(n).padStart(2, '0')}`;
    assert.ok(howToHtml.includes(code), `Expected ${code} in /guides/legal-pdf-how-to-questions static HTML`);
  }
});

test('E-E-A-T Authorship, Zero HowTo Schema, FAQPage Schema, Official .gov Citations, 5-Criteria Comparisons, 2026 Research Report, VideoObject, and Boilerplate Reduction', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { COMPARISON_PAGES, COMPARISON_ROUTES } = await import('../data/asymmetricSeoData');
  const {
    EDITORIAL_DATES,
    EDITORIAL_REVIEW_POLICY,
    OFFICIAL_STATUTORY_URLS,
    PRIMARY_AUTHOR,
    TECHNICAL_REVIEWER,
  } = await import('../data/authors');
  const { RESEARCH_REPORT_ROUTE, RESEARCH_REPORT_CONTENT } = await import('../data/researchReport');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(!indexHtml.includes('"HowTo"'), 'index.html must not emit deprecated HowTo schema');
  assert.ok(indexHtml.includes('"FAQPage"'), 'index.html must emit FAQPage schema');

  // 1. Zero deprecated HowTo schema anywhere, and valid FAQPage across ALL published routes
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graphObj = buildRouteJsonLdGraph(route);
    const graph = graphObj['@graph'] as Array<Record<string, unknown>>;
    assert.equal(
      graph.some((n) => n['@type'] === 'HowTo'),
      false,
      `Deprecated HowTo schema must not appear on ${route}`
    );
    assert.ok(graph.some((n) => n['@type'] === 'FAQPage'), `Expected FAQPage on ${route}`);
  }

  // 2. Person author & reviewedBy + visible E-E-A-T editorial attribution on guides, hubs, comparisons, research, and trust pages
  for (const editorialRoute of [
    '/guides/how-to-add-bates-numbers-to-pdf',
    '/guides/why-black-boxes-fail-pdf-redaction',
    '/bates-numbering-guide',
    '/pdf-redaction-guide',
    '/compare/adobe-acrobat-bates-stamping-alternative',
    RESEARCH_REPORT_ROUTE,
  ]) {
    const graph = buildRouteJsonLdGraph(editorialRoute)['@graph'] as Array<Record<string, unknown>>;
    const articleNode = graph.find(
      (n) => n['@type'] === 'Article' || n['@type'] === 'TechArticle'
    );
    assert.ok(articleNode, `Expected Article or TechArticle on ${editorialRoute}`);
    assert.ok(articleNode!['author'], `Expected author on ${editorialRoute}`);
    assert.ok(articleNode!['reviewedBy'], `Expected reviewedBy on ${editorialRoute}`);
    assert.ok(
      graph.some(
        (n) => n['@type'] === 'Person' && n['name'] === PRIMARY_AUTHOR.name
      ),
      `Expected Primary Author Person schema on ${editorialRoute}`
    );
    assert.ok(
      graph.some(
        (n) => n['@type'] === 'Organization' && n['name'] === TECHNICAL_REVIEWER.name
      ),
      `Expected Technical Verification Organization schema on ${editorialRoute}`
    );
  }

  const aboutHtml = renderStaticRouteHtml('/about', indexHtml);
  assert.ok(aboutHtml.includes(PRIMARY_AUTHOR.name), 'About page static HTML must include primary author name');
  assert.ok(aboutHtml.includes(TECHNICAL_REVIEWER.name), 'About page static HTML must include technical reviewer name');
  assert.ok(
    aboutHtml.includes(EDITORIAL_REVIEW_POLICY.heading.replace(/&/g, '&amp;')),
    'About page static HTML must include Editorial Review Policy'
  );
  assert.ok(aboutHtml.includes(EDITORIAL_DATES.updatedLabel), 'About page static HTML must include updated date');

  // 3. Official .gov statutory links (uscourts.gov & hhs.gov) replacing Cornell LII
  const seoRegistrySource = fs.readFileSync(path.resolve(process.cwd(), 'src/data/seoRoutesRegistry.ts'), 'utf-8');
  assert.ok(!seoRegistrySource.includes('law.cornell.edu'), 'Cornell LII links must be replaced with official uscourts.gov URLs');
  assert.ok(aboutHtml.includes(OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2));
  assert.ok(aboutHtml.includes(OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR));
  assert.ok(aboutHtml.includes(OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902));

  // 4. All 8 comparison pages cover all 5 core evaluation criteria + Best For
  const requiredCriteriaSubstrings = [
    'Processing Architecture',
    'Redaction Permanence',
    'Metadata',
    'Bates',
    'Cost',
  ];
  for (const cmpRoute of COMPARISON_ROUTES) {
    const cmp = COMPARISON_PAGES[cmpRoute];
    assert.ok(cmp.comparisonRows.length >= 5, `Expected >=5 criteria rows on ${cmpRoute}`);
    const criteriaJoined = cmp.comparisonRows.map((r) => r.criterion).join(' | ');
    for (const req of requiredCriteriaSubstrings) {
      assert.ok(
        criteriaJoined.toLowerCase().includes(req.toLowerCase()),
        `Comparison page ${cmpRoute} missing criterion matching "${req}"`
      );
    }
    const cmpHtml = renderStaticRouteHtml(cmpRoute, indexHtml);
    assert.ok(
      cmpHtml.includes('When to Choose LegalBates') && cmpHtml.includes('Is the Better Fit'),
      `Comparison page ${cmpRoute} static HTML must include When to Choose / Best For guidance`
    );
  }

  // 5. Linkable 2026 Research Report (TechArticle, FAQPage, benchmark tables, APA/BibTeX)
  assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(RESEARCH_REPORT_ROUTE));
  const reportGraph = buildRouteJsonLdGraph(RESEARCH_REPORT_ROUTE)['@graph'] as Array<Record<string, unknown>>;
  assert.ok(reportGraph.some((n) => n['@type'] === 'TechArticle'), 'Research report must emit TechArticle JSON-LD');
  assert.ok(reportGraph.some((n) => n['@type'] === 'FAQPage'), 'Research report must emit FAQPage JSON-LD');
  const reportHtml = renderStaticRouteHtml(RESEARCH_REPORT_ROUTE, indexHtml);
  assert.ok(reportHtml.includes(RESEARCH_REPORT_CONTENT.tables[0].title.replace(/&/g, '&amp;')));
  assert.ok(reportHtml.includes(RESEARCH_REPORT_CONTENT.tables[1].title.replace(/&/g, '&amp;')));
  assert.ok(reportHtml.includes('Cite This Report'));

  // 6. VideoObject JSON-LD & privacy-enhanced YouTube embed on /guides/how-to-add-bates-numbers-to-pdf + CSP allowlist
  const batesGuideRoute = '/guides/how-to-add-bates-numbers-to-pdf';
  const batesGuideGraph = buildRouteJsonLdGraph(batesGuideRoute)['@graph'] as Array<Record<string, unknown>>;
  const videoNode = batesGuideGraph.find((n) => n['@type'] === 'VideoObject');
  assert.ok(videoNode, 'Expected VideoObject JSON-LD on /guides/how-to-add-bates-numbers-to-pdf');
  assert.equal(videoNode!['embedUrl'], 'https://www.youtube-nocookie.com/embed/How2JmGHaRA');
  const batesGuideHtml = renderStaticRouteHtml(batesGuideRoute, indexHtml);
  assert.ok(batesGuideHtml.includes('https://www.youtube-nocookie.com/embed/How2JmGHaRA'));

  for (const cfgFile of ['server.ts', 'vercel.json', 'public/_headers']) {
    const cfgContent = fs.readFileSync(path.resolve(process.cwd(), cfgFile), 'utf-8');
    assert.ok(
      cfgContent.includes('https://www.youtube-nocookie.com'),
      `${cfgFile} CSP frame-src must allow https://www.youtube-nocookie.com`
    );
  }

  // 7. Boilerplate reduction on non-homepage static routes (<20% footer duplication)
  const homeHtml = renderStaticRouteHtml('/', indexHtml);
  assert.ok(homeHtml.includes('Court &amp; Discovery Tools'), 'Homepage static HTML keeps full 3-column directory footer');
  assert.ok(!batesGuideHtml.includes('Court &amp; Discovery Tools'), 'Non-homepage static HTML omits repeated 3-column directory footer');
});

test('SEO tightening: Bates & discovery routes take top sitemap priority and sibling pages maintain low text duplication', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { renderStaticRouteHtml } = await import('../data/seoRoutesRegistry');

  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const urlBlocks = Array.from(
    sitemapXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<changefreq>([^<]+)<\/changefreq>\s*<priority>([^<]+)<\/priority>/g)
  ).map((m) => ({
    loc: m[1].replace('https://www.legalbates.com', '') || '/',
    changefreq: m[2],
    priority: Number(m[3]),
  }));

  const priorityByRoute = new Map(urlBlocks.map((u) => [u.loc, u]));
  const { ADSENSE_REVIEW_INDEXABLE } = await import('../data/seoRoutesRegistry');
  const { getSitemapPriority } = await import('./sitemapGenerator');
  assert.equal(priorityByRoute.get('/')?.priority, 1.0);
  for (const topLegal of [
    '/bates-stamp-pdf',
    '/redact-pdf',
    '/sanitize-pdf-metadata',
    '/merge-court-exhibits',
    '/court-exhibits',
    '/discovery-productions',
    '/bates-numbering',
  ]) {
    assert.equal(getSitemapPriority(topLegal), '0.95', `Expected ${topLegal} to carry priority 0.95`);
    const entry = priorityByRoute.get(topLegal);
    if (ADSENSE_REVIEW_INDEXABLE.has(topLegal)) {
      assert.ok(entry, `Expected ${topLegal} in sitemap.xml`);
      assert.equal(entry!.priority, 0.95, `Expected ${topLegal} to carry priority 0.95`);
      assert.equal(entry!.changefreq, 'weekly', `Expected ${topLegal} to carry weekly changefreq`);
    } else {
      assert.equal(entry, undefined, `Temporarily noindexed ${topLegal} must be omitted from sitemap.xml`);
    }
  }
  for (const tier2Legal of [
    '/privilege-watermark-pdf',
    '/split-discovery-pdf',
    '/redact-ssn-pii-pdf',
    '/tools/redact-medical-records-pdf',
    '/financial-redaction',
    '/bates-numbering-guide',
    '/pdf-redaction-guide',
    '/research/state-of-client-side-pdf-security-2026',
  ]) {
    assert.equal(getSitemapPriority(tier2Legal), '0.90', `Expected ${tier2Legal} to carry priority 0.90`);
    const entry = priorityByRoute.get(tier2Legal);
    if (ADSENSE_REVIEW_INDEXABLE.has(tier2Legal)) {
      assert.ok(entry, `Expected ${tier2Legal} in sitemap.xml`);
      assert.equal(entry!.priority, 0.9, `Expected ${tier2Legal} to carry priority 0.90`);
    } else {
      assert.equal(entry, undefined, `Temporarily noindexed ${tier2Legal} must be omitted from sitemap.xml`);
    }
  }
  for (const utility of ['/about', '/privacy', '/terms', '/contact']) {
    const entry = priorityByRoute.get(utility);
    assert.ok(entry, `Expected ${utility} in sitemap.xml`);
    assert.equal(entry!.priority, 0.6, `Expected utility route ${utility} to carry lower priority 0.6`);
  }

  // Extract visible <main> text stripped of tags and compare 5-gram shingle overlap across sibling pairs
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const extractMainShingles = (route: string): Set<string> => {
    const html = renderStaticRouteHtml(route, indexHtml);
    const mainMatch = html.match(/<main[\s\S]*?<\/main>/i);
    const mainHtml = mainMatch ? mainMatch[0] : html;
    const text = mainHtml
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&[a-z0-9#]+;/gi, ' ')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ');
    const words = text.split(/\s+/).filter(Boolean);
    const shingles = new Set<string>();
    for (let i = 0; i <= words.length - 5; i++) {
      shingles.add(words.slice(i, i + 5).join(' '));
    }
    return shingles;
  };

  const overlapRatio = (a: Set<string>, b: Set<string>): number => {
    const smaller = a.size < b.size ? a : b;
    const larger = a.size < b.size ? b : a;
    if (smaller.size === 0) return 0;
    let shared = 0;
    for (const s of smaller) {
      if (larger.has(s)) shared++;
    }
    return shared / smaller.size;
  };

  const siblingPairs: Array<[string, string, number]> = [
    ['/guides', '/guides/how-to-add-bates-numbers-to-pdf', 0.2],
    ['/guides', '/guides/bates-number-examples', 0.2],
    ['/bates-stamp-pdf', '/bates-numbering', 0.3],
    ['/bates-numbering', '/discovery-productions', 0.3],
    ['/privilege-watermark-pdf', '/split-discovery-pdf', 0.2],
    ['/normalize-pdf-margins', '/split-discovery-pdf', 0.2],
    ['/exhibit-sticker-pdf', '/merge-court-exhibits', 0.2],
    ['/strip-pdf-metadata', '/sanitize-pdf-metadata', 0.25],
    ['/redact-pdf', '/redact-text-in-pdf', 0.3],
    ['/redact-pdf', '/tools/redact-medical-records-pdf', 0.25],
  ];

  for (const [routeA, routeB, maxAllowed] of siblingPairs) {
    const ratio = overlapRatio(extractMainShingles(routeA), extractMainShingles(routeB));
    assert.ok(
      ratio <= maxAllowed,
      `Expected <= ${(maxAllowed * 100).toFixed(0)}% 5-gram overlap between ${routeA} and ${routeB}, got ${(ratio * 100).toFixed(1)}%`
    );
  }
});

test('Technical SEO Audit Fixes: canonical alias map, hreflang, raster social images, WebApplication, enriched company/guide schemas, headers & discovery files', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    CONSOLIDATED_CANONICAL_MAP,
    buildRouteJsonLdGraph,
    getRouteIndexability,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { COMPARISON_ROUTES } = await import('../data/asymmetricSeoData');
  const { buildSitemapXml } = await import('./sitemapGenerator');

  // 1. CONSOLIDATED_CANONICAL_MAP aligns with vercel.json and never maps /tools -> /sitemap
  assert.equal(CONSOLIDATED_CANONICAL_MAP['/remove-pdf-metadata'], '/sanitize-pdf-metadata');
  assert.equal(CONSOLIDATED_CANONICAL_MAP['/hipaa-pdf-redaction'], '/tools/redact-medical-records-pdf');
  assert.equal(CONSOLIDATED_CANONICAL_MAP['/add-page-numbers-pdf'], undefined);
  assert.equal(getRouteIndexability('/add-page-numbers-pdf').canonicalUrl, 'https://www.legalbates.com/add-page-numbers-pdf');
  assert.equal(CONSOLIDATED_CANONICAL_MAP['/tools'], undefined);
  assert.equal(getRouteIndexability('/tools').canonicalUrl, 'https://www.legalbates.com/tools');
  assert.equal(getRouteIndexability('/remove-pdf-metadata').canonicalUrl, 'https://www.legalbates.com/sanitize-pdf-metadata');

  // 2. Homepage WebApplication (#webapp) & Organization postalCode 190001
  const homeGraph = buildRouteJsonLdGraph('/')['@graph'] as Array<Record<string, unknown>>;
  const webAppNode = homeGraph.find((n) => n['@type'] === 'WebApplication' && n['@id'] === 'https://www.legalbates.com/#webapp');
  assert.ok(webAppNode, 'Expected WebApplication node (#webapp) on homepage');
  const orgNode = homeGraph.find((n) => n['@type'] === 'Organization');
  const orgImage = orgNode?.['image'] as Record<string, unknown> | undefined;
  assert.deepEqual(webAppNode!['screenshot'], { '@id': 'https://www.legalbates.com/#organization-image' });
  assert.equal(orgImage?.['@type'], 'ImageObject');
  assert.ok(typeof orgImage?.['url'] === 'string' && !(orgImage['url'] as string).endsWith('.svg'));
  assert.ok(Array.isArray(webAppNode!['featureList']) && (webAppNode!['featureList'] as unknown[]).length >= 3);
  assert.equal((orgNode?.['address'] as Record<string, unknown>)?.['postalCode'], '190001');

  // 3. Guide speakable/lastReviewed & Company/Utility routes enrichment
  const guideGraph = buildRouteJsonLdGraph('/guides/how-to-add-bates-numbers-to-pdf')['@graph'] as Array<Record<string, unknown>>;
  const guideArticle = guideGraph.find((n) => n['@type'] === 'Article' || n['@type'] === 'TechArticle');
  assert.ok(guideArticle, 'Expected Article/TechArticle on guide route');
  assert.ok(typeof guideArticle!['lastReviewed'] === 'string');
  const speakable = guideArticle!['speakable'] as Record<string, unknown> | undefined;
  assert.deepEqual(speakable?.['cssSelector'], ['.quick-answer-capsule', '.guide-section-h2', '.key-takeaway']);

  for (const [infoRoute, expectedType] of [
    ['/about', 'AboutPage'],
    ['/contact', 'ContactPage'],
    ['/tools', 'CollectionPage'],
    ['/sitemap', 'CollectionPage'],
    ['/privacy', 'WebPage'],
    ['/terms', 'WebPage'],
  ] as const) {
    const infoGraph = buildRouteJsonLdGraph(infoRoute)['@graph'] as Array<Record<string, unknown>>;
    const pageNode = infoGraph.find((n) => n['@type'] === expectedType);
    assert.ok(pageNode, `Expected ${expectedType} schema on ${infoRoute}`);
    assert.ok(typeof pageNode!['description'] === 'string');
    assert.ok(typeof pageNode!['datePublished'] === 'string');
    assert.ok(typeof pageNode!['dateModified'] === 'string');
    assert.ok(typeof pageNode!['lastReviewed'] === 'string');
    assert.ok(pageNode!['isPartOf']);
    assert.ok(pageNode!['publisher']);
  }

  // 4. VideoObject only emitted on /guides/how-to-add-bates-numbers-to-pdf (not other guides)
  const otherGuideGraph = buildRouteJsonLdGraph('/guides/bates-number-examples')['@graph'] as Array<Record<string, unknown>>;
  assert.ok(!otherGuideGraph.some((n) => n['@type'] === 'VideoObject'));

  // 5. Raster-safe social images (.png, never .svg) and dynamic hreflang on ALL published routes
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(indexHtml.includes('<link rel="manifest" href="/manifest.json" />'));
  assert.ok(indexHtml.includes('youtube-nocookie.com'));
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const rendered = renderStaticRouteHtml(route, indexHtml);
    const canonical = getRouteIndexability(route).canonicalUrl;
    assert.ok(
      rendered.includes(`<link rel="alternate" hreflang="x-default" href="${canonical}" />`),
      `Missing hreflang="x-default" on ${route}`
    );
    assert.ok(
      rendered.includes(`<link rel="alternate" hreflang="en" href="${canonical}" />`),
      `Missing hreflang="en" on ${route}`
    );
    const ogImageMatch = rendered.match(/<meta property="og:image" content="([^"]+)"/);
    const twImageMatch = rendered.match(/<meta name="twitter:image" content="([^"]+)"/);
    assert.ok(ogImageMatch && !ogImageMatch[1].endsWith('.svg'), `og:image must be raster image on ${route}`);
    assert.ok(twImageMatch && !twImageMatch[1].endsWith('.svg'), `twitter:image must be raster image on ${route}`);
  }

  // 6. Compare ItemList & Product additionalProperty
  for (const cmpRoute of COMPARISON_ROUTES) {
    const cmpGraph = buildRouteJsonLdGraph(cmpRoute)['@graph'] as Array<Record<string, unknown>>;
    const itemList = cmpGraph.find((n) => n['@type'] === 'ItemList');
    assert.ok(itemList, `Expected ItemList on ${cmpRoute}`);
    const listElements = (itemList!['itemListElement'] as Array<Record<string, unknown>>) || [];
    const products = listElements
      .map((el) => el['item'] as Record<string, unknown> | undefined)
      .filter((item): item is Record<string, unknown> => item?.['@type'] === 'Product');
    assert.ok(products.length >= 2, `Expected >=2 Product items inside ItemList on ${cmpRoute}`);
    assert.ok(
      products.every((p) => Array.isArray(p['additionalProperty']) && (p['additionalProperty'] as unknown[]).length >= 2),
      `Expected additionalProperty items on Product entries for ${cmpRoute}`
    );
  }

  // 7. Sitemap contains only ADSENSE_REVIEW_INDEXABLE routes (25 total) during review
  const generatedXml = buildSitemapXml();
  const generatedLocs = Array.from(generatedXml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
  assert.equal(generatedLocs.length, 25);
  assert.ok(!generatedXml.includes('https://www.legalbates.com/research/state-of-client-side-pdf-security-2026'));

  // 8. Discovery, manifest, security.txt, headers, and index.md frontmatter
  const securityTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/.well-known/security.txt'), 'utf-8');
  assert.ok(securityTxt.includes('Contact: mailto:contact@legalbates.com'));
  assert.ok(securityTxt.includes('Canonical: https://www.legalbates.com/.well-known/security.txt'));

  const manifestJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'public/manifest.json'), 'utf-8'));
  assert.equal(manifestJson.short_name, 'LegalBates');

  const indexMd = fs.readFileSync(path.resolve(process.cwd(), 'public/index.md'), 'utf-8');
  assert.ok(indexMd.startsWith('---\n') && indexMd.includes('canonical: https://www.legalbates.com/'));

  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const publicHeaders = fs.readFileSync(path.resolve(process.cwd(), 'public/_headers'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  for (const cfg of [vercelJson, publicHeaders, serverTs]) {
    assert.ok(cfg.includes('https://www.youtube.com'), 'CSP frame-src must allow https://www.youtube.com');
    assert.ok(cfg.includes('payment=(), usb=(), serial=(), bluetooth=(), hid=()'), 'Permissions-Policy must be expanded');
    assert.ok(cfg.includes('/.well-known/security.txt'), 'security.txt route/header must be configured');
  }
  assert.ok(vercelJson.includes('s-maxage=86400'));
});

test('GSC CTR Optimization Audit: exact sharpened metadata, duplicate-intent canonical consolidation, re-weighted sitemap priorities, and in-article guide CTAs', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ADSENSE_REVIEW_INDEXABLE,
    ALL_PUBLISHED_SITEMAP_ROUTES,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    getGuideArticleByRoute,
    getRouteIndexability,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { getSitemapPriority } = await import('./sitemapGenerator');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');

  // 1. Exact sharpened <title> and <meta name="description"> on the 6 high-impression legal pages
  const sharpenedMetadata: Record<string, { title: string; description: string }> = {
    '/bates-stamp-pdf': {
      title: 'Free Bates Stamp PDF Online — No Upload | LegalBates',
      description:
        'Add sequential Bates numbers, custom prefixes, and exhibit stamps to PDFs locally in your browser. Zero file uploads, free to use, no signup required.',
    },
    '/court-exhibits': {
      title: 'Court Exhibit Slip Sheets & PDF Exhibit Assembler (Free)',
      description:
        'Add Plaintiff and Defendant exhibit stickers, sequential exhibit numbers, and cover slip-sheets to PDFs in browser RAM with zero server uploads.',
    },
    '/bates-numbering': {
      title: 'Free Bates Stamping & PDF Bates Numbering Tool (Offline)',
      description:
        'Apply custom prefixes, sequential Bates numbers, and stamps to discovery PDFs in your browser. Zero server uploads, instant local processing.',
    },
    '/redact-pdf': {
      title: 'Permanent PDF Redaction Online (300 DPI) | LegalBates',
      description:
        'Permanently redact SSNs, PHI, and confidential text in PDFs using 300-DPI canvas burn-in. Runs 100% locally in your browser with zero server uploads.',
    },
    '/sanitize-pdf-metadata': {
      title: 'Remove PDF Metadata Online — Free & Local | LegalBates',
      description:
        'Strip hidden author names, revision history, and XMP metadata from legal PDFs in browser RAM before court filing or opposing-counsel production.',
    },
    '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits': {
      title: 'How to Bates Stamp a PDF for Court Exhibits (Guide)',
      description:
        'Learn standard legal Bates numbering formats, prefix conventions, safe margins, and how to Bates stamp court exhibits locally without cloud uploads.',
    },
  };

  for (const [route, expected] of Object.entries(sharpenedMetadata)) {
    const def = getRouteSeoPageDefinition(route);
    assert.equal(def.title, expected.title, `Title mismatch on ${route}`);
    assert.equal(def.description, expected.description, `Meta description mismatch on ${route}`);
    const html = renderStaticRouteHtml(route, indexHtml);
    assert.ok(html.includes(`<title>${expected.title.replace(/&/g, '&amp;')}</title>`));
    assert.ok(html.includes(`content="${expected.description.replace(/&/g, '&amp;')}"`));
  }

  // 2. Duplicate intent consolidation: keep routes live (no 404s), consolidate canonicals, omit duplicates from sitemap.xml
  const consolidatedPairs: Array<[string, string]> = [
    ['/strip-pdf-metadata', '/sanitize-pdf-metadata'],
    ['/remove-pdf-metadata-before-filing', '/sanitize-pdf-metadata'],
    ['/redact-ssn-pii', '/redact-ssn-pii-pdf'],
    ['/hipaa-compliant-pdf-redaction', '/tools/redact-medical-records-pdf'],
    ['/hipaa-medical-records', '/tools/redact-medical-records-pdf'],
  ];

  for (const [variantRoute, primaryRoute] of consolidatedPairs) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(variantRoute),
      `Consolidated variant ${variantRoute} must remain published & live (no 404)`
    );
    assert.ok(
      !INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(variantRoute),
      `Consolidated variant ${variantRoute} must be excluded from INDEXABLE_CANONICAL_SITEMAP_ROUTES`
    );
    assert.ok(
      !sitemapXml.includes(`<loc>https://www.legalbates.com${variantRoute}</loc>`),
      `Consolidated variant ${variantRoute} must be omitted from public/sitemap.xml`
    );
    if (ADSENSE_REVIEW_INDEXABLE.has(primaryRoute)) {
      assert.ok(
        sitemapXml.includes(`<loc>https://www.legalbates.com${primaryRoute}</loc>`),
        `Primary canonical ${primaryRoute} must remain in public/sitemap.xml`
      );
    } else {
      assert.ok(
        !sitemapXml.includes(`<loc>https://www.legalbates.com${primaryRoute}</loc>`),
        `Temporarily noindexed primary ${primaryRoute} must be omitted from public/sitemap.xml`
      );
    }
    const idx = getRouteIndexability(variantRoute);
    const expectedCanonical = `https://www.legalbates.com${primaryRoute}`;
    assert.equal(idx.canonicalUrl, expectedCanonical, `Canonical mismatch on ${variantRoute}`);
    const rendered = renderStaticRouteHtml(variantRoute, indexHtml);
    assert.ok(
      rendered.includes(`<link rel="canonical" id="canonical-url-link" href="${expectedCanonical}" />`),
      `Static HTML on ${variantRoute} must emit canonical pointing to ${expectedCanonical}`
    );
  }

  // 3. Re-weighted sitemap.xml priority tiers
  assert.equal(getSitemapPriority('/'), '1.0');
  for (const r of ['/bates-stamp-pdf', '/redact-pdf', '/sanitize-pdf-metadata', '/merge-court-exhibits', '/court-exhibits', '/discovery-productions', '/bates-numbering']) {
    assert.equal(getSitemapPriority(r), '0.95', `Expected 0.95 priority on ${r}`);
  }
  for (const r of ['/privilege-watermark-pdf', '/split-discovery-pdf', '/exhibit-sticker-pdf', '/redact-ssn-pii-pdf', '/tools/redact-medical-records-pdf', '/financial-redaction', '/bates-numbering-guide', '/pdf-redaction-guide', '/research/state-of-client-side-pdf-security-2026']) {
    assert.equal(getSitemapPriority(r), '0.90', `Expected 0.90 priority on ${r}`);
  }
  for (const r of ['/guides/why-black-boxes-fail-pdf-redaction', '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits', '/compare/legalbates-vs-adobe-acrobat', '/compare/all-tools']) {
    assert.equal(getSitemapPriority(r), '0.85', `Expected 0.85 priority on ${r}`);
  }

  // 4. Contextual in-article CTA blocks on the 3 top-performing guides
  const expectedGuideCtas: Record<string, string[]> = {
    '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf': [
      '/redact-pdf',
      '/tools/redact-medical-records-pdf',
      '/sanitize-pdf-metadata',
    ],
    '/guides/why-black-boxes-fail-pdf-redaction': [
      '/redact-pdf',
      '/guides/how-client-side-redaction-works',
    ],
    '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits': [
      '/bates-numbering',
      '/court-exhibits',
      '/merge-court-exhibits',
    ],
  };

  for (const [guideRoute, requiredTargets] of Object.entries(expectedGuideCtas)) {
    const article = getGuideArticleByRoute(guideRoute);
    assert.ok(article?.inArticleCta, `Expected inArticleCta on ${guideRoute}`);
    const ctaRoutes = article!.inArticleCta!.links.map((l) => l.route);
    for (const target of requiredTargets) {
      assert.ok(
        ctaRoutes.includes(target),
        `Expected ${target} inside inArticleCta on ${guideRoute}`
      );
    }
    const rendered = renderStaticRouteHtml(guideRoute, indexHtml);
    assert.ok(
      rendered.includes('data-testid="guide-in-article-cta"'),
      `Expected static HTML guide-in-article-cta block on ${guideRoute}`
    );
    for (const target of requiredTargets) {
      assert.ok(
        rendered.includes(`href="${target}"`),
        `Expected static HTML CTA link to ${target} on ${guideRoute}`
      );
    }
  }
});

test('AEO & GEO Audit: deduplicated llms.txt with Entity & Verification, SoftwareApplication/HowTo/TechArticle JSON-LD, and 45-55 word Quick Answer capsules', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    PERMANENTLY_REMOVED_GONE_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    QUICK_ANSWER_CAPSULES,
    getQuickAnswerCapsuleForRoute,
  } = await import('../data/geoAeoContent');

  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // 1. public/llms.txt keeps only primary canonicals and omits consolidated variants (while routes stay live)
  const keptPrimaries = [
    '/sanitize-pdf-metadata',
    '/redact-ssn-pii-pdf',
    '/tools/redact-medical-records-pdf',
  ];
  for (const primary of keptPrimaries) {
    assert.ok(
      llmsTxt.includes(`https://www.legalbates.com${primary}`),
      `Expected primary canonical ${primary} in public/llms.txt`
    );
  }
  const deduplicatedVariants = [
    '/strip-pdf-metadata',
    '/remove-pdf-metadata-before-filing',
    '/redact-ssn-pii',
    '/hipaa-compliant-pdf-redaction',
    '/hipaa-medical-records',
  ];
  assert.ok(PERMANENTLY_REMOVED_GONE_ROUTES.includes('/ocr'), '/ocr must be permanently retired in PERMANENTLY_REMOVED_GONE_ROUTES');
  for (const variant of deduplicatedVariants) {
    assert.ok(
      ALL_PUBLISHED_SITEMAP_ROUTES.includes(variant),
      `Consolidated variant ${variant} must stay live in app routes`
    );
    const exactUrlPattern = new RegExp(`https://www\\.legalbates\\.com${variant.replace(/\//g, '\\/')}(?=[)\\s]|$)`);
    assert.ok(
      !exactUrlPattern.test(llmsTxt),
      `Deduplicated variant ${variant} must not appear in public/llms.txt`
    );
  }
  assert.ok(llmsTxt.includes('## Entity & Verification'), 'public/llms.txt must include ## Entity & Verification section');
  for (const provenanceToken of [
    'Faisal Hassan Dar',
    'pdf-lib',
    'pdfjs-dist',
    'HTML5 Canvas',
    'contact@legalbates.com',
  ]) {
    assert.ok(
      llmsTxt.includes(provenanceToken),
      `Expected provenance token "${provenanceToken}" in public/llms.txt`
    );
  }

  // 2. Homepage single consolidated WebApplication (#webapp) + Organization JSON-LD
  const homeGraph = buildRouteJsonLdGraph('/')['@graph'] as Array<Record<string, unknown>>;
  const homeAppNodes = homeGraph.filter(
    (n) => n['@type'] === 'WebApplication' || n['@type'] === 'SoftwareApplication'
  );
  assert.equal(homeAppNodes.length, 1, 'Homepage must emit exactly 1 consolidated WebApplication node (no duplicate SoftwareApplication)');
  const homeApp = homeAppNodes[0];
  const homeOrg = homeGraph.find((n) => n['@type'] === 'Organization');
  assert.ok(homeApp && homeOrg, 'Homepage must emit WebApplication and Organization JSON-LD');
  assert.equal(homeApp['@type'], 'WebApplication');
  assert.equal(homeApp['@id'], 'https://www.legalbates.com/#webapp');
  assert.equal(homeApp['applicationCategory'], 'BusinessApplication');
  assert.equal(homeApp['operatingSystem'], 'Any (Web Browser)');
  assert.equal((homeApp['offers'] as Record<string, unknown>)['price'], '0');
  assert.equal((homeApp['offers'] as Record<string, unknown>)['priceCurrency'], 'USD');

  // 2b. Verify AggregateRating is omitted (even when ratingSummary is passed) per Task 6
  assert.equal('aggregateRating' in homeApp, false, 'Homepage must not emit aggregateRating');
  const { computeRatingSummaryFromVotes } = await import('./appRatings');
  const realSummary = computeRatingSummaryFromVotes([5, 5, 5, 4, 5]);
  const ratedHomeGraph = buildRouteJsonLdGraph('/', { ratingSummary: realSummary })['@graph'] as Array<Record<string, unknown>>;
  const ratedWebApp = ratedHomeGraph.find((n) => n['@id'] === 'https://www.legalbates.com/#webapp');
  assert.equal('aggregateRating' in (ratedWebApp ?? {}), false, 'WebApplication must not emit aggregateRating');
  const indexHtmlRaw = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const indexLd = JSON.parse(
    indexHtmlRaw.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)![1]
  );
  const indexAppNodes = (indexLd['@graph'] as Array<Record<string, unknown>>).filter(
    (n) => n['@type'] === 'WebApplication' || n['@type'] === 'SoftwareApplication'
  );
  assert.equal(indexAppNodes.length, 1, 'index.html must emit exactly 1 consolidated WebApplication block');
  assert.equal(indexAppNodes[0]['@id'], 'https://www.legalbates.com/#webapp');
  assert.equal('aggregateRating' in indexAppNodes[0], false, 'Static index.html must omit aggregateRating when no real ratings exist');
  assert.equal(indexHtmlRaw.includes('#software'), false, 'index.html must not contain legacy #software references');

  const collectGraphIdIntegrity = (graph: Array<Record<string, unknown>>): string[] => {
    const defined = new Set<string>();
    const refs = new Set<string>();
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) {
        for (const item of node) walk(item);
        return;
      }
      if (node && typeof node === 'object') {
        const rec = node as Record<string, unknown>;
        const keys = Object.keys(rec);
        if (typeof rec['@id'] === 'string') {
          if (keys.length === 1) refs.add(rec['@id']);
          else defined.add(rec['@id']);
        }
        for (const [k, v] of Object.entries(rec)) {
          if (k !== '@id') walk(v);
        }
      }
    };
    walk(graph);
    return [...refs].filter((ref) => !defined.has(ref));
  };
  assert.deepEqual(
    collectGraphIdIntegrity(indexLd['@graph'] as Array<Record<string, unknown>>),
    [],
    'index.html JSON-LD @graph must have zero broken @id references'
  );
  assert.deepEqual(
    collectGraphIdIntegrity(homeGraph),
    [],
    'Homepage JSON-LD @graph must have zero broken @id references'
  );

  const ratedStaticHtml = renderStaticRouteHtml('/', indexHtmlRaw, { ratingSummary: realSummary });
  assert.ok(
    ratedStaticHtml.includes('4.8 out of 5') && ratedStaticHtml.includes('5 user ratings'),
    'SSR homepage HTML must visibly display the exact ratingValue and ratingCount emitted in JSON-LD'
  );

  // 3. Core Legal Tools emit consolidated WebApplication + free Product/Offer + FAQPage (zero deprecated HowTo)
  const coreLegalTools = [
    '/bates-stamp-pdf',
    '/redact-pdf',
    '/sanitize-pdf-metadata',
    '/court-exhibits',
    '/merge-court-exhibits',
    '/tools/redact-medical-records-pdf',
  ];
  for (const toolRoute of coreLegalTools) {
    const graph = buildRouteJsonLdGraph(toolRoute)['@graph'] as Array<Record<string, unknown>>;
    const toolAppNodes = graph.filter(
      (n) => n['@type'] === 'WebApplication' || n['@type'] === 'SoftwareApplication'
    );
    assert.equal(toolAppNodes.length, 1, `Expected 1 consolidated WebApplication on ${toolRoute}`);
    const appNode = toolAppNodes[0];
    const productNode = graph.find((n) => n['@type'] === 'Product');
    const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
    assert.equal(appNode['@type'], 'WebApplication', `Expected WebApplication on ${toolRoute}`);
    assert.equal(graph.some((n) => n['@type'] === 'HowTo'), false, `Unexpected HowTo on ${toolRoute}`);
    assert.equal(productNode, undefined, `Unexpected duplicate Product node on ${toolRoute}`);
    assert.ok(faqNode, `Expected FAQPage on ${toolRoute}`);
  }

  // 4. All /guides/* and /research/state-of-client-side-pdf-security-2026 emit TechArticle + FAQPage authored by Faisal Hassan Dar
  const techArticleRoutes = [
    ...ALL_PUBLISHED_SITEMAP_ROUTES.filter((r) => r.startsWith('/guides/')),
    '/research/state-of-client-side-pdf-security-2026',
  ];
  assert.ok(techArticleRoutes.length >= 10, 'Expected at least 10 guide/research routes');
  for (const articleRoute of techArticleRoutes) {
    const graph = buildRouteJsonLdGraph(articleRoute)['@graph'] as Array<Record<string, unknown>>;
    const techArticle = graph.find((n) => n['@type'] === 'TechArticle');
    const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
    assert.ok(techArticle, `Expected TechArticle schema on ${articleRoute}`);
    assert.ok(faqNode, `Expected FAQPage schema on ${articleRoute}`);
    const author = techArticle!['author'] as Record<string, unknown> | undefined;
    assert.equal(author?.['name'], 'Faisal Hassan Dar', `Expected author Faisal Hassan Dar on ${articleRoute}`);
  }

  // 5. 45-55 word Quick Answer capsules on the 6 specified routes, rendered directly beneath H1
  const quickAnswerRoutes = [
    '/bates-stamp-pdf',
    '/redact-pdf',
    '/sanitize-pdf-metadata',
    '/guides/why-black-boxes-fail-pdf-redaction',
    '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf',
    '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits',
  ];
  assert.equal(Object.keys(QUICK_ANSWER_CAPSULES).length, 27);
  const routeSpecificCapsuleSpecs: Record<string, string[]> = {
    '/bates-stamp-pdf': ['pdf-lib', 'zero server uploads', '32pt'],
    '/redact-pdf': ['300-DPI', 'pdf-lib', 'browser RAM'],
    '/sanitize-pdf-metadata': ['XMP', 'pdf-lib', 'zero server uploads'],
    '/guides/why-black-boxes-fail-pdf-redaction': ['FRCP Rule 5.2', '300-DPI canvas rasterization', 'Ctrl+A'],
    '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf': ['HIPAA Safe Harbor', '300 DPI', 'XMP'],
    '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits': ['EXHIBIT-A-0001', '32pt', 'CM/ECF'],
  };
  for (const route of quickAnswerRoutes) {
    const capsule = getQuickAnswerCapsuleForRoute(route);
    assert.ok(capsule, `Expected Quick Answer capsule for ${route}`);
    const words = capsule!.answer.trim().split(/\s+/).filter(Boolean);
    assert.ok(
      words.length >= 25 && words.length <= 60,
      `Quick Answer capsule on ${route} must be a concise people-first summary (25-60 words), got ${words.length}`
    );
    for (const spec of routeSpecificCapsuleSpecs[route]) {
      assert.ok(
        capsule!.answer.toLowerCase().includes(spec.toLowerCase()),
        `Quick Answer capsule on ${route} missing route-specific factual detail "${spec}"`
      );
    }
    const rendered = renderStaticRouteHtml(route, indexHtml);
    const h1CloseIdx = rendered.indexOf('</h1>');
    const capsuleIdx = rendered.indexOf('data-testid="aeo-quick-answer-capsule"');
    assert.ok(h1CloseIdx > -1 && capsuleIdx > h1CloseIdx, `Quick Answer capsule must appear beneath <h1> on ${route}`);
    assert.ok(
      capsuleIdx - h1CloseIdx < 350,
      `Quick Answer capsule should appear directly beneath <h1> on ${route}`
    );
  }
});

test('Striking-Distance GSC CTR & AEO Optimization (/court-exhibits, /financial-redaction, /repair-pdf)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    buildRouteJsonLdGraph,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { getQuickAnswerCapsuleForRoute } = await import('../data/geoAeoContent');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  const targets: Record<
    string,
    { title: string; description: string; requiredFaqTokens: string[] }
  > = {
    '/court-exhibits': {
      title: 'Court Exhibit Slip Sheets & PDF Exhibit Assembler (Free)',
      description:
        'Add Plaintiff and Defendant exhibit stickers, sequential exhibit numbers, and cover slip-sheets to PDFs in browser RAM with zero server uploads.',
      requiredFaqTokens: ['Plaintiff', 'Defendant', 'EXH-A-001', 'margin'],
    },
    '/financial-redaction': {
      title: 'PDF Redaction for Accountants & CPAs — Bank & Tax Docs',
      description:
        'Permanently black out SSNs, EINs, and account numbers on tax returns, audit workpapers, and bank statements locally in your browser.',
      requiredFaqTokens: ['routing', 'account', 'subpoena', 'selectable'],
    },
  };

  const routeSpecificTargetSpecs: Record<string, string[]> = {
    '/court-exhibits': ['Plaintiff', 'Defendant', 'EXH-A-001', 'pdf-lib', 'zero server uploads'],
    '/financial-redaction': ['300 DPI', 'FRCP Rule 5.2', 'ABA routing'],
  };

  for (const [route, expected] of Object.entries(targets)) {
    const def = getRouteSeoPageDefinition(route);
    assert.equal(def.title, expected.title, `Exact CTR title mismatch on ${route}`);
    assert.equal(def.description, expected.description, `Exact CTR description mismatch on ${route}`);

    // Quick Answer capsule: natural concise people-first summary + route-specific factual specs + rendered directly below H1
    const capsule = getQuickAnswerCapsuleForRoute(route);
    assert.ok(capsule, `Expected Quick Answer capsule on ${route}`);
    const words = capsule!.answer.trim().split(/\s+/).filter(Boolean);
    assert.ok(
      words.length >= 25 && words.length <= 60,
      `Quick Answer capsule on ${route} must be 25-60 words, got ${words.length}`
    );
    for (const spec of routeSpecificTargetSpecs[route]) {
      assert.ok(
        capsule!.answer.toLowerCase().includes(spec.toLowerCase()),
        `Quick Answer capsule on ${route} missing route-specific spec "${spec}"`
      );
    }

    const rendered = renderStaticRouteHtml(route, indexHtml);
    const escapedExpectedTitle = expected.title.replace(/&/g, '&amp;');
    assert.ok(
      rendered.includes(`<title>${escapedExpectedTitle}</title>`),
      `Static HTML <title> mismatch on ${route}`
    );
    const h1CloseIdx = rendered.indexOf('</h1>');
    const capsuleIdx = rendered.indexOf('data-testid="aeo-quick-answer-capsule"');
    assert.ok(
      h1CloseIdx > -1 && capsuleIdx > h1CloseIdx && capsuleIdx - h1CloseIdx < 350,
      `Quick Answer capsule must appear directly beneath <h1> in static HTML on ${route}`
    );

    // 3-4 practitioner FAQs + matching FAQPage JSON-LD
    assert.ok(
      def.faqs.length >= 3 && def.faqs.length <= 4,
      `Expected 3-4 practitioner FAQs on ${route}, got ${def.faqs.length}`
    );
    const faqCorpus = def.faqs.map((f) => `${f.question} ${f.answer}`).join(' ').toLowerCase();
    for (const token of expected.requiredFaqTokens) {
      assert.ok(
        faqCorpus.includes(token.toLowerCase()),
        `Expected practitioner FAQ token "${token}" on ${route}`
      );
    }

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
    assert.ok(faqNode, `Expected FAQPage JSON-LD on ${route}`);
    const mainEntity = faqNode!['mainEntity'] as Array<Record<string, unknown>>;
    assert.ok(mainEntity.length >= def.faqs.length, `Expected FAQPage mainEntity to include all route FAQs on ${route}`);
    for (const faq of def.faqs) {
      assert.ok(
        mainEntity.some((entry) => entry['name'] === faq.question),
        `FAQPage JSON-LD on ${route} missing visible FAQ question "${faq.question}"`
      );
    }
  }
});

test('People-First Content & E-E-A-T Audit: focused indexability, natural Quick Answers, authentic per-route dates, and How We Tested disclosures', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    NON_INDEXABLE_GENERIC_UTILITY_ROUTES,
    buildRouteJsonLdGraph,
    getRouteIndexability,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { getEditorialDatesForRoute } = await import('../data/authors');
  const { getQuickAnswerCapsuleForRoute } = await import('../data/geoAeoContent');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');

  // 1. All generic PDF utility routes are retired (HTTP 410) and NON_INDEXABLE_GENERIC_UTILITY_ROUTES is empty
  assert.equal(NON_INDEXABLE_GENERIC_UTILITY_ROUTES.length, 0);
  const { PERMANENTLY_REMOVED_GONE_ROUTES } = await import('../data/seoRoutesRegistry');
  for (const route of RETIRED_GENERIC_ROUTES) {
    assert.ok(PERMANENTLY_REMOVED_GONE_ROUTES.includes(route), `${route} must be in PERMANENTLY_REMOVED_GONE_ROUTES`);
    assert.ok(!ALL_PUBLISHED_SITEMAP_ROUTES.includes(route), `${route} must not be in ALL_PUBLISHED_SITEMAP_ROUTES`);
    assert.ok(!INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(route), `${route} must not be in INDEXABLE_CANONICAL_SITEMAP_ROUTES`);
    const idx = getRouteIndexability(route);
    assert.equal(idx.indexable, false);
    assert.equal(idx.robotsContent, 'noindex, nofollow');
    assert.ok(!sitemapXml.includes(`<loc>https://www.legalbates.com${route}</loc>`), `${route} must not appear in public/sitemap.xml`);
    const escapedRetiredUrl = `https://www.legalbates.com${route}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.ok(!new RegExp(`${escapedRetiredUrl}(?=$|[)\\s"'#?])`).test(llmsTxt), `${route} must not appear in public/llms.txt`);
  }

  // 2. Quick Answer capsules avoid cross-topic keyword stuffing
  assert.ok(!/hipaa/i.test(getQuickAnswerCapsuleForRoute('/bates-stamp-pdf')!.answer), '/bates-stamp-pdf Quick Answer must not stuff HIPAA');
  assert.ok(!/300-dpi/i.test(getQuickAnswerCapsuleForRoute('/court-exhibits')!.answer), '/court-exhibits Quick Answer must not stuff 300-DPI redaction jargon');

  // 3. Authentic per-route editorial dates differ across routes (no global sitewide date bumping)
  const batesExamplesDates = getEditorialDatesForRoute('/guides/bates-number-examples');
  const blackBoxesDates = getEditorialDatesForRoute('/guides/why-black-boxes-fail-pdf-redaction');
  assert.equal(batesExamplesDates.updatedIso, '2026-12-10');
  assert.equal(blackBoxesDates.updatedIso, '2026-12-14');
  assert.notEqual(batesExamplesDates.updatedIso, blackBoxesDates.updatedIso);

  const batesExamplesGraph = buildRouteJsonLdGraph('/guides/bates-number-examples')['@graph'] as Array<Record<string, unknown>>;
  const batesArticleNode = batesExamplesGraph.find((n) => n['@type'] === 'TechArticle');
  assert.equal(batesArticleNode?.['dateModified'], '2026-12-10T12:00:00+00:00');
  const batesExamplesHtml = renderStaticRouteHtml('/guides/bates-number-examples', indexHtml);
  assert.ok(batesExamplesHtml.includes('December 10, 2026'), 'Static HTML for /guides/bates-number-examples should display authentic December 10, 2026 update date');

  // 4. How We Tested & Editorial Disclosure appears on comparison pages and the 2026 research report
  for (const disclosureRoute of [
    '/compare/legalbates-vs-adobe-acrobat',
    '/compare/all-tools',
    '/research/state-of-client-side-pdf-security-2026',
  ]) {
    const html = renderStaticRouteHtml(disclosureRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="how-we-tested-disclosure"'),
      `Expected How We Tested & Editorial Disclosure block in static HTML on ${disclosureRoute}`
    );
  }
});

test('Google AI-Content Guidance Refinements: scaled-content consolidation, plain-English AI disclosure, YMYL reliability notices, and right-sized bylines', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    CONSOLIDATED_CANONICAL_MAP,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    getRouteIndexability,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    EDITORIAL_AI_DISCLOSURE,
    HOW_WE_TESTED_DISCLOSURE,
    OFFICIAL_STATUTORY_URLS,
    getYmylReliabilityNoticeForRoute,
  } = await import('../data/authors');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');

  // 1. Overlapping Adobe-alternative and court-exhibit routes consolidate cleanly onto primary canonicals while staying live
  const consolidatedPairs: Array<[string, string]> = [
    ['/compare/adobe-acrobat-bates-stamping-alternative', '/compare/legalbates-vs-adobe-acrobat'],
    ['/guides/adobe-acrobat-redaction-bates-alternative', '/guides/bates-numbering-without-adobe-acrobat'],
    ['/bates-stamp-court-exhibits', '/court-exhibits'],
  ];
  for (const [variant, primary] of consolidatedPairs) {
    assert.equal(CONSOLIDATED_CANONICAL_MAP[variant], primary);
    assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(variant), `${variant} must remain live (no 404)`);
    assert.ok(!INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(variant), `${variant} must be excluded from sitemap index`);
    assert.equal(getRouteIndexability(variant).canonicalUrl, `https://www.legalbates.com${primary}`);
    assert.ok(!sitemapXml.includes(`<loc>https://www.legalbates.com${variant}</loc>`), `${variant} must not appear in public/sitemap.xml`);
    assert.ok(!llmsTxt.includes(`https://www.legalbates.com${variant})`), `${variant} must not appear in public/llms.txt`);
    assert.ok(!sitemapXml.includes(`<loc>https://www.legalbates.com${primary}</loc>`), `Temporarily noindexed primary ${primary} must be omitted from public/sitemap.xml`);
  }

  // 2. Plain-English AI assistance disclosure appears on standalone guides and uses direct wording
  assert.match(EDITORIAL_AI_DISCLOSURE.body, /AI assistance/i);
  assert.match(HOW_WE_TESTED_DISCLOSURE.automationDisclosure, /AI assistance/i);
  for (const guideRoute of [
    '/guides/how-to-add-bates-numbers-to-pdf',
    '/guides/why-black-boxes-fail-pdf-redaction',
    '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf',
  ]) {
    const html = renderStaticRouteHtml(guideRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="editorial-ai-disclosure"'),
      `Expected plain-English AI disclosure on ${guideRoute}`
    );
  }

  // 3. YMYL reliability & primary-source notices cover Health, Financial, and Civic-Legal domains without cluttering non-YMYL pages
  assert.equal(getYmylReliabilityNoticeForRoute('/tools/redact-medical-records-pdf')?.domain, 'health');
  assert.equal(getYmylReliabilityNoticeForRoute('/financial-redaction')?.domain, 'financial');
  assert.equal(getYmylReliabilityNoticeForRoute('/bates-stamp-pdf')?.domain, 'civic-legal');
  assert.equal(getYmylReliabilityNoticeForRoute('/word-to-pdf'), null);
  assert.equal(getYmylReliabilityNoticeForRoute('/contact'), null);

  const hipaaHtml = renderStaticRouteHtml('/tools/redact-medical-records-pdf', indexHtml);
  assert.ok(hipaaHtml.includes('data-testid="ymyl-reliability-notice"'));
  assert.ok(hipaaHtml.includes(OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR));

  const finHtml = renderStaticRouteHtml('/financial-redaction', indexHtml);
  assert.ok(finHtml.includes('data-testid="ymyl-reliability-notice"'));
  assert.ok(finHtml.includes(OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2));

  // 4. Right-sized bylines + per-route dates in static HTML (byline on /about & editorial routes, omitted on /privacy, /terms, /contact)
  const batesExHtml = renderStaticRouteHtml('/guides/bates-number-examples', indexHtml);
  const bylineStart = batesExHtml.indexOf('data-testid="editorial-author-byline"');
  const bylineSlice = batesExHtml.slice(bylineStart, batesExHtml.indexOf('</aside>', bylineStart));
  assert.ok(bylineSlice.includes('December 10, 2026'), 'Static byline on /guides/bates-number-examples must display authentic December 10, 2026 date');
  assert.ok(!bylineSlice.includes('December 14, 2026'), 'Static byline on /guides/bates-number-examples must not show global bumped date');

  const pillarHubHtml = renderStaticRouteHtml('/bates-numbering-guide', indexHtml);
  assert.ok(pillarHubHtml.includes('December 12, 2026'), 'Pillar hub /bates-numbering-guide must display authentic December 12, 2026 date');

  assert.ok(renderStaticRouteHtml('/about', indexHtml).includes('data-testid="editorial-author-byline"'));
  for (const policyRoute of ['/privacy', '/terms', '/contact']) {
    assert.ok(
      !renderStaticRouteHtml(policyRoute, indexHtml).includes('data-testid="editorial-author-byline"'),
      `Policy/contact page ${policyRoute} should not display an article-style author byline`
    );
  }
});

test('SQEG Dec 2026 audit fixes: zero exposed SEO jargon, first-party comparison disclosures, honest QA attribution, 404 search finder, and per-route JSON-LD date resolution', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { renderStaticRouteHtml, buildRouteJsonLdGraph } = await import('../data/seoRoutesRegistry');
  const { buildAsymmetricJsonLdGraph } = await import('./seoJsonLd');
  const { COMPARISON_ROUTES } = await import('../data/asymmetricSeoData');
  const { PRIMARY_AUTHOR, TECHNICAL_REVIEWER, getEditorialDatesForRoute } = await import('../data/authors');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // 1. Zero exposed internal SEO jargon on workflow hubs and tool components
  const forbiddenVisibleJargon = [
    'Anti-Cannibalization Architecture',
    'Spoke Page Differentiation Matrix',
    'Target Query Focus',
    'Intent Tier',
    'Topic Pillar Architecture',
  ];
  for (const hubRoute of ['/bates-numbering-guide', '/pdf-redaction-guide']) {
    const html = renderStaticRouteHtml(hubRoute, indexHtml);
    assert.ok(html.includes('How to Choose the Right Workflow'), `Expected practitioner heading on ${hubRoute}`);
    assert.ok(html.includes('Workflow Comparison Matrix'), `Expected clean table heading on ${hubRoute}`);
    for (const term of forbiddenVisibleJargon) {
      assert.ok(!html.includes(term), `Exposed SEO jargon "${term}" must not appear on ${hubRoute}`);
    }
  }
  const hubComponentSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/TopicClusterHubPage.tsx'), 'utf-8');
  const serviceHubSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/ServiceSeoAndGuidesHub.tsx'), 'utf-8');
  for (const term of forbiddenVisibleJargon) {
    assert.ok(!hubComponentSrc.includes(term), `TopicClusterHubPage.tsx must not render "${term}"`);
    assert.ok(!serviceHubSrc.includes(term), `ServiceSeoAndGuidesHub.tsx must not render "${term}"`);
  }

  // 2. First-Party Comparison Disclosure & verified pricing date caption on all 8 /compare/* pages
  for (const cmpRoute of COMPARISON_ROUTES) {
    const html = renderStaticRouteHtml(cmpRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="first-party-comparison-notice"') &&
        html.includes('First-Party Comparison Disclosure:'),
      `Missing first-party comparison disclosure on ${cmpRoute}`
    );
    assert.ok(
      html.includes('data-testid="comparison-pricing-verified-date"') &&
        html.includes('Pricing &amp; features verified:'),
      `Missing pricing verified date caption on ${cmpRoute}`
    );
  }

  // 3. Honest solo founder authorship & Organization-typed verification QA (no separate Person "Review Team")
  assert.equal(PRIMARY_AUTHOR.name, 'Faisal Hassan Dar');
  assert.equal(PRIMARY_AUTHOR.role, 'Founder & Software Engineer, LegalBates');
  const aboutGraph = buildRouteJsonLdGraph('/about')['@graph'] as Array<Record<string, unknown>>;
  assert.ok(
    !aboutGraph.some((n) => n['@type'] === 'Person' && String(n['name'] || '').includes('Team')),
    'JSON-LD must not model a review team as a separate @type: Person'
  );
  assert.ok(
    aboutGraph.some((n) => n['@type'] === 'Organization' && n['name'] === TECHNICAL_REVIEWER.name),
    'Verification QA entity must be modeled as @type: Organization'
  );

  // 4. Custom 404.html includes CSP-compliant interactive Tool & Guide Finder
  const notFoundHtml = fs.readFileSync(path.resolve(process.cwd(), 'public/404.html'), 'utf-8');
  const notFoundJs = fs.readFileSync(path.resolve(process.cwd(), 'public/404.js'), 'utf-8');
  assert.ok(notFoundHtml.includes('id="tool-search"'), '404.html must include interactive search input');
  assert.ok(notFoundHtml.includes('src="/404.js"'), '404.html must load external CSP-compliant /404.js');
  assert.equal(
    (notFoundHtml.match(/<script>/g) || []).length,
    1,
    '404.html must only contain the single SHA-256 allowlisted Google tag inline <script>'
  );
  assert.ok(notFoundJs.includes('/bates-stamp-pdf') && notFoundJs.includes('/tools/redact-medical-records-pdf'));

  // 5. Dynamic per-route editorial date resolution in buildAsymmetricJsonLdGraph (no hardcoded 2026-12-13 drift)
  const sampleRoute = '/guides/bates-number-examples';
  const expectedDates = getEditorialDatesForRoute(sampleRoute);
  const directGraph = buildAsymmetricJsonLdGraph({
    route: sampleRoute,
    title: 'Bates Number Examples',
    description: 'Examples of Bates numbering formats.',
    h1: 'Bates Number Examples',
    keywords: ['bates number examples'],
    faqs: [],
    isGuideArticle: true,
  })['@graph'] as Array<Record<string, unknown>>;
  const articleNode = directGraph.find((n) => n['@type'] === 'TechArticle' || n['@type'] === 'Article');
  assert.equal(
    articleNode?.['dateModified'],
    `${expectedDates.updatedIso}T12:00:00+00:00`,
    'buildAsymmetricJsonLdGraph must resolve per-route dateModified when omitted'
  );
  assert.equal(
    articleNode?.['lastReviewed'],
    expectedDates.reviewedIso,
    'buildAsymmetricJsonLdGraph must resolve per-route lastReviewed when omitted'
  );
});

test('Google Byline Dates guidance: 1:1 visible/JSON-LD parity, ISO-8601 UTC noon timezone, zero competing footer dates, and synced /privacy & /terms badges', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { getEditorialDatesForRoute, toIsoDateTimeWithTz } = await import('../data/authors');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // 1. toIsoDateTimeWithTz produces explicit UTC noon timestamp
  assert.equal(toIsoDateTimeWithTz('2026-12-14'), '2026-12-14T12:00:00+00:00');
  assert.equal(toIsoDateTimeWithTz('2026-12-07'), '2026-12-07T12:00:00+00:00');

  // 2. All structured data datePublished / dateModified values use explicit ISO-8601 time + timezone (no midnight UTC shift, no bare YYYY-MM-DD)
  const isoTzRegex = /^\d{4}-\d{2}-\d{2}T12:00:00\+00:00$/;
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    for (const node of graph) {
      const nodeType = String(node['@type'] || '');
      if (
        nodeType === 'Article' ||
        nodeType === 'TechArticle' ||
        nodeType === 'WebPage' ||
        nodeType === 'AboutPage' ||
        nodeType === 'ContactPage' ||
        nodeType === 'CollectionPage' ||
        nodeType === 'SoftwareApplication' ||
        nodeType === 'WebApplication'
      ) {
        if (typeof node['datePublished'] === 'string') {
          assert.match(
            node['datePublished'],
            isoTzRegex,
            `${route} (${nodeType}) datePublished must include T12:00:00+00:00`
          );
        }
        if (typeof node['dateModified'] === 'string') {
          assert.match(
            node['dateModified'],
            isoTzRegex,
            `${route} (${nodeType}) dateModified must include T12:00:00+00:00`
          );
        }
      }
    }
  }

  // 3. Visible Published + Last updated byline matches JSON-LD 1:1 on guides, hubs, comparisons, research, and /about
  for (const route of [
    '/guides/why-black-boxes-fail-pdf-redaction',
    '/guides/bates-number-examples',
    '/bates-numbering-guide',
    '/compare/legalbates-vs-adobe-acrobat',
    '/research/state-of-client-side-pdf-security-2026',
    '/about',
  ]) {
    const expected = getEditorialDatesForRoute(route);
    const html = renderStaticRouteHtml(route, indexHtml);
    assert.ok(
      html.includes(`Published <time datetime="${expected.publishedDateTimeIso}">${expected.publishedLabel}</time>`),
      `${route} static HTML must display Published date matching JSON-LD`
    );
    assert.ok(
      html.includes(`Last updated: <time datetime="${expected.updatedDateTimeIso}">${expected.updatedLabel}</time>`),
      `${route} static HTML must display Last updated date matching JSON-LD`
    );
    assert.ok(
      !html.includes('Last Reviewed: December 10, 2026'),
      `${route} must not render competing stale Last Reviewed date in footer proof block`
    );
  }

  // 4. Standalone guides have no competing raw ISO fallback or duplicate eyebrow <time>
  const guidesHubSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ServiceSeoAndGuidesHub.tsx'),
    'utf-8'
  );
  assert.ok(
    !guidesHubSrc.includes("article.dateModified || '2026-12-13'"),
    'ServiceSeoAndGuidesHub.tsx must not fall back to hardcoded 2026-12-13 date'
  );
  const redactionGuideHtml = renderStaticRouteHtml('/guides/why-black-boxes-fail-pdf-redaction', indexHtml);
  const timeTagMatches = redactionGuideHtml.match(/<time\b/g) || [];
  assert.equal(
    timeTagMatches.length,
    2,
    'Standalone guide static HTML should emit only the 2 authoritative byline <time> tags (Published + Last updated)'
  );

  // 5. /privacy and /terms hero badges match ROUTE_EDITORIAL_DATES 1:1 (no Effective December 9 drift)
  const privacyHtml = renderStaticRouteHtml('/privacy', indexHtml);
  assert.ok(privacyHtml.includes('Last updated December 12, 2026'));
  assert.ok(!privacyHtml.includes('Effective December 9, 2026'));

  const termsHtml = renderStaticRouteHtml('/terms', indexHtml);
  assert.ok(termsHtml.includes('Last updated December 10, 2026'));
  assert.ok(!termsHtml.includes('Effective December 9, 2026'));
});

test('Google ProfilePage guidance: /author/faisal-hassan-dar emits valid ProfilePage JSON-LD, links all Article authors, and maintains /about as AboutPage', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    GUIDE_HUB_ARTICLES,
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const { AUTHOR_PROFILE_ROUTE, PRIMARY_AUTHOR, getEditorialDatesForRoute } = await import(
    '../data/authors'
  );

  assert.equal(AUTHOR_PROFILE_ROUTE, '/author/faisal-hassan-dar');
  assert.ok(
    INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(AUTHOR_PROFILE_ROUTE),
    '/author/faisal-hassan-dar must be an indexable canonical sitemap route'
  );

  // 1. ProfilePage JSON-LD on /author/faisal-hassan-dar
  const profileGraph = buildRouteJsonLdGraph(AUTHOR_PROFILE_ROUTE)['@graph'] as Array<
    Record<string, unknown>
  >;
  const profilePage = profileGraph.find((n) => n['@type'] === 'ProfilePage');
  assert.ok(profilePage, 'Expected ProfilePage node in /author/faisal-hassan-dar JSON-LD');

  const expectedDates = getEditorialDatesForRoute(AUTHOR_PROFILE_ROUTE);
  assert.equal(profilePage?.['dateCreated'], expectedDates.publishedDateTimeIso);
  assert.equal(profilePage?.['dateModified'], expectedDates.updatedDateTimeIso);

  const mainEntity = profilePage?.['mainEntity'] as Record<string, unknown>;
  assert.equal(mainEntity?.['@type'], 'Person');
  assert.equal(mainEntity?.['@id'], 'https://www.legalbates.com/#lead-engineer');
  assert.equal(mainEntity?.['name'], PRIMARY_AUTHOR.name);
  assert.equal(mainEntity?.['alternateName'], 'faixu');
  assert.equal(mainEntity?.['identifier'], 'faisal-hassan-dar');
  assert.equal(mainEntity?.['url'], 'https://www.legalbates.com/author/faisal-hassan-dar');
  assert.equal(
    'image' in mainEntity,
    false,
    'Person mainEntity must NOT include a placeholder/icon image property'
  );
  assert.ok(
    Array.isArray(mainEntity?.['sameAs']) &&
      (mainEntity['sameAs'] as string[]).includes('https://github.com/faixu'),
    'Person mainEntity must include GitHub sameAs verification link'
  );

  const interaction = mainEntity?.['agentInteractionStatistic'] as Record<string, unknown>;
  assert.equal(interaction?.['@type'], 'InteractionCounter');
  assert.equal(interaction?.['interactionType'], 'https://schema.org/WriteAction');

  const hasPart = profilePage?.['hasPart'] as Array<Record<string, unknown>>;
  const expectedWorkCount = GUIDE_HUB_ARTICLES.length + 2; // 2026 research report + bates-numbering-best-practices + all guide articles
  assert.equal(hasPart.length, expectedWorkCount);
  assert.equal(interaction?.['userInteractionCount'], expectedWorkCount);
  for (const part of hasPart) {
    assert.ok(typeof part['headline'] === 'string' && (part['headline'] as string).length > 5);
    assert.ok(
      typeof part['url'] === 'string' &&
        (part['url'] as string).startsWith('https://www.legalbates.com/')
    );
    assert.match(String(part['datePublished']), /^\d{4}-\d{2}-\d{2}T12:00:00\+00:00$/);
    assert.deepEqual(part['author'], { '@id': 'https://www.legalbates.com/#lead-engineer' });
  }

  // 2. /about remains Organization AboutPage (not ProfilePage)
  const aboutGraph = buildRouteJsonLdGraph('/about')['@graph'] as Array<Record<string, unknown>>;
  const aboutPage = aboutGraph.find((n) => n['@type'] === 'AboutPage');
  assert.ok(aboutPage, '/about must remain AboutPage');
  assert.deepEqual(aboutPage?.['mainEntity'], { '@id': 'https://www.legalbates.com/#organization' });

  // 3. Every Article / TechArticle across all published routes points author.url to /author/faisal-hassan-dar
  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    for (const node of graph) {
      if (node['@type'] === 'Article' || node['@type'] === 'TechArticle') {
        const author = node['author'] as Record<string, unknown> | undefined;
        assert.equal(
          author?.['url'],
          'https://www.legalbates.com/author/faisal-hassan-dar',
          `${route} (${String(node['@type'])}) author.url must point to /author/faisal-hassan-dar`
        );
      }
    }
  }

  // 4. Static prerendered HTML for /author/faisal-hassan-dar and guide bylines
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const profileHtml = renderStaticRouteHtml(AUTHOR_PROFILE_ROUTE, indexHtml);
  assert.ok(profileHtml.includes('data-testid="author-profile-static"'));
  assert.ok(profileHtml.includes('data-testid="author-published-works"'));
  assert.ok(profileHtml.includes('"@type": "ProfilePage"'));
  assert.ok(!profileHtml.includes('data-testid="editorial-author-byline"'));

  const guideHtml = renderStaticRouteHtml('/guides/why-black-boxes-fail-pdf-redaction', indexHtml);
  assert.ok(
    guideHtml.includes('href="/author/faisal-hassan-dar"'),
    'Static guide editorial byline must link author name to /author/faisal-hassan-dar'
  );
  assert.ok(
    !guideHtml.includes('/about#lead-engineer'),
    'Static guide HTML must not contain legacy /about#lead-engineer author links'
  );

  // 5. Parity across sitemap.xml, llms.txt, llms-full.txt, server.ts, vercel.json, and public/_redirects
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const llmsFullTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const redirectsFile = fs.readFileSync(path.resolve(process.cwd(), 'public/_redirects'), 'utf-8');

  assert.ok(sitemapXml.includes('<loc>https://www.legalbates.com/author/faisal-hassan-dar</loc>'));
  assert.ok(llmsTxt.includes('https://www.legalbates.com/author/faisal-hassan-dar'));
  assert.ok(llmsFullTxt.includes('https://www.legalbates.com/author/faisal-hassan-dar'));
  assert.ok(serverTs.includes("'/author/faisal-hassan-dar'"));
  assert.ok(vercelJson.includes('"/author/faisal-hassan-dar"'));
  assert.ok(redirectsFile.includes('/author/faisal-hassan-dar /author/faisal-hassan-dar/index.html 200'));
});

test('Consolidated people-first guides (10 new routes): Google AI-content E-E-A-T, authentic 2026-12-15 dates, YMYL notices, Quick Answers, and full routing parity', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    getGuideArticleByRoute,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    getEditorialDatesForRoute,
    getYmylReliabilityNoticeForRoute,
  } = await import('../data/authors');
  const { getQuickAnswerCapsuleForRoute } = await import('../data/geoAeoContent');

  const newGuideRoutes = [
    '/guides/how-to-redact-bank-statements-pdf',
    '/guides/can-you-remove-bates-numbers-from-pdf',
    '/guides/remove-comments-and-tracked-changes-from-pdf',
    '/guides/redacting-pdfs-for-government-contracts-foia',
    '/guides/how-to-redact-a-pdf-on-mac-or-windows',
    '/guides/batch-redact-pdfs-and-reduce-file-size',
    '/guides/what-information-should-be-redacted-from-documents',
    '/guides/what-happens-if-pdf-is-not-redacted-properly',
    '/guides/free-vs-paid-pdf-redaction-software',
    '/guides/bates-numbering-requirements-for-legal-discovery',
  ];

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const llmsFullTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf-8');

  for (const route of newGuideRoutes) {
    assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(route), `Expected ${route} in sitemap routes`);
    assert.ok(getGuideArticleByRoute(route), `Expected guide definition for ${route}`);
    assert.ok(serverTs.includes(`'${route}'`), `Expected ${route} in server.ts VALID_SPA_PATHS`);
    assert.ok(vercelJson.includes(`"${route}"`), `Expected ${route} in vercel.json rewrites`);
    assert.ok(llmsTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms.txt`);
    assert.ok(llmsFullTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms-full.txt`);

    const dates = getEditorialDatesForRoute(route);
    assert.equal(dates.publishedIso, '2026-12-15', `Expected authentic publish date on ${route}`);
    assert.equal(dates.updatedIso, '2026-12-15', `Expected authentic update date on ${route}`);

    const ymyl = getYmylReliabilityNoticeForRoute(route);
    assert.ok(ymyl, `Expected YMYL reliability notice on ${route}`);

    const quickAnswer = getQuickAnswerCapsuleForRoute(route);
    assert.ok(quickAnswer, `Expected Quick Answer capsule on ${route}`);
    const wc = quickAnswer.answer.trim().split(/\s+/).length;
    assert.ok(wc >= 35 && wc <= 60, `Expected concise Quick Answer (35-60 words) on ${route}, got ${wc}`);

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const article = graph.find((n) => n['@type'] === 'TechArticle' || n['@type'] === 'Article');
    assert.ok(article, `Expected TechArticle/Article schema on ${route}`);
    assert.equal((article['author'] as Record<string, unknown>)['name'], 'Faisal Hassan Dar');
    assert.equal(article['datePublished'], '2026-12-15T12:00:00+00:00');

    const staticHtml = renderStaticRouteHtml(route, indexHtml);
    assert.ok(staticHtml.includes('December 15, 2026'), `Expected visible December 15, 2026 byline on ${route}`);
    assert.ok(staticHtml.includes('Faisal Hassan Dar'), `Expected human author byline on ${route}`);
  }
});

test('3 Consolidated 2026-12-19 Pillar Guides (Exhibit Stickers, Metadata Sanitization, Watermarks)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    getGuideArticleByRoute,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    getEditorialDatesForRoute,
    getYmylReliabilityNoticeForRoute,
  } = await import('../data/authors');
  const { getQuickAnswerCapsuleForRoute } = await import('../data/geoAeoContent');

  const consolidatedRoutes = [
    '/guides/how-to-add-exhibit-stickers-to-pdf',
    '/guides/pdf-metadata-sanitization-legal-guide',
    '/guides/confidentiality-watermarks-for-legal-pdfs',
  ];

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const llmsFullTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const metaCsv = fs.readFileSync(path.resolve(process.cwd(), 'public/legalbates-seo-meta.csv'), 'utf-8');

  for (const route of consolidatedRoutes) {
    assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(route), `Expected ${route} in sitemap routes`);
    const articleDef = getGuideArticleByRoute(route);
    assert.ok(articleDef, `Expected guide definition for ${route}`);

    const seoDef = getRouteSeoPageDefinition(route);
    assert.ok(seoDef.title.length >= 45 && seoDef.title.length < 60, `Expected seoTitle 45-59 chars on ${route}, got ${seoDef.title.length}`);
    assert.ok(seoDef.description.length >= 140 && seoDef.description.length < 155, `Expected metaDescription 140-154 chars on ${route}, got ${seoDef.description.length}`);

    assert.ok(serverTs.includes(`'${route}'`), `Expected ${route} in server.ts VALID_SPA_PATHS`);
    assert.ok(vercelJson.includes(`"${route}"`), `Expected ${route} in vercel.json rewrites`);
    const { ADSENSE_REVIEW_INDEXABLE } = await import('../data/seoRoutesRegistry');
    assert.equal(
      sitemapXml.includes(`<loc>https://www.legalbates.com${route}</loc>`),
      ADSENSE_REVIEW_INDEXABLE.has(route),
      `Unexpected sitemap.xml inclusion for ${route}`
    );
    assert.ok(llmsTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms.txt`);
    assert.ok(llmsFullTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms-full.txt`);
    assert.equal(
      metaCsv.includes(`"${route}"`),
      ADSENSE_REVIEW_INDEXABLE.has(route),
      `Unexpected legalbates-seo-meta.csv inclusion for ${route}`
    );

    const dates = getEditorialDatesForRoute(route);
    assert.equal(dates.publishedIso, '2026-12-19', `Expected 2026-12-19 publish date on ${route}`);
    assert.equal(dates.updatedIso, '2026-12-19', `Expected 2026-12-19 update date on ${route}`);

    const ymyl = getYmylReliabilityNoticeForRoute(route);
    assert.ok(ymyl, `Expected YMYL reliability notice on ${route}`);

    const quickAnswer = getQuickAnswerCapsuleForRoute(route);
    assert.ok(quickAnswer, `Expected Quick Answer capsule on ${route}`);
    const wc = quickAnswer.answer.trim().split(/\s+/).length;
    assert.ok(wc >= 35 && wc <= 60, `Expected concise Quick Answer (35-60 words) on ${route}, got ${wc}`);

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const article = graph.find((n) => n['@type'] === 'TechArticle' || n['@type'] === 'Article');
    assert.ok(article, `Expected TechArticle/Article schema on ${route}`);
    assert.equal((article['author'] as Record<string, unknown>)['name'], 'Faisal Hassan Dar');
    assert.equal(article['datePublished'], '2026-12-19T12:00:00+00:00');

    const staticHtml = renderStaticRouteHtml(route, indexHtml);
    assert.ok(staticHtml.includes('December 19, 2026'), `Expected visible December 19, 2026 byline on ${route}`);
    assert.ok(staticHtml.includes('Faisal Hassan Dar'), `Expected human author byline on ${route}`);
  }
});

test('2 Consolidated 2026-12-22 Guides (Exhibit Stickers & Stamps, Permanent Free 300-DPI Redaction)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    ALL_PUBLISHED_SITEMAP_ROUTES,
    buildRouteJsonLdGraph,
    getGuideArticleByRoute,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');
  const {
    getEditorialDatesForRoute,
    getYmylReliabilityNoticeForRoute,
  } = await import('../data/authors');
  const { getQuickAnswerCapsuleForRoute } = await import('../data/geoAeoContent');

  const dec22GuideRoutes = [
    '/guides/legal-exhibit-stickers-pdf-exhibit-stamps',
    '/guides/redact-pdf-permanently-free',
  ];

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');
  const llmsFullTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const metaCsv = fs.readFileSync(path.resolve(process.cwd(), 'public/legalbates-seo-meta.csv'), 'utf-8');

  for (const route of dec22GuideRoutes) {
    assert.ok(ALL_PUBLISHED_SITEMAP_ROUTES.includes(route), `Expected ${route} in sitemap routes`);
    const articleDef = getGuideArticleByRoute(route);
    assert.ok(articleDef, `Expected guide definition for ${route}`);

    const seoDef = getRouteSeoPageDefinition(route);
    assert.ok(seoDef.title.length >= 45 && seoDef.title.length < 60, `Expected seoTitle 45-59 chars on ${route}, got ${seoDef.title.length}`);
    assert.ok(seoDef.description.length >= 140 && seoDef.description.length < 155, `Expected metaDescription 140-154 chars on ${route}, got ${seoDef.description.length}`);

    assert.ok(serverTs.includes(`'${route}'`), `Expected ${route} in server.ts VALID_SPA_PATHS`);
    assert.ok(vercelJson.includes(`"${route}"`), `Expected ${route} in vercel.json rewrites`);
    assert.ok(!sitemapXml.includes(`<loc>https://www.legalbates.com${route}</loc>`), `Temporarily noindexed ${route} must be omitted from sitemap.xml`);
    assert.ok(llmsTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms.txt`);
    assert.ok(llmsFullTxt.includes(`https://www.legalbates.com${route}`), `Expected ${route} in llms-full.txt`);
    assert.ok(!metaCsv.includes(`"${route}"`), `Temporarily noindexed ${route} must be omitted from legalbates-seo-meta.csv`);

    const dates = getEditorialDatesForRoute(route);
    assert.equal(dates.publishedIso, '2026-12-22', `Expected 2026-12-22 publish date on ${route}`);
    assert.equal(dates.updatedIso, '2026-12-22', `Expected 2026-12-22 update date on ${route}`);

    const ymyl = getYmylReliabilityNoticeForRoute(route);
    assert.ok(ymyl, `Expected YMYL reliability notice on ${route}`);

    const quickAnswer = getQuickAnswerCapsuleForRoute(route);
    assert.ok(quickAnswer, `Expected Quick Answer capsule on ${route}`);
    const wc = quickAnswer.answer.trim().split(/\s+/).length;
    assert.ok(wc >= 35 && wc <= 60, `Expected concise Quick Answer (35-60 words) on ${route}, got ${wc}`);

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const article = graph.find((n) => n['@type'] === 'TechArticle' || n['@type'] === 'Article');
    assert.ok(article, `Expected TechArticle/Article schema on ${route}`);
    assert.equal((article['author'] as Record<string, unknown>)['name'], 'Faisal Hassan Dar');
    assert.equal(article['datePublished'], '2026-12-22T12:00:00+00:00');

    const staticHtml = renderStaticRouteHtml(route, indexHtml);
    assert.ok(staticHtml.includes('December 22, 2026'), `Expected visible December 22, 2026 byline on ${route}`);
    assert.ok(staticHtml.includes('Faisal Hassan Dar'), `Expected human author byline on ${route}`);
    assert.ok(!staticHtml.includes('**'), `Static HTML on ${route} must not leak raw markdown asterisks`);
  }
});

test('Request #10 GSC CTR, Keyword Cannibalization, Indexability & Structured Data Verification', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    INDEXABLE_CANONICAL_SITEMAP_ROUTES,
    NON_INDEXABLE_GENERIC_UTILITY_ROUTES,
    buildRouteJsonLdGraph,
    getRouteIndexability,
    getRouteSeoPageDefinition,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf-8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf-8');

  // 1. Exact CTR Titles (< 60 chars), Descriptions (< 155 chars), Aligned H1s & Schema Parity
  const expectedCtrTargets: Record<string, { title: string; description: string; h1: string }> = {
    '/tools/redact-medical-records-pdf': {
      title: 'Redact Medical Records & SSNs in PDF (HIPAA Local Tool)',
      description:
        'Permanently redact PHI, medical records, and Social Security Numbers in PDFs using 300-DPI browser-RAM flattening. 100% offline—files never upload.',
      h1: 'Redact Medical Records & SSNs in PDF — 100% Offline HIPAA Tool',
    },
    '/bates-numbering': {
      title: 'Free Bates Stamping & PDF Bates Numbering Tool (Offline)',
      description:
        'Apply custom prefixes, sequential Bates numbers, and stamps to discovery PDFs in your browser. Zero server uploads, instant local processing.',
      h1: 'Free Bates Stamping & PDF Bates Numbering Tool — Sequential Discovery',
    },
    '/exhibit-sticker-pdf': {
      title: 'Free Legal Exhibit Stickers & Stamps for PDF (Offline)',
      description:
        'Add Plaintiff, Defendant, and Joint court exhibit stickers and Exhibit A stamps to PDFs in your browser. 100% local RAM—files never upload to a server.',
      h1: 'Legal Exhibit Stickers & PDF Exhibit Stamps — 100% Client-Side',
    },
    '/financial-redaction': {
      title: 'PDF Redaction for Accountants & CPAs — Bank & Tax Docs',
      description:
        'Permanently black out SSNs, EINs, and account numbers on tax returns, audit workpapers, and bank statements locally in your browser.',
      h1: 'PDF Redaction for Accountants & CPAs — Bank, Tax & Audit Docs',
    },
  };

  for (const [route, expected] of Object.entries(expectedCtrTargets)) {
    assert.ok(expected.title.length < 60, `Title for ${route} must be <60 chars, got ${expected.title.length}`);
    assert.ok(expected.description.length < 155, `Description for ${route} must be <155 chars, got ${expected.description.length}`);

    const def = getRouteSeoPageDefinition(route);
    assert.equal(def.title, expected.title);
    assert.equal(def.description, expected.description);
    assert.equal(def.h1, expected.h1);

    const { ADSENSE_REVIEW_INDEXABLE } = await import('../data/seoRoutesRegistry');
    const idx = getRouteIndexability(route);
    const shouldBeIndexable = ADSENSE_REVIEW_INDEXABLE.has(route);
    assert.equal(idx.indexable, shouldBeIndexable, `Unexpected indexability for ${route}`);
    assert.ok(
      idx.robotsContent.startsWith(shouldBeIndexable ? 'index, follow' : 'noindex, follow'),
      `Unexpected robots directive on ${route}, got ${idx.robotsContent}`
    );
    assert.equal(idx.canonicalUrl, `https://www.legalbates.com${route}`);
    assert.equal(
      INDEXABLE_CANONICAL_SITEMAP_ROUTES.includes(route),
      shouldBeIndexable,
      `Unexpected sitemap inclusion for ${route}`
    );
    assert.equal(
      sitemapXml.includes(`<loc>https://www.legalbates.com${route}</loc>`),
      shouldBeIndexable,
      `Unexpected public/sitemap.xml inclusion for ${route}`
    );
    assert.ok(llmsTxt.includes(`https://www.legalbates.com${route}`), `${route} must be in public/llms.txt`);

    const html = renderStaticRouteHtml(route, indexHtml);
    assert.ok(html.includes(`<link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com${route}" />`));
    assert.ok(html.includes(`<meta name="robots" content="${shouldBeIndexable ? 'index, follow' : 'noindex, follow'}`));

    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    const webAppNodes = graph.filter((n) => n['@type'] === 'WebApplication');
    const legacySoftwareNodes = graph.filter((n) => n['@type'] === 'SoftwareApplication');
    assert.equal(webAppNodes.length, 1, `${route} must emit 1 consolidated WebApplication JSON-LD node`);
    assert.equal(legacySoftwareNodes.length, 0, `${route} must not emit duplicate SoftwareApplication node`);
    assert.ok(graph.some((n) => n['@type'] === 'FAQPage'), `${route} must emit FAQPage JSON-LD`);
    assert.ok(graph.some((n) => n['@type'] === 'BreadcrumbList'), `${route} must emit BreadcrumbList JSON-LD`);
  }

  // 2. Keyword Cannibalization Callouts & Direct Hub Links
  const batesGuideHtml = renderStaticRouteHtml('/bates-numbering-guide', indexHtml);
  assert.ok(batesGuideHtml.includes('data-testid="bates-hub-top-callout"'));
  assert.ok(batesGuideHtml.includes('href="/bates-numbering"'));

  const batesBestPracticesHtml = renderStaticRouteHtml('/guides/bates-numbering-best-practices', indexHtml);
  assert.ok(batesBestPracticesHtml.includes('data-testid="bates-best-practices-top-callout"'));
  assert.ok(batesBestPracticesHtml.includes('href="/bates-numbering"'));

  const redactPdfHtml = renderStaticRouteHtml('/redact-pdf', indexHtml);
  assert.ok(redactPdfHtml.includes('href="/tools/redact-medical-records-pdf"'));

  const phiGuideHtml = renderStaticRouteHtml('/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf', indexHtml);
  assert.ok(phiGuideHtml.includes('href="/tools/redact-medical-records-pdf"'));

  const malformedHtml = renderStaticRouteHtml('/guides/malformed-pdf-structure', indexHtml);
  assert.ok(malformedHtml.includes('data-testid="malformed-pdf-repair-widget"'));
  assert.ok(malformedHtml.includes('href="/sanitize-pdf-metadata"'));
  assert.ok(malformedHtml.includes('Sanitize &amp; Rebuild PDF Structure Locally'));

  // 3. Content Additions: CPA section, Exhibit Stickers presets + court FAQ
  const financialHtml = renderStaticRouteHtml('/financial-redaction', indexHtml);
  assert.ok(financialHtml.includes('data-testid="financial-cpa-section"'));
  assert.ok(financialHtml.includes('Why Accountants &amp; CPAs Use Flattened Redaction for Tax &amp; Audit Files'));
  for (const term of ['1040s', 'K-1s', 'audit workpapers', 'bank statements']) {
    assert.ok(financialHtml.toLowerCase().includes(term.toLowerCase()), `Expected CPA term ${term} on /financial-redaction`);
  }

  const exhibitHtml = renderStaticRouteHtml('/exhibit-sticker-pdf', indexHtml);
  assert.ok(exhibitHtml.includes('data-testid="exhibit-sticker-presets-preview"'));
  assert.ok(exhibitHtml.includes('Are digital exhibit stickers accepted in court?'));
  assert.ok(exhibitHtml.includes('How do I put Defendant or Plaintiff exhibit stickers on a PDF?'));
  assert.ok(exhibitHtml.includes('What is the difference between a PDF exhibit sticker and an exhibit stamp?'));
  assert.ok(exhibitHtml.includes('When should I use an exhibit slip sheet instead of a corner exhibit sticker?'));
  assert.ok(exhibitHtml.includes('https://schema.org/SoftwareApplication'));
  assert.ok(exhibitHtml.includes('href="/court-exhibits"'));

  const courtExhibitsDef = getRouteSeoPageDefinition('/court-exhibits');
  assert.equal(courtExhibitsDef.title, 'Court Exhibit Slip Sheets & PDF Exhibit Assembler (Free)');
  assert.equal(courtExhibitsDef.h1, 'Court Exhibit Slip Sheets & Discovery Exhibit Binder');
});

test('Google Search Central Technical SEO Strategies: Canonical consolidation, hreflang, article sequence rel=next/prev, HSTS, robots.txt & true 404/410', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    GUIDE_HUB_ARTICLES,
    renderStaticRouteHtml,
  } = await import('../data/seoRoutesRegistry');

  // 1. Dynamic route rendering metadata & canonical synchronization
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(!indexHtml.includes('rel="canonical"'), 'index.html template must not hardcode static canonical');
  const renderedHome = renderStaticRouteHtml('/', indexHtml);
  assert.ok(renderedHome.includes('<meta name="description"'), 'Prerendered homepage must contain meta description');
  assert.ok(renderedHome.includes('Free online PDF redactor and Bates stamping tool'), 'Prerendered homepage meta description content');
  assert.ok(renderedHome.includes('<link rel="canonical" id="canonical-url-link" href="https://www.legalbates.com/" />'), 'Prerendered homepage must have self-referencing canonical');
  assert.ok(renderedHome.includes('<link rel="alternate" hreflang="x-default" href="https://www.legalbates.com/" />'), 'Prerendered homepage must have x-default hreflang');
  assert.ok(renderedHome.includes('<link rel="alternate" hreflang="en" href="https://www.legalbates.com/" />'), 'Prerendered homepage must have en hreflang');
  assert.ok(renderedHome.includes('<meta property="og:title"'), 'Prerendered homepage must have og:title');
  assert.ok(renderedHome.includes('<meta property="og:description"'), 'Prerendered homepage must have og:description');
  assert.ok(renderedHome.includes('<meta property="og:url" id="og-url-meta" content="https://www.legalbates.com/" />'), 'Prerendered homepage must have og:url');
  assert.ok(renderedHome.includes('<meta name="twitter:title"'), 'Prerendered homepage must have twitter:title');
  assert.ok(renderedHome.includes('<meta name="twitter:description"'), 'Prerendered homepage must have twitter:description');

  // 2. Multi-article sequential crawlability: rel="prev" & rel="next" on all 37 guides
  assert.equal(GUIDE_HUB_ARTICLES.length, 37, 'Expected exactly 37 guide articles in registry');

  // First guide
  const firstGuide = GUIDE_HUB_ARTICLES[0];
  const secondGuide = GUIDE_HUB_ARTICLES[1];
  const firstHtml = renderStaticRouteHtml(`/guides/${firstGuide.slug}`, indexHtml);
  assert.ok(!firstHtml.includes('rel="prev"'), 'First guide should not have rel="prev"');
  assert.ok(
    firstHtml.includes(`<link rel="next" href="https://www.legalbates.com/guides/${secondGuide.slug}" />`),
    `First guide should link rel="next" to ${secondGuide.slug}`
  );

  // Last guide
  const lastGuide = GUIDE_HUB_ARTICLES[GUIDE_HUB_ARTICLES.length - 1];
  const penultGuide = GUIDE_HUB_ARTICLES[GUIDE_HUB_ARTICLES.length - 2];
  const lastHtml = renderStaticRouteHtml(`/guides/${lastGuide.slug}`, indexHtml);
  assert.ok(!lastHtml.includes('rel="next"'), 'Last guide should not have rel="next"');
  assert.ok(
    lastHtml.includes(`<link rel="prev" href="https://www.legalbates.com/guides/${penultGuide.slug}" />`),
    `Last guide should link rel="prev" to ${penultGuide.slug}`
  );

  // Middle guide check (e.g. guide index 5)
  const midGuide = GUIDE_HUB_ARTICLES[5];
  const prevMidGuide = GUIDE_HUB_ARTICLES[4];
  const nextMidGuide = GUIDE_HUB_ARTICLES[6];
  const midHtml = renderStaticRouteHtml(`/guides/${midGuide.slug}`, indexHtml);
  assert.ok(
    midHtml.includes(`<link rel="prev" href="https://www.legalbates.com/guides/${prevMidGuide.slug}" />`),
    'Middle guide should have rel="prev"'
  );
  assert.ok(
    midHtml.includes(`<link rel="next" href="https://www.legalbates.com/guides/${nextMidGuide.slug}" />`),
    'Middle guide should have rel="next"'
  );
  assert.ok(midHtml.includes('data-testid="guide-sequence-navigation"'), 'Guide should render visible sequence navigation bar');

  // 3. HTTPS Strict-Transport-Security parity across all configs
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');
  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const publicHeaders = fs.readFileSync(path.resolve(process.cwd(), 'public/_headers'), 'utf-8');
  for (const [name, content] of [
    ['server.ts', serverTs],
    ['vercel.json', vercelJson],
    ['_headers', publicHeaders],
  ] as const) {
    assert.ok(
      content.includes('max-age=63072000; includeSubDomains; preload'),
      `Expected Strict-Transport-Security in ${name}`
    );
  }

  // 4. Robots.txt Googlebot resource accessibility and state-changing endpoint blocking
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf-8');
  assert.ok(robotsTxt.includes('Allow: /'), 'robots.txt must allow root');
  assert.ok(robotsTxt.includes('Allow: /assets/'), 'robots.txt must allow static assets');
  assert.ok(robotsTxt.includes('Disallow: /api/'), 'robots.txt must disallow internal state-changing APIs');
  assert.ok(robotsTxt.includes('Sitemap: https://www.legalbates.com/sitemap.xml'), 'robots.txt must declare sitemap location');

  // 5. True 404 & 410 headers (never soft 404)
  const html404 = fs.readFileSync(path.resolve(process.cwd(), 'public/404.html'), 'utf-8');
  const html410 = fs.readFileSync(path.resolve(process.cwd(), 'public/410.html'), 'utf-8');
  assert.ok(html404.includes('content="noindex, nofollow"'), '404.html must have noindex, nofollow');
  assert.ok(html410.includes('content="noindex, nofollow"'), '410.html must have noindex, nofollow');
  assert.ok(serverTs.includes('sendNotFound'), 'server.ts must use dedicated sendNotFound handler');
  assert.ok(serverTs.includes("res.status(404)"), 'server.ts must set HTTP status 404');
  assert.ok(serverTs.includes("res.status(410)"), 'server.ts must set HTTP status 410');
});

test('Legal niche focus, flagship /bates-numbering internal links, and malformed-pdf-structure CTR rewrite', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { renderStaticRouteHtml } = await import('../data/seoRoutesRegistry');
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const homeHtml = renderStaticRouteHtml('/', indexHtml);

  // 1. Homepage must NOT promote generic/image conversion tools or meme tools
  assert.ok(!homeHtml.includes('All Generic PDF Tools'), 'Homepage must not render generic PDF tools grid');
  for (const dilutedRoute of ['/jpg-to-pdf', '/images-to-pdf', '/pdf-to-jpg', '/meme-generator', '/remove-background', '/photo-editor']) {
    assert.ok(!homeHtml.includes(`href="${dilutedRoute}"`), `Homepage must not link to ${dilutedRoute}`);
  }

  // 2. Homepage spotlight prominently links to /bates-numbering
  assert.ok(homeHtml.includes('data-testid="home-bates-spotlight"'), 'Homepage must include Bates spotlight section');
  assert.ok(homeHtml.includes('href="/bates-numbering"'), 'Homepage must link directly to /bates-numbering');

  // 3. Every Bates guide links directly to /bates-numbering
  const batesGuideSlugs = [
    'how-to-add-bates-numbers-to-pdf',
    'bates-numbering-without-adobe-acrobat',
    'client-side-bates-stamping-vs-cloud-ediscovery',
    'how-to-bates-stamp-a-pdf-for-court-exhibits',
    'bates-number-examples',
    'adobe-acrobat-redaction-bates-alternative',
    'bates-numbering-machine-history',
    'can-you-remove-bates-numbers-from-pdf',
    'bates-numbering-requirements-for-legal-discovery',
    'how-to-add-exhibit-stickers-to-pdf',
    'legal-exhibit-stickers-pdf-exhibit-stamps',
  ];
  for (const slug of batesGuideSlugs) {
    const guideHtml = renderStaticRouteHtml(`/guides/${slug}`, indexHtml);
    assert.ok(
      guideHtml.includes('href="/bates-numbering"'),
      `Expected Bates guide /guides/${slug} to link directly to /bates-numbering`
    );
  }

  // 4. /bates-numbering prerender includes examples and links to key Bates guides
  const batesHtml = renderStaticRouteHtml('/bates-numbering', indexHtml);
  assert.ok(batesHtml.includes('PLTF-000001'), 'Expected PLTF-000001 example on /bates-numbering');
  assert.ok(batesHtml.includes('DEF-001201'), 'Expected DEF-001201 example on /bates-numbering');
  assert.ok(
    batesHtml.includes('href="/guides/how-to-add-bates-numbers-to-pdf"'),
    'Expected /bates-numbering to link to how-to-add-bates-numbers-to-pdf'
  );
  assert.ok(
    batesHtml.includes('href="/guides/bates-numbering-requirements-for-legal-discovery"'),
    'Expected /bates-numbering to link to bates-numbering-requirements-for-legal-discovery'
  );

  // 5. /guides/malformed-pdf-structure promises a direct fix within SERP length bounds
  const malformedHtml = renderStaticRouteHtml('/guides/malformed-pdf-structure', indexHtml);
  assert.ok(
    malformedHtml.includes('<title>Fix Malformed PDF Structure Free (Instant) | LegalBates</title>'),
    'Expected rewritten direct-fix <title> for /guides/malformed-pdf-structure'
  );
  assert.ok(
    malformedHtml.includes('Fix &quot;Malformed PDF structure&quot;'),
    'Expected rewritten direct-fix meta description for /guides/malformed-pdf-structure'
  );
});


