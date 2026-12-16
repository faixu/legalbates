/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared XML Sitemap generator pulling from INDEXABLE_CANONICAL_SITEMAP_ROUTES,
 * per-guide dateModified values, RESEARCH_REPORT_ROUTE priority/cover SVG, and
 * xmlns:xhtml + <xhtml:link rel="alternate" hreflang="x-default" /> tags.
 */

import { getEditorialDatesForRoute } from '../data/authors';
import { isGenericPdfToolRoute } from '../data/genericPdfToolsCatalog';
import { RESEARCH_REPORT_CONTENT, RESEARCH_REPORT_ROUTE } from '../data/researchReport';
import {
  getGuideArticleByRoute,
  INDEXABLE_CANONICAL_SITEMAP_ROUTES,
} from '../data/seoRoutesRegistry';

const CANONICAL_ORIGIN = 'https://www.legalbates.com';

const CORE_LEGAL_TIER_1_ROUTES = new Set<string>([
  '/bates-stamp-pdf',
  '/redact-pdf',
  '/sanitize-pdf-metadata',
  '/merge-court-exhibits',
  '/court-exhibits',
  '/discovery-productions',
  '/bates-numbering',
  '/free-pdf-redaction-tool',
  '/bates-numbering-software',
]);

const CORE_LEGAL_TIER_2_ROUTES = new Set<string>([
  '/privilege-watermark-pdf',
  '/split-discovery-pdf',
  '/exhibit-sticker-pdf',
  '/bates-stamp-court-exhibits',
  '/redact-ssn-pii-pdf',
  '/tools/redact-medical-records-pdf',
  '/financial-redaction',
  '/bates-numbering-guide',
  '/pdf-redaction-guide',
  RESEARCH_REPORT_ROUTE,
]);

const UTILITY_AND_TRUST_ROUTES = new Set<string>([
  '/about',
  '/author/faisal-hassan-dar',
  '/privacy',
  '/terms',
  '/contact',
  '/sitemap',
  '/tools',
]);

function isGuideOrCompareRoute(route: string): boolean {
  return route === '/guides' || route.startsWith('/guides/') || route.startsWith('/compare/');
}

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
  if (CORE_LEGAL_TIER_1_ROUTES.has(route)) return 1;
  if (CORE_LEGAL_TIER_2_ROUTES.has(route)) return 2;
  if (isGuideOrCompareRoute(route)) return 3;
  if (isGenericPdfToolRoute(route)) return 5;
  if (UTILITY_AND_TRUST_ROUTES.has(route)) return 6;
  return 4;
}

export function getSitemapLastmod(route: string): string {
  if (route === RESEARCH_REPORT_ROUTE) {
    return getEditorialDatesForRoute(route, RESEARCH_REPORT_CONTENT.updatedDateIso).updatedIso;
  }
  const guide = getGuideArticleByRoute(route);
  return getEditorialDatesForRoute(route, guide?.dateModified).updatedIso;
}

export function getSitemapChangefreq(route: string): 'weekly' | 'monthly' {
  if (route === RESEARCH_REPORT_ROUTE) {
    return 'monthly';
  }
  if (
    route === '/' ||
    CORE_LEGAL_TIER_1_ROUTES.has(route) ||
    CORE_LEGAL_TIER_2_ROUTES.has(route)
  ) {
    return 'weekly';
  }
  return 'monthly';
}

export function getSitemapPriority(route: string): string {
  if (route === '/') return '1.0';
  if (CORE_LEGAL_TIER_1_ROUTES.has(route)) return '0.95';
  if (CORE_LEGAL_TIER_2_ROUTES.has(route)) return '0.90';
  if (isGuideOrCompareRoute(route)) return '0.85';
  if (isGenericPdfToolRoute(route)) return '0.65';
  if (UTILITY_AND_TRUST_ROUTES.has(route)) return '0.6';
  return '0.75';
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
