/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared XML Sitemap generator pulling from INDEXABLE_CANONICAL_SITEMAP_ROUTES,
 * per-guide dateModified values, RESEARCH_REPORT_ROUTE priority/cover SVG, and
 * xmlns:xhtml + <xhtml:link rel="alternate" hreflang="x-default" /> tags.
 */

import { EDITORIAL_DATES } from '../data/authors';
import { isGenericPdfToolRoute } from '../data/genericPdfToolsCatalog';
import { RESEARCH_REPORT_CONTENT, RESEARCH_REPORT_ROUTE } from '../data/researchReport';
import {
  getGuideArticleByRoute,
  INDEXABLE_CANONICAL_SITEMAP_ROUTES,
} from '../data/seoRoutesRegistry';

const CANONICAL_ORIGIN = 'https://www.legalbates.com';

const BATES_DISCOVERY_TOP_PRIORITY_ROUTES = new Set<string>([
  '/bates-numbering',
  '/bates-stamp-pdf',
  '/discovery-productions',
  '/bates-numbering-guide',
]);

const BATES_DISCOVERY_HIGH_PRIORITY_ROUTES = new Set<string>([
  '/bates-stamp-court-exhibits',
  '/split-discovery-pdf',
  '/merge-court-exhibits',
  '/exhibit-sticker-pdf',
  '/court-exhibits',
  '/normalize-pdf-margins',
  '/guides/how-to-add-bates-numbers-to-pdf',
  '/guides/bates-number-examples',
  '/guides/bates-numbering-best-practices',
  '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits',
  RESEARCH_REPORT_ROUTE,
]);

const CORE_PRIVACY_TOOL_ROUTES = new Set<string>([
  '/redact-pdf',
  '/redact-text-in-pdf',
  '/strip-pdf-metadata',
  '/sanitize-pdf-metadata',
  '/privilege-watermark-pdf',
]);

const UTILITY_AND_TRUST_ROUTES = new Set<string>([
  '/about',
  '/privacy',
  '/terms',
  '/contact',
  '/sitemap',
  '/tools',
]);

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getSitemapRouteRank(route: string): number {
  if (route === '/') return 0;
  if (BATES_DISCOVERY_TOP_PRIORITY_ROUTES.has(route)) return 1;
  if (BATES_DISCOVERY_HIGH_PRIORITY_ROUTES.has(route)) return 2;
  if (CORE_PRIVACY_TOOL_ROUTES.has(route)) return 3;
  if (isGenericPdfToolRoute(route)) return 4;
  if (UTILITY_AND_TRUST_ROUTES.has(route)) return 6;
  return 5;
}

export function getSitemapLastmod(route: string): string {
  if (route === RESEARCH_REPORT_ROUTE) {
    return RESEARCH_REPORT_CONTENT.updatedDateIso || EDITORIAL_DATES.updatedIso;
  }
  const guide = getGuideArticleByRoute(route);
  if (guide?.dateModified) {
    return guide.dateModified;
  }
  return EDITORIAL_DATES.updatedIso;
}

export function getSitemapChangefreq(route: string): 'weekly' | 'monthly' {
  if (route === RESEARCH_REPORT_ROUTE) {
    return 'monthly';
  }
  if (
    route === '/' ||
    BATES_DISCOVERY_TOP_PRIORITY_ROUTES.has(route) ||
    BATES_DISCOVERY_HIGH_PRIORITY_ROUTES.has(route) ||
    route === '/redact-pdf' ||
    route === '/strip-pdf-metadata' ||
    isGenericPdfToolRoute(route)
  ) {
    return 'weekly';
  }
  return 'monthly';
}

export function getSitemapPriority(route: string): string {
  if (route === '/') return '1.0';
  if (BATES_DISCOVERY_TOP_PRIORITY_ROUTES.has(route)) return '0.95';
  if (BATES_DISCOVERY_HIGH_PRIORITY_ROUTES.has(route)) return '0.9';
  if (CORE_PRIVACY_TOOL_ROUTES.has(route)) return '0.85';
  if (isGenericPdfToolRoute(route)) return '0.8';
  if (UTILITY_AND_TRUST_ROUTES.has(route)) return '0.6';
  return '0.7';
}

export function getSitemapImageUrl(route: string): string | null {
  if (route === '/') return `${CANONICAL_ORIGIN}/assets/seo/bates-before-after.svg`;
  if (route === RESEARCH_REPORT_ROUTE) {
    return `${CANONICAL_ORIGIN}/assets/seo/research-report-cover.svg`;
  }
  if (
    route.includes('redact') ||
    route.includes('hipaa') ||
    route.includes('financial') ||
    route.includes('black-boxes')
  ) {
    return `${CANONICAL_ORIGIN}/assets/seo/redaction-before-after.svg`;
  }
  if (route.includes('metadata') || route.includes('sanitize')) {
    return `${CANONICAL_ORIGIN}/assets/seo/metadata-before-after.svg`;
  }
  if (route.includes('bates') || route.includes('exhibit') || route.includes('discovery')) {
    return `${CANONICAL_ORIGIN}/assets/seo/bates-before-after.svg`;
  }
  return null;
}

export function getSortedCanonicalSitemapRoutes(
  routes: readonly string[] = INDEXABLE_CANONICAL_SITEMAP_ROUTES
): string[] {
  return Array.from(new Set(routes)).sort(
    (a, b) => getSitemapRouteRank(a) - getSitemapRouteRank(b)
  );
}

export function buildSitemapXml(
  routes: readonly string[] = INDEXABLE_CANONICAL_SITEMAP_ROUTES
): string {
  const uniqueRoutes = getSortedCanonicalSitemapRoutes(routes);
  const sitemapEntries = uniqueRoutes
    .map((route) => {
      const loc = route === '/' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${route}`;
      const imageLoc = getSitemapImageUrl(route);
      const lines = [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(loc)}" />`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(loc)}" />`,
        `    <lastmod>${getSitemapLastmod(route)}</lastmod>`,
        `    <changefreq>${getSitemapChangefreq(route)}</changefreq>`,
        `    <priority>${getSitemapPriority(route)}</priority>`,
      ];
      if (imageLoc) {
        lines.push(
          '    <image:image>',
          `      <image:loc>${escapeXml(imageLoc)}</image:loc>`,
          '    </image:image>'
        );
      }
      lines.push('  </url>');
      return lines.join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapEntries}\n</urlset>\n`;
}
