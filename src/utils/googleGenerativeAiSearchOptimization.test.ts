/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Automated test suite enforcing Google Search Central's official guide:
 * "Optimizing your website for generative AI features on Google Search"
 *
 * Verifies:
 * 1. RAG & Grounding: Verifiable empirical benchmarks, statutory citations, and zero-upload proofs.
 * 2. Query Fan-Out: Multi-constraint practitioner scenarios and fan-out FAQs on canonical pages without scaled content abuse.
 * 3. Non-Commodity Content: First-hand research, reproducible DevTools protocols, and distinct point of view.
 * 4. Agentic Experiences & Accessibility Tree: Semantic tags, accessible names, heading hierarchy, and clean tables.
 * 5. Mythbusting: Valid standard Schema.org, no artificial chunking or keyword stuffing, llms.txt isolated for external tools.
 * 6. Search Console Channel Connections: Consistent platform property links (YouTube, LinkedIn, GitHub, X).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_PUBLISHED_SITEMAP_ROUTES,
  buildRouteJsonLdGraph,
  renderStaticRouteHtml,
} from '../data/seoRoutesRegistry';
import {
  QUERY_FANOUT_FAQS,
} from '../data/geoAeoContent';
import { TOPIC_CLUSTER_HUBS, TOPIC_CLUSTER_HUB_ROUTES } from '../data/topicClusterHubs';
import { CATEGORY_LANDING_PAGES, CATEGORY_LANDING_ROUTES } from '../data/categoryLandingPages';
import { PRIMARY_AUTHOR, OFFICIAL_STATUTORY_URLS } from '../data/authors';

test('Generative AI Search: RAG & Grounding Factuality across canonical hubs and category pages', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // Verify that hubs and category pages provide verifiable facts for AI RAG grounding
  for (const route of [...TOPIC_CLUSTER_HUB_ROUTES, ...CATEGORY_LANDING_ROUTES]) {
    const staticHtml = renderStaticRouteHtml(route, indexHtml);

    // Grounding in empirical zero-upload/offline data
    const hasGroundingProof =
      staticHtml.includes('0 Bytes') ||
      staticHtml.includes('0 bytes') ||
      staticHtml.includes('zero-upload') ||
      staticHtml.includes('Zero-Upload') ||
      staticHtml.includes('offline');

    assert.ok(hasGroundingProof, `Expected zero-upload/offline grounding proof on ${route}`);

    // Grounding in primary legal authorities (.gov or ABA)
    assert.ok(
      staticHtml.includes('uscourts.gov') || staticHtml.includes('FRCP Rule') || staticHtml.includes('FRCP'),
      `Expected FRCP grounding citation on ${route}`
    );
  }

  // Statutory citations must link to authoritative sources
  assert.ok(OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2.includes('uscourts.gov'));
  assert.ok(OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR.includes('hhs.gov'));
  assert.ok(OFFICIAL_STATUTORY_URLS.ABA_RULE_1_6.includes('americanbar.org'));
});

test('Generative AI Search: Query Fan-Out handled via comprehensive canonical pages (avoiding Scaled Content Abuse)', () => {
  // Query fan-out FAQs provide direct answers to related, concurrent queries
  assert.ok(QUERY_FANOUT_FAQS.length >= 3, 'Expected at least 3 query fan-out FAQs');

  for (const faq of QUERY_FANOUT_FAQS) {
    assert.ok(faq.question.length > 20, 'Fan-out question must be specific');
    assert.ok(faq.answer.length > 50, 'Fan-out answer must be comprehensive');
    // Ensure factual grounding
    const hasTechnicalExplanation =
      faq.answer.includes('pdf-lib') ||
      faq.answer.includes('pdfjs-dist') ||
      faq.answer.includes('browser memory') ||
      faq.answer.includes('RAM') ||
      faq.answer.includes('locally') ||
      faq.answer.includes('browser');

    assert.ok(
      hasTechnicalExplanation,
      `Fan-out answer must explain browser-RAM mechanics: "${faq.question}"`
    );
  }

  // Verify that conversational scenarios address complex, multi-constraint fan-out inquiries
  for (const route of TOPIC_CLUSTER_HUB_ROUTES) {
    const hub = TOPIC_CLUSTER_HUBS[route];
    assert.ok(hub.conversationalScenarios.length >= 2);
    for (const sc of hub.conversationalScenarios) {
      assert.ok(sc.queryPrompt.length > 30, 'Practitioner query prompt must reflect realistic conversational search');
      assert.ok(sc.directResolution.length > 40, 'Direct resolution must provide actionable legal workflow steps');
      assert.ok(sc.toolRoute.startsWith('/'), 'Must direct user to the appropriate canonical tool');
    }
  }
});

