/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable <SEOHead /> component synchronizing document <title>, meta description,
 * canonical link, dynamic hreflang alternates, raster-safe Open Graph / Twitter cards,
 * and JSON-LD structured data per active route.
 */

import React, { useEffect } from 'react';
import {
  buildRouteJsonLdGraph,
  getGuideArticleByRoute,
  getProofAndTrustForRoute,
  getRouteIndexability,
  getRouteSeoPageDefinition,
} from '../data/seoRoutesRegistry';

import type { AppRatingSummary } from '../utils/appRatings';

interface SEOHeadProps {
  route: string;
  ratingSummary?: AppRatingSummary | null;
}

export const DEFAULT_RASTER_SOCIAL_IMAGE =
  'https://www.legalbates.com/assets/aistudio/bates_494dd382.png';

export function resolveSafeRasterSocialImage(candidate?: string): string {
  if (!candidate || typeof candidate !== 'string') {
    return DEFAULT_RASTER_SOCIAL_IMAGE;
  }
  const trimmed = candidate.trim();
  if (!trimmed || /\.svg(?:[?#].*)?$/i.test(trimmed)) {
    return DEFAULT_RASTER_SOCIAL_IMAGE;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return trimmed.startsWith('/')
    ? `https://www.legalbates.com${trimmed}`
    : DEFAULT_RASTER_SOCIAL_IMAGE;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertAlternateHreflangLink(hreflang: string, href: string): void {
  let el = document.querySelector<HTMLLinkElement>(
    `link[rel="alternate"][hreflang="${hreflang}"]`
  );
  if (!el) {
    el = document.createElement('link');
    el.rel = 'alternate';
    el.hreflang = hreflang;
    el.id = `hreflang-${hreflang}`;
    document.head.appendChild(el);
  }
  el.href = href;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ route, ratingSummary }) => {
  const cleanRoute = route.replace(/\/+$/, '').toLowerCase() || '/';
  const seoDef = getRouteSeoPageDefinition(cleanRoute);
  const indexability = getRouteIndexability(cleanRoute);
  const proof = getProofAndTrustForRoute(cleanRoute);
  const canonicalHref = indexability.canonicalUrl;
  const socialImageUrl = resolveSafeRasterSocialImage(proof.comparisonImage?.src);
  const socialImageAlt =
    proof.comparisonImage?.alt ||
    `${seoDef.h1} — Client-side zero-upload legal PDF workflow`;
  const isArticle =
    Boolean(getGuideArticleByRoute(cleanRoute)) ||
    cleanRoute === '/guides/bates-numbering-best-practices' ||
    cleanRoute.startsWith('/research/');
  const jsonLdString = JSON.stringify(
    buildRouteJsonLdGraph(cleanRoute, { ratingSummary })
  );

  useEffect(() => {
    document.title = seoDef.title;

    upsertMetaTag('name', 'description', seoDef.description);
    document.querySelector('meta[name="keywords"]')?.remove();
    upsertMetaTag('name', 'robots', indexability.robotsContent);
    upsertMetaTag('property', 'og:type', isArticle ? 'article' : 'website');
    upsertMetaTag('property', 'og:title', seoDef.title);
    upsertMetaTag('property', 'og:description', seoDef.description);
    upsertMetaTag('property', 'og:url', canonicalHref);
    upsertMetaTag('property', 'og:site_name', 'LegalBates');
    upsertMetaTag('property', 'og:image', socialImageUrl);
    upsertMetaTag('property', 'og:image:alt', socialImageAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', seoDef.title);
    upsertMetaTag('name', 'twitter:description', seoDef.description);
    upsertMetaTag('name', 'twitter:image', socialImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', socialImageAlt);

    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      canonicalEl.id = 'canonical-url-link';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalHref;

    upsertAlternateHreflangLink('x-default', canonicalHref);
    upsertAlternateHreflangLink('en', canonicalHref);

    // Synchronize route-specific JSON-LD structured data without duplicating fallback script tags
    const allJsonLdScripts = Array.from(
      document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')
    );
    const existingScript =
      (document.getElementById('dynamic-route-jsonld') as HTMLScriptElement | null) ||
      allJsonLdScripts[0] ||
      null;
    for (const s of allJsonLdScripts) {
      if (s !== existingScript) {
        s.remove();
      }
    }
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = 'dynamic-route-jsonld';
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = jsonLdString;
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  }, [
    canonicalHref,
    indexability.robotsContent,
    isArticle,
    jsonLdString,
    seoDef.description,
    seoDef.title,
    socialImageAlt,
    socialImageUrl,
  ]);

  return null;
};

export const SchemaMarkup = SEOHead;
