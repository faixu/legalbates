import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TOPIC_CLUSTER_HUBS, TOPIC_CLUSTER_HUB_ROUTES } from '../data/topicClusterHubs';
import { CATEGORY_LANDING_PAGES, CATEGORY_LANDING_ROUTES } from '../data/categoryLandingPages';
import { renderStaticRouteHtml, buildRouteJsonLdGraph } from '../data/seoRoutesRegistry';

test('Google Favorites publisher.js script & CSP headers are configured consistently', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const headSection = indexHtml.slice(0, indexHtml.indexOf('</head>'));

  assert.ok(
    headSection.includes('<script async src="https://news.google.com/swg/js/v1/publisher.js"></script>'),
    'index.html <head> must load https://news.google.com/swg/js/v1/publisher.js asynchronously'
  );

  assert.ok(
    !headSection.includes('https://www.googletagmanager.com/gtm.js?id=GTM-TQ8VX382'),
    'GTM script must not load unconditionally in index.html <head>'
  );
  assert.ok(
    indexHtml.includes('/assets/js/deferred-init.js?v=2'),
    'index.html must reference cache-busted /assets/js/deferred-init.js?v=2'
  );
  const deferredInit = fs.readFileSync(
    path.resolve(process.cwd(), 'public/assets/js/deferred-init.js'),
    'utf-8'
  );
  const consentFnPos = deferredInit.indexOf('applyAnalyticsConsentIfGranted');
  const gtmIdDecl = deferredInit.indexOf("GTM_ID = 'GTM-TQ8VX382'");
  const gtmInjectPos = deferredInit.indexOf("https://www.googletagmanager.com/gtm.js?id=' + GTM_ID");
  assert.ok(
    gtmIdDecl >= 0 && consentFnPos >= 0 && gtmInjectPos > consentFnPos,
    'deferred-init.js must inject GTM only inside applyAnalyticsConsentIfGranted()'
  );

  const vercelJson = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf-8');
  const publicHeaders = fs.readFileSync(path.resolve(process.cwd(), 'public/_headers'), 'utf-8');
  const serverTs = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf-8');

  for (const [label, cfg] of [
    ['vercel.json', vercelJson],
    ['public/_headers', publicHeaders],
    ['server.ts', serverTs],
  ] as const) {
    assert.ok(
      cfg.includes('https://news.google.com'),
      `${label} CSP must include https://news.google.com`
    );
  }
});

test('Topic cluster hubs & category pages render multimodal diagrams, lab benchmarks, conversational scenarios, and Google Favorites', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  for (const hubRoute of TOPIC_CLUSTER_HUB_ROUTES) {
    const hub = TOPIC_CLUSTER_HUBS[hubRoute];
    assert.ok(hub.visualDiagram.src.endsWith('.svg'));
    assert.ok(hub.labBenchmark.measurements.length === 3);
    assert.ok(hub.conversationalScenarios.length === 2);

    // Ensure referenced WebP/SVG assets exist on disk
    const publicDir = path.resolve(process.cwd(), 'public');
    const relSvg = hub.visualDiagram.src.replace(/^\/+/, '');
    assert.ok(fs.existsSync(path.join(publicDir, relSvg)), `Missing ${relSvg}`);
    assert.ok(
      fs.existsSync(path.join(publicDir, relSvg.replace(/\.svg$/i, '-600w.webp'))),
      `Missing 600w WebP for ${relSvg}`
    );
    assert.ok(
      fs.existsSync(path.join(publicDir, relSvg.replace(/\.svg$/i, '-1200w.webp'))),
      `Missing 1200w WebP for ${relSvg}`
    );

    const staticHtml = renderStaticRouteHtml(hubRoute, indexHtml);
    assert.ok(staticHtml.includes('data-testid="hub-multimodal-diagram"'));
    assert.ok(staticHtml.includes('data-testid="hub-lab-benchmark"'));
    assert.ok(staticHtml.includes('data-testid="hub-conversational-scenarios"'));
    assert.ok(staticHtml.includes('google-favorites-btn'));

    // VideoObject schema must NOT leak onto hub routes (kept strictly on how-to guide)
    const graph = buildRouteJsonLdGraph(hubRoute)['@graph'] as Array<Record<string, unknown>>;
    assert.ok(!graph.some((node) => node['@type'] === 'VideoObject'));
  }

  for (const catRoute of CATEGORY_LANDING_ROUTES) {
    const cat = CATEGORY_LANDING_PAGES[catRoute];
    assert.ok(cat.visualDiagram.src.endsWith('.svg'));
    assert.ok(cat.labBenchmark.findings.length === 3);
    assert.ok(cat.conversationalScenarios.length === 2);

    const staticHtml = renderStaticRouteHtml(catRoute, indexHtml);
    assert.ok(staticHtml.includes('data-testid="category-multimodal-diagram"'));
    assert.ok(staticHtml.includes('data-testid="category-lab-benchmark"'));
    assert.ok(staticHtml.includes('data-testid="category-conversational-scenarios"'));
    assert.ok(staticHtml.includes('google-favorites-btn'));
  }

  // Ensure /about and /guides include the Google Favorites Preferred Source widget
  for (const editorialRoute of ['/about', '/guides']) {
    const html = renderStaticRouteHtml(editorialRoute, indexHtml);
    assert.ok(
      html.includes('data-testid="google-favorites-widget"') && html.includes('google-favorites-btn'),
      `Expected Google Favorites widget on ${editorialRoute}`
    );
  }
});

test('Author profile exposes consistent platform channel connections in both static HTML and React source', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  const authorStaticHtml = renderStaticRouteHtml('/author/faisal-hassan-dar', indexHtml);
  const authorComponent = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AuthorProfilePage.tsx'),
    'utf-8'
  );

  const expectedChannels = [
    'https://github.com/faixu',
    'https://github.com/faixu/legal-pdf-tools',
    'https://youtube.com/shorts/How2JmGHaRA?feature=share',
    'https://x.com/legalbates',
    'https://www.linkedin.com/company/legal-pdf-tools',
    'https://www.instagram.com/legalpdftools/',
  ];

  for (const url of expectedChannels) {
    assert.ok(authorStaticHtml.includes(url), `Static author HTML missing channel URL: ${url}`);
    assert.ok(authorComponent.includes(url), `AuthorProfilePage.tsx missing channel URL: ${url}`);
  }
});