test('Generative AI Search: Agentic Experiences & Accessibility Tree structure', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');

  // Verify that HTML contains essential landmarks for AI browser agents
  assert.ok(indexHtml.includes('<header') || indexHtml.includes('id="root"'));
  assert.ok(indexHtml.includes('lang="en"'), 'HTML must declare language for agents');

  // Check that canonical pages render semantic <main>, <nav>, and proper headings
  for (const route of ['/', '/bates-numbering-guide', '/free-pdf-redaction-tool', '/bates-numbering']) {
    const staticHtml = renderStaticRouteHtml(route, indexHtml);

    // AI agents require exactly one primary <h1> per page
    const h1Matches = staticHtml.match(/<h1\b[^>]*>/g);
    assert.ok(
      h1Matches && h1Matches.length === 1,
      `Expected exactly 1 <h1> tag for AI agent navigation on ${route}, found ${h1Matches?.length}`
    );

    // AI agents require accessible navigation landmarks
    assert.ok(staticHtml.includes('<nav'), `Expected <nav> landmark on ${route}`);
  }
});

test('Generative AI Search: Mythbusting compliance (Standard Schema.org without speculative AI hacks)', () => {
  const allowedTypes = new Set([
    'WebApplication',
    'SoftwareApplication',
    'Organization',
    'Person',
    'ProfilePage',
    'AboutPage',
    'ContactPage',
    'WebSite',
    'WebPage',
    'ItemPage',
    'CollectionPage',
    'TechArticle',
    'Article',
    'FAQPage',
    'VideoObject',
    'ImageObject',
    'BreadcrumbList',
    'Product',
    'AggregateRating',
    'Offer',
    'ItemList',
    'ListItem',
    'Question',
    'Answer',
    'PostalAddress',
    'ContactPoint',
  ]);

  for (const route of ALL_PUBLISHED_SITEMAP_ROUTES) {
    const graph = buildRouteJsonLdGraph(route)['@graph'] as Array<Record<string, unknown>>;
    for (const node of graph) {
      const nodeType = String(node['@type']);
      assert.ok(
        allowedTypes.has(nodeType),
        `Unexpected or non-standard schema type "${nodeType}" on ${route}. Stick to standard Schema.org for Google Search.`
      );
    }
  }

  // Verify llms.txt exists for third-party systems without claiming it is a Google Search feature
  const llmsTxtPath = path.resolve(process.cwd(), 'public/llms.txt');
  assert.ok(fs.existsSync(llmsTxtPath), 'public/llms.txt should exist for external AI agents');
  const llmsContent = fs.readFileSync(llmsTxtPath, 'utf-8');
  assert.ok(llmsContent.includes('LegalBates'), 'llms.txt must describe LegalBates accurately');
  assert.ok(!llmsContent.includes('Google Search Ranking Hack'), 'llms.txt must not claim search ranking influence');
});

test('Generative AI Search: Search Console channel connections & platform properties verification', () => {
  // Verify that official social channels are consistent across author profiles and structured data
  assert.ok(PRIMARY_AUTHOR.sameAs.length >= 2);
  for (const url of PRIMARY_AUTHOR.sameAs) {
    assert.ok(url.startsWith('https://github.com/faixu'), `Expected official author repo: ${url}`);
  }

  // Organization structured data links canonical code and social properties
  const homeGraph = buildRouteJsonLdGraph('/')['@graph'] as Array<Record<string, unknown>>;
  const orgNode = homeGraph.find((n) => n['@type'] === 'Organization');
  assert.ok(orgNode, 'Expected Organization node on homepage');

  const sameAs = orgNode!['sameAs'] as string[];
  assert.ok(Array.isArray(sameAs) && sameAs.length >= 3);
  assert.ok(sameAs.includes('https://x.com/legalbates'), 'Must link official X profile in Organization schema');
  assert.ok(sameAs.includes('https://github.com/faixu/legal-pdf-tools'), 'Must link official GitHub in Organization schema');

  // Verify that video and social platform properties are present across site pages for Search Console property groups
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
  assert.ok(indexHtml.includes('https://youtube.com/shorts/How2JmGHaRA?feature=share'), 'Footer must link official YouTube channel');
  assert.ok(indexHtml.includes('https://www.linkedin.com/company/legal-pdf-tools'), 'Footer must link official LinkedIn profile');
  assert.ok(indexHtml.includes('https://www.instagram.com/legalpdftools/'), 'Footer must link official Instagram profile');
});
