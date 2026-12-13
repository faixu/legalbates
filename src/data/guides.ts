/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Modular Guide Metadata, YouTube Video Walkthrough Specs (for VideoObject JSON-LD
 * and privacy-enhanced youtube-nocookie.com embeds), and Pillar Hub upward links.
 */

import type { SeoVideoObject } from '../utils/seoJsonLd';

export interface GuideVideoSpec extends SeoVideoObject {
  slug: string;
  embedCaption: string;
}

export const GUIDE_VIDEO_BY_SLUG: Record<string, GuideVideoSpec> = {
  'how-to-add-bates-numbers-to-pdf': {
    slug: 'how-to-add-bates-numbers-to-pdf',
    youtubeId: 'How2JmGHaRA',
    title: 'How to Add Bates Numbers to a Legal PDF in Your Browser (LegalBates Walkthrough)',
    description:
      'Step-by-step walkthrough showing how to configure custom prefixes, 3-8 digit zero-padding, safe 32pt margins, and continuous batch Bates numbering locally in your browser with zero server uploads.',
    uploadDate: '2026-12-10T00:00:00+00:00',
    duration: 'PT1M',
    embedCaption:
      'Watch the 60-second client-side Bates stamping walkthrough (privacy-enhanced youtube-nocookie.com player — zero tracking cookies before playback).',
  },
};

export function getGuideVideoBySlug(slug: string): GuideVideoSpec | null {
  return GUIDE_VIDEO_BY_SLUG[(slug || '').trim().toLowerCase()] || null;
}

export function getUpwardPillarHubForRoute(rawRoute: string): {
  hubRoute: '/bates-numbering-guide' | '/pdf-redaction-guide';
  hubLabel: string;
  hubDescription: string;
} | null {
  const clean = (rawRoute || '/').replace(/\/+$/, '').toLowerCase() || '/';
  if (
    clean.includes('redact') ||
    clean.includes('hipaa') ||
    clean.includes('financial') ||
    clean.includes('black-boxes')
  ) {
    if (clean === '/pdf-redaction-guide') return null;
    return {
      hubRoute: '/pdf-redaction-guide',
      hubLabel: 'PDF Redaction Architecture Hub',
      hubDescription:
        'Compare raster burn-in vs. overlay boxes, FRCP Rule 5.2 checklists, HIPAA Safe Harbor rules, and all 7 specialized redaction tools.',
    };
  }
  if (
    clean.includes('bates') ||
    clean.includes('exhibit') ||
    clean.includes('discovery') ||
    clean.includes('confidential')
  ) {
    if (clean === '/bates-numbering-guide') return null;
    return {
      hubRoute: '/bates-numbering-guide',
      hubLabel: 'Bates Numbering Architecture Hub',
      hubDescription:
        'Explore prefix standards, 6-to-8 digit zero-padding, batch range logs, and all 7 specialized Bates workflows.',
    };
  }
  return null;
}
