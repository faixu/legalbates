/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable Schema.org JSON-LD builder generating valid rich-snippet & GEO/AEO graphs:
 * - Organization (LegalBates canonical publisher entity with postalCode, verified sameAs & email)
 * - WebSite (canonical site entity)
 * - WebApplication (consolidated BusinessApplication with price: "0", InStock Offer, featureList, and conditional AggregateRating)
 * - ImageObject (for route-specific visual comparison diagrams)
 * - Person author & technical reviewer attribution (linked via author & reviewedBy)
 * - BreadcrumbList, Article / TechArticle (with speakable & lastReviewed), ItemList/Product (/compare/*),
 *   VideoObject (only with verified youtubeId), and FAQPage structured data
 */

import {
  ALL_COMPETITOR_MATRIX_ROWS,
  COMPARISON_PAGES,
  isComparisonRoute,
} from '../data/asymmetricSeoData';
import { getEditorialDatesForRoute, toIsoDateTimeWithTz } from '../data/authors';
import { buildAggregateRatingSchema, type AppRatingSummary } from './appRatings';

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoVideoObject {
  title: string;
  description: string;
  youtubeId: string;
  uploadDate: string;
  duration?: string;
}

export interface BuildAsymmetricJsonLdOptions {
  route: string;
  title: string;
  description: string;
  h1: string;
  keywords: string[];
  faqs: SeoFaqItem[];
  isGuideArticle?: boolean;
  articleType?: 'Article' | 'TechArticle';
  articleHeadline?: string;
  articleImageSrc?: string;
  articleImageAlt?: string;
  authorName?: string;
  datePublished?: string;
  dateModified?: string;
  reviewedDate?: string;
  schemaSubCategory?: string;
  breadcrumbItems?: Array<{ name: string; item: string }>;
  featureList?: string[];
  canonicalOverrideUrl?: string;
  video?: SeoVideoObject;
  authorPublishedWorks?: Array<{
    headline: string;
    url: string;
    datePublished: string;
    type?: 'Article' | 'TechArticle';
  }>;
  ratingSummary?: AppRatingSummary | null;
}

export const LEGALBATES_AUTHOR_PERSON_SCHEMA: Record<string, unknown> = {
  '@type': 'Person',
  '@id': 'https://www.legalbates.com/#lead-engineer',
  name: 'Faisal Hassan Dar',
  alternateName: 'faixu',
  identifier: 'faisal-hassan-dar',
  jobTitle: 'Founder & Software Engineer, LegalBates',
  description:
    'Creator of LegalBates, specializing in client-side pdf-lib / pdfjs-dist browser architecture, FRCP Rule 5.2, and HIPAA Safe Harbor formatting.',
  url: 'https://www.legalbates.com/author/faisal-hassan-dar',
  sameAs: [
    'https://github.com/faixu',
    'https://github.com/faixu/legal-pdf-tools',
  ],
  worksFor: {
    '@id': 'https://www.legalbates.com/#organization',
  },
};

export const LEGALBATES_REVIEWER_PERSON_SCHEMA: Record<string, unknown> = {
  '@type': 'Organization',
  '@id': 'https://www.legalbates.com/#editorial-review-team',
  name: 'LegalBates Verification & Automated QA',
  description:
    'Automated pdf-lib / pdfjs-dist regression suite and manual founder QA verifying raster text elimination, XMP packet deletion, and official U.S. Courts & HHS statutory citations.',
  url: 'https://www.legalbates.com/about#editorial-review-team',
  parentOrganization: {
    '@id': 'https://www.legalbates.com/#organization',
  },
};

export const LEGALBATES_WEBSITE_SCHEMA: Record<string, unknown> = {
  '@type': 'WebSite',
  '@id': 'https://www.legalbates.com/#website',
  url: 'https://www.legalbates.com/',
  name: 'LegalBates',
  inLanguage: 'en-US',
  description:
    'Client-side browser legal PDF tools for sequential Bates numbering, 300-DPI raster redaction, court exhibits, and metadata sanitization without remote server uploads.',
  publisher: {
    '@id': 'https://www.legalbates.com/#organization',
  },
};

export const LEGALBATES_IMAGE_LICENSE_URL = 'https://www.legalbates.com/terms';
export const LEGALBATES_IMAGE_ACQUIRE_LICENSE_URL = 'https://www.legalbates.com/contact';
export const LEGALBATES_IMAGE_CREDIT_TEXT = 'LegalBates';
export const LEGALBATES_IMAGE_COPYRIGHT_NOTICE = '© 2026 LegalBates. All rights reserved.';
export const LEGALBATES_LOGO_IMAGE_URL = 'https://www.legalbates.com/favicon.svg';
export const LEGALBATES_WORKSPACE_IMAGE_URL =
  'https://www.legalbates.com/assets/aistudio/bates_494dd382.png';

export interface BuildImageObjectOptions {
  id?: string;
  url: string;
  width?: number;
  height?: number;
  caption?: string;
}

export function buildImageObjectSchema(
  options: BuildImageObjectOptions
): Record<string, unknown> {
  const absoluteUrl = options.url.startsWith('http')
    ? options.url
    : `https://www.legalbates.com${options.url.startsWith('/') ? options.url : `/${options.url}`}`;

  return {
    '@type': 'ImageObject',
    ...(options.id ? { '@id': options.id } : {}),
    url: absoluteUrl,
    contentUrl: absoluteUrl,
    ...(typeof options.width === 'number' ? { width: options.width } : {}),
    ...(typeof options.height === 'number' ? { height: options.height } : {}),
    ...(options.caption ? { caption: options.caption } : {}),
    license: LEGALBATES_IMAGE_LICENSE_URL,
    acquireLicensePage: LEGALBATES_IMAGE_ACQUIRE_LICENSE_URL,
    creditText: LEGALBATES_IMAGE_CREDIT_TEXT,
    copyrightNotice: LEGALBATES_IMAGE_COPYRIGHT_NOTICE,
    creator: {
      '@type': 'Organization',
      name: 'LegalBates',
    },
  };
}

export const LEGALBATES_LOGO_IMAGE_SCHEMA: Record<string, unknown> = buildImageObjectSchema({
  id: 'https://www.legalbates.com/#logo',
  url: LEGALBATES_LOGO_IMAGE_URL,
  width: 512,
  height: 512,
  caption: 'LegalBates brand logo',
});

export const LEGALBATES_WORKSPACE_IMAGE_SCHEMA: Record<string, unknown> = buildImageObjectSchema({
  id: 'https://www.legalbates.com/#organization-image',
  url: LEGALBATES_WORKSPACE_IMAGE_URL,
  width: 1896,
  height: 820,
  caption:
    'LegalBates — Client-side browser Bates numbering, permanent PDF redaction, and metadata sanitization workspace',
});

export const LEGALBATES_ORGANIZATION_SCHEMA: Record<string, unknown> = {
  '@type': 'Organization',
  '@id': 'https://www.legalbates.com/#organization',
  name: 'LegalBates',
  url: 'https://www.legalbates.com/',
  logo: LEGALBATES_LOGO_IMAGE_SCHEMA,
  image: LEGALBATES_WORKSPACE_IMAGE_SCHEMA,
  email: 'contact@legalbates.com',
  telephone: '+91 6006580370',
  description:
    'Free, zero-upload browser-native legal PDF software for sequential Bates stamping, permanent 300-DPI PII/HIPAA redaction, and forensic metadata sanitization.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Srinagar',
    addressRegion: 'Jammu and Kashmir',
    postalCode: '190001',
    addressCountry: 'IN',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91 6006580370',
    email: 'contact@legalbates.com',
    contactType: 'customer support',
    areaServed: ['IN', 'US'],
    availableLanguage: ['English'],
  },
  sameAs: [
    'https://github.com/faixu/legal-pdf-tools',
    'https://indiehackers.com/product/legalpdf-tools',
  ],
};

export const DEFAULT_SOFTWARE_FEATURE_LIST: string[] = [
  '100% client-side in-browser execution using pdf-lib, pdfjs-dist, and HTML5 Canvas with zero server uploads and zero file retention',
  'Sequential PDF Bates numbering with custom prefix (e.g., EXH-, PROD-), optional suffix, custom start number, 3-8 digit zero-padding, and 6 safe margin placements',
  'Destructive 200-300 DPI HTML5 Canvas raster-flattened permanent PDF redaction that removes underlying text streams for SSN, PII, financial, and HIPAA Safe Harbor 18 PHI identifiers',
  'Forensic PDF metadata sanitizer stripping /Author, /Creator, /Producer, /Title, /Subject, /Keywords, /CreationDate, /ModDate, XMP /Metadata XML, and /PieceInfo',
  'Free forever with no signup, no daily limits, offline PWA capability, and local processing for PDF files up to 50MB',
];

export const DEFAULT_FALLBACK_FAQS: SeoFaqItem[] = [
  {
    question: 'Does LegalBates upload my PDF documents to a remote server?',
    answer:
      'No. LegalBates runs 100% locally inside your browser using pdfjs-dist, HTML5 Canvas, and pdf-lib with zero server uploads and zero remote file retention.',
  },
  {
    question: 'How does LegalBates prevent redacted PDF text from being copied or searched?',
    answer:
      'LegalBates raster-flattens redacted pages onto an HTML5 Canvas via pdfjs-dist, burns opaque #000000 pixels directly over each redacted zone, and reconstructs a clean PDF via pdf-lib with Document Info and XMP metadata stripped.',
  },
];

export interface HowToStepSpec {
  name: string;
  text: string;
}

export const CORE_LEGAL_TOOL_HOWTO_STEPS: Record<
  string,
  { name: string; description: string; steps: [HowToStepSpec, HowToStepSpec, HowToStepSpec] }
> = {
  '/bates-stamp-pdf': {
    name: 'How to Bates Stamp a PDF Locally in Your Browser',
    description:
      'Add sequential Bates numbers, custom prefixes, and exhibit stamps to PDFs locally in browser RAM using pdf-lib with zero server uploads.',
    steps: [
      {
        name: 'Load Your Legal PDFs Locally',
        text: 'Drop one or more PDF files (up to 50MB each) directly into the LegalBates browser workspace. Files stay strictly in local browser RAM with zero server transmission.',
      },
      {
        name: 'Configure Prefix, Zero-Padding & Safe Margin',
        text: 'Set your Bates prefix (such as EXH- or PROD-), optional suffix, starting number, 3-to-8 digit zero-padding, font family, and corner placement within a 32pt safe margin.',
      },
      {
        name: 'Apply Vector Stamps & Download Clean PDF',
        text: 'Click Apply Bates Stamp & Download PDF to embed vector Bates labels via pdf-lib, scrub hidden Document Info and XMP metadata, and export a court-ready PDF.',
      },
    ],
  },
  '/redact-pdf': {
    name: 'How to Permanently Redact a PDF at 300 DPI Without Uploading',
    description:
      'Permanently destroy SSNs, PHI, and confidential PDF text using 300-DPI HTML5 Canvas rasterization and pdf-lib reconstruction locally in browser RAM.',
    steps: [
      {
        name: 'Load Document & Auto-Scan or Draw Redaction Boxes',
        text: 'Drop your confidential PDF into the browser workspace and run automated pattern detection for FRCP Rule 5.2 SSNs, financial accounts, or HIPAA Safe Harbor identifiers, or draw manual blackout boxes.',
      },
      {
        name: 'Verify Every Staged Region on the Live Preview',
        text: 'Inspect each highlighted box across pages to verify that typed identifiers, handwritten notes, and scanned signatures are fully covered before flattening.',
      },
      {
        name: 'Burn In at 300 DPI & Export Flattened PDF',
        text: 'Click Burn-In Redactions & Download PDF to rasterize redacted pages onto a 300-DPI HTML5 Canvas, rebuild a text-free PDF via pdf-lib, and purge XMP metadata.',
      },
    ],
  },
  '/sanitize-pdf-metadata': {
    name: 'How to Remove Hidden PDF Metadata & XMP Streams Locally',
    description:
      'Inspect and scrub Document Info properties, author history, /PieceInfo dictionaries, and embedded XMP XML streams in browser RAM via pdf-lib.',
    steps: [
      {
        name: 'Load Your Filing or Discovery PDF',
        text: 'Drop your PDF into the local Metadata Sanitizer workspace to inspect exposed /Author, /Creator, /Producer, timestamps, and XMP XML catalog streams in browser RAM.',
      },
      {
        name: 'Review Detected Metadata & XMP Entries',
        text: 'Audit the live forensic readout showing Document Info keys, revision software tags, and embedded XMP packets prior to court e-filing or production.',
      },
      {
        name: 'Scrub All Metadata & Download Clean PDF',
        text: 'Click Strip Metadata & Download Clean PDF to wipe Document Info keys, delete catalog /Metadata XMP streams and /PieceInfo dictionaries via pdf-lib, and preserve visible formatting.',
      },
    ],
  },
  '/court-exhibits': {
    name: 'How to Stamp & Prepare Court Exhibit PDFs Locally',
    description:
      'Apply Plaintiff/Defendant exhibit stamps, standardize margins, and paginate court exhibits in browser RAM without uploading privileged files.',
    steps: [
      {
        name: 'Drop Your Court Exhibit PDFs',
        text: 'Load single or multi-document court exhibits directly into the local browser workspace with zero file uploads or signup.',
      },
      {
        name: 'Customize Exhibit Prefix & Corner Placement',
        text: 'Verify the pre-configured EXHIBIT-A-0001 Times-Roman 11pt top-right layout or adjust prefix, zero-padding, and 32pt safe margin placement in the live preview.',
      },
      {
        name: 'Stamp, Scrub Metadata & Export Court-Ready PDF',
        text: 'Embed vector exhibit labels via pdf-lib, automatically strip hidden author and XMP metadata, and download your paginated exhibit packet.',
      },
    ],
  },
  '/merge-court-exhibits': {
    name: 'How to Merge Court Exhibits with Slip-Sheets & Bookmarks Locally',
    description:
      'Combine multiple legal exhibit PDFs into one indexed court filing packet with US Letter divider slip-sheets and clickable bookmarks in browser RAM.',
    steps: [
      {
        name: 'Queue Exhibit PDFs in Filing Order',
        text: 'Add your exhibit PDFs in the exact sequence required for your motion appendix or trial binder directly inside browser RAM.',
      },
      {
        name: 'Configure Divider Slip-Sheets & Exhibit Index',
        text: 'Assign Exhibit A, Exhibit B, or custom labels, choose Classic Centered or Bottom-Right Tab US Letter slip-sheets, and enable the automated Table of Contents cover page.',
      },
      {
        name: 'Merge & Download Indexed Court Packet',
        text: 'Build the merged PDF locally via pdf-lib with clickable PDF bookmarks, optional continuous Bates numbering, and scrubbed XMP metadata.',
      },
    ],
  },
  '/tools/redact-medical-records-pdf': {
    name: 'How to Redact Medical Records PDFs Under HIPAA Safe Harbor Locally',
    description:
      'De-identify patient charts and remove all 18 HIPAA Safe Harbor PHI identifiers using 300-DPI canvas rasterization with zero ePHI server uploads.',
    steps: [
      {
        name: 'Load Patient Records Strictly in Local Browser RAM',
        text: 'Drop clinical PDF charts into the offline-capable HIPAA redaction workspace so Protected Health Information never leaves your workstation.',
      },
      {
        name: 'Scan for HIPAA Safe Harbor 18 Identifiers',
        text: 'Run local regex detection for patient names, MRNs, birth dates, SSNs, phone numbers, and beneficiary IDs, and draw manual boxes over scanned headers or signatures.',
      },
      {
        name: 'Flatten at 300 DPI & Purge Clinical Metadata',
        text: 'Burn opaque redactions into 300-DPI raster pages via HTML5 Canvas, rebuild a clean PDF with pdf-lib, and strip hidden EHR export metadata before download.',
      },
    ],
  },
};

export function buildCanonicalUrl(rawRoute: string): string {
  const clean = rawRoute.replace(/\/+$/, '').toLowerCase() || '/';
  return clean === '/' ? 'https://www.legalbates.com/' : `https://www.legalbates.com${clean}`;
}

export function buildAsymmetricJsonLdGraph(
  options: BuildAsymmetricJsonLdOptions
): Record<string, unknown> {
  const canonicalUrl = options.canonicalOverrideUrl || buildCanonicalUrl(options.route);
  const keywordsStr = options.keywords.filter(Boolean).join(', ');
  const graph: Array<Record<string, unknown>> = [
    LEGALBATES_ORGANIZATION_SCHEMA,
    LEGALBATES_WEBSITE_SCHEMA,
  ];

  const cleanRoute = (options.route || '/').replace(/\/+$/, '').toLowerCase() || '/';
  const routeEditorialDates = getEditorialDatesForRoute(cleanRoute, options.dateModified);
  const reviewedIso = options.reviewedDate || routeEditorialDates.reviewedIso;
  const modifiedIso = options.dateModified || routeEditorialDates.updatedIso;
  const publishedIso = options.datePublished || routeEditorialDates.publishedIso;
  const publishedDateTime = toIsoDateTimeWithTz(publishedIso);
  const modifiedDateTime = toIsoDateTimeWithTz(modifiedIso);

  const resolvedBreadcrumbItems =
    options.breadcrumbItems && options.breadcrumbItems.length > 0
      ? options.breadcrumbItems
      : [{ name: 'Home', item: 'https://www.legalbates.com/' }];

  const breadcrumbListItems = resolvedBreadcrumbItems.map((b, idx) => {
    const isLast = idx === resolvedBreadcrumbItems.length - 1;
    const fallbackName =
      idx === 0 ? 'Home' : (options.h1 || options.title || 'Legal PDF Tools').trim();
    const safeName = (b.name || fallbackName).trim() || fallbackName;
    const rawItem = isLast ? canonicalUrl : (b.item || canonicalUrl).trim();
    const safeItem = rawItem.startsWith('https://www.legalbates.com')
      ? rawItem
      : rawItem.startsWith('/')
      ? `https://www.legalbates.com${rawItem}`
      : canonicalUrl;
    return {
      '@type': 'ListItem',
      position: idx + 1,
      name: safeName,
      item: safeItem,
    };
  });

  const lastCrumbName =
    breadcrumbListItems[breadcrumbListItems.length - 1]?.name || 'Home';
  const breadcrumbListName =
    cleanRoute === '/' ? 'LegalBates Home' : `LegalBates — ${lastCrumbName}`;

  graph.push({
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl}#breadcrumb`,
    name: breadcrumbListName,
    itemListElement: breadcrumbListItems,
  });

  const isAuthorProfileRoute = cleanRoute === '/author/faisal-hassan-dar';
  const isInformationalRoute =
    cleanRoute === '/about' ||
    cleanRoute === '/privacy' ||
    cleanRoute === '/terms' ||
    cleanRoute === '/contact' ||
    cleanRoute === '/sitemap' ||
    cleanRoute === '/tools';

  const isComparisonPage = isComparisonRoute(cleanRoute);
  const isEditorialComparisonOrHub =
    isComparisonPage ||
    cleanRoute === '/bates-numbering-guide' ||
    cleanRoute === '/pdf-redaction-guide' ||
    cleanRoute.startsWith('/research/');

  const imageSrc = options.articleImageSrc || '/assets/seo/bates-before-after.svg';
  const absoluteImageUrl = imageSrc.startsWith('http')
    ? imageSrc
    : `https://www.legalbates.com${imageSrc}`;

  const resolvedFeatures =
    options.featureList && options.featureList.length > 0
      ? options.featureList
      : DEFAULT_SOFTWARE_FEATURE_LIST;

  const freeOffer = {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    seller: {
      '@id': 'https://www.legalbates.com/#organization',
    },
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: {
        '@type': 'MonetaryAmount',
        value: 0,
        currency: 'USD',
      },
      shippingDestination: {
        '@type': 'DefinedRegion',
        addressCountry: 'US',
      },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 0,
          unitCode: 'DAY',
        },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: 0,
          maxValue: 0,
          unitCode: 'DAY',
        },
      },
    },
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy',
      applicableCountry: 'US',
      returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
    },
  };

  const softwareApplicationNode: Record<string, unknown> = {
    '@type': 'SoftwareApplication',
    '@id': `${canonicalUrl}#software`,
    name:
      options.isGuideArticle || isEditorialComparisonOrHub
        ? 'LegalBates — Client-Side PDF Bates & Redaction Suite'
        : options.title,
    headline: options.h1,
    url:
      options.isGuideArticle || isEditorialComparisonOrHub
        ? 'https://www.legalbates.com/'
        : canonicalUrl,
    inLanguage: 'en-US',
    dateModified: modifiedDateTime,
    keywords: keywordsStr,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory:
      options.schemaSubCategory || 'Legal Document Processing, Bates Numbering & PDF Redaction',
    operatingSystem: 'Any (Web Browser)',
    browserRequirements: 'Requires JavaScript, HTML5 Canvas, and WebAssembly-capable browser',
    softwareVersion: '2.6',
    isAccessibleForFree: true,
    description: options.description,
    brand: {
      '@type': 'Brand',
      name: 'LegalBates',
    },
    image: {
      '@id': `${canonicalUrl}#primaryimage`,
    },
    featureList: resolvedFeatures,
    offers: freeOffer,
    author: {
      '@id': 'https://www.legalbates.com/#lead-engineer',
    },
    publisher: {
      '@id': 'https://www.legalbates.com/#organization',
    },
  };

  graph.push(LEGALBATES_AUTHOR_PERSON_SCHEMA);
  graph.push(LEGALBATES_REVIEWER_PERSON_SCHEMA);
  graph.push(
    buildImageObjectSchema({
      id: `${canonicalUrl}#primaryimage`,
      url: absoluteImageUrl,
      width: 1200,
      height: 630,
      caption: options.articleImageAlt || `${options.h1} — technical workflow diagram`,
    })
  );

  if (options.isGuideArticle || isEditorialComparisonOrHub) {
    const resolvedArticleType =
      options.articleType ||
      (cleanRoute.startsWith('/guides/') || cleanRoute.startsWith('/research/')
        ? 'TechArticle'
        : 'Article');
    graph.push({
      '@type': resolvedArticleType,
      '@id': `${canonicalUrl}#article`,
      headline: options.articleHeadline || options.h1,
      name: options.title,
      description: options.description,
      keywords: keywordsStr,
      inLanguage: 'en-US',
      url: canonicalUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      image: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      datePublished: publishedDateTime,
      dateModified: modifiedDateTime,
      lastReviewed: reviewedIso,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['.quick-answer-capsule', '.guide-section-h2', '.key-takeaway'],
      },
      author: {
        '@type': 'Person',
        '@id': 'https://www.legalbates.com/#lead-engineer',
        name: 'Faisal Hassan Dar',
        url: 'https://www.legalbates.com/author/faisal-hassan-dar',
      },
      reviewedBy: {
        '@id': 'https://www.legalbates.com/#editorial-review-team',
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });

    if (isComparisonPage) {
      const comparison = COMPARISON_PAGES[cleanRoute];
      const listItems: Array<Record<string, unknown>> = [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'Product',
            '@id': `${canonicalUrl}#product-legalbates`,
            name: 'LegalBates (Client-Side Browser PDF Suite)',
            description:
              '100% client-side legal PDF platform for zero-upload Bates numbering, 300-DPI raster redaction, and metadata sanitization.',
            brand: {
              '@type': 'Brand',
              name: 'LegalBates',
            },
            image: {
              '@id': `${canonicalUrl}#primaryimage`,
            },
            url: 'https://www.legalbates.com/',
            offers: freeOffer,
            additionalProperty: comparison.whenToChooseLegalBates.map((reason) => ({
              '@type': 'PropertyValue',
              name: 'whenToChooseLegalBates',
              value: reason,
            })),
          },
        },
      ];

      if (cleanRoute === '/compare/all-tools') {
        ALL_COMPETITOR_MATRIX_ROWS.slice(1).forEach((row, idx) => {
          listItems.push({
            '@type': 'ListItem',
            position: idx + 2,
            item: {
              '@type': 'Product',
              name: row.tool,
              description: `${row.uploadRisk}; ${row.pricing}; ${row.redactionMethod}.`,
              additionalProperty: [
                { '@type': 'PropertyValue', name: 'Upload Risk', value: row.uploadRisk },
                { '@type': 'PropertyValue', name: 'Pricing', value: row.pricing },
                { '@type': 'PropertyValue', name: 'Redaction Method', value: row.redactionMethod },
                { '@type': 'PropertyValue', name: 'Bates Sequencing', value: row.batesSequencing },
                { '@type': 'PropertyValue', name: 'Metadata Purge', value: row.metadataPurge },
              ],
            },
          });
        });
      } else {
        listItems.push({
          '@type': 'ListItem',
          position: 2,
          item: {
            '@type': 'Product',
            name: comparison.competitorName,
            description: comparison.executiveSummary,
            additionalProperty: comparison.whenToChooseCompetitor.map((reason) => ({
              '@type': 'PropertyValue',
              name: 'whenToChooseCompetitor',
              value: reason,
            })),
          },
        });
      }

      graph.push({
        '@type': 'ItemList',
        '@id': `${canonicalUrl}#comparison-list`,
        name: options.h1,
        url: canonicalUrl,
        numberOfItems: listItems.length,
        itemListElement: listItems,
      });
    }

    graph.push(softwareApplicationNode);
  } else if (isAuthorProfileRoute) {
    const works = options.authorPublishedWorks || [];
    const profilePersonEntity: Record<string, unknown> = {
      ...LEGALBATES_AUTHOR_PERSON_SCHEMA,
      ...(works.length > 0
        ? {
            agentInteractionStatistic: {
              '@type': 'InteractionCounter',
              interactionType: 'https://schema.org/WriteAction',
              userInteractionCount: works.length,
            },
          }
        : {}),
    };
    const profilePageNode: Record<string, unknown> = {
      '@type': 'ProfilePage',
      '@id': `${canonicalUrl}#profilepage`,
      url: canonicalUrl,
      name: options.title,
      description: options.description,
      inLanguage: 'en-US',
      dateCreated: publishedDateTime,
      dateModified: modifiedDateTime,
      mainEntity: profilePersonEntity,
      primaryImageOfPage: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      image: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      isPartOf: {
        '@id': 'https://www.legalbates.com/#website',
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
      ...(works.length > 0
        ? {
            hasPart: works.map((work) => ({
              '@type': work.type || 'TechArticle',
              headline: work.headline,
              url: work.url,
              datePublished: toIsoDateTimeWithTz(work.datePublished),
              author: {
                '@id': 'https://www.legalbates.com/#lead-engineer',
              },
            })),
          }
        : {}),
    };
    graph.push(profilePageNode);
  } else if (isInformationalRoute) {
    const pageType =
      cleanRoute === '/about'
        ? 'AboutPage'
        : cleanRoute === '/contact'
        ? 'ContactPage'
        : cleanRoute === '/tools' || cleanRoute === '/sitemap'
        ? 'CollectionPage'
        : 'WebPage';
    const infoPageNode: Record<string, unknown> = {
      '@type': pageType,
      '@id': `${canonicalUrl}#webpage`,
      name: options.title,
      headline: options.h1,
      description: options.description,
      inLanguage: 'en-US',
      url: canonicalUrl,
      datePublished: publishedDateTime,
      dateModified: modifiedDateTime,
      lastReviewed: reviewedIso,
      author: {
        '@id': 'https://www.legalbates.com/#lead-engineer',
      },
      reviewedBy: {
        '@id': 'https://www.legalbates.com/#editorial-review-team',
      },
      isPartOf: {
        '@id': 'https://www.legalbates.com/#website',
      },
      primaryImageOfPage: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      image: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    };
    if (cleanRoute === '/about' || cleanRoute === '/contact') {
      infoPageNode.mainEntity = {
        '@id': 'https://www.legalbates.com/#organization',
      };
    }
    graph.push(infoPageNode);
    graph.push(softwareApplicationNode);
  } else {
    const safeScreenshotUrl = /\.svg(?:[?#].*)?$/i.test(absoluteImageUrl)
      ? LEGALBATES_WORKSPACE_IMAGE_URL
      : absoluteImageUrl;
    const screenshotValue =
      safeScreenshotUrl === LEGALBATES_WORKSPACE_IMAGE_URL
        ? { '@id': 'https://www.legalbates.com/#organization-image' }
        : buildImageObjectSchema({
            id: `${canonicalUrl}#screenshot`,
            url: safeScreenshotUrl,
            width: 1200,
            height: 630,
            caption: options.articleImageAlt || `${options.h1} — application screenshot`,
          });
    const aggregateRating =
      cleanRoute === '/' ? buildAggregateRatingSchema(options.ratingSummary) : undefined;
    const webAppNode: Record<string, unknown> = {
      '@type': 'WebApplication',
      additionalType: 'https://schema.org/SoftwareApplication',
      '@id': cleanRoute === '/' ? 'https://www.legalbates.com/#webapp' : `${canonicalUrl}#webapplication`,
      name: options.title,
      headline: options.h1,
      url: canonicalUrl,
      inLanguage: 'en-US',
      dateModified: modifiedDateTime,
      keywords: keywordsStr,
      applicationCategory: 'BusinessApplication',
      applicationSubCategory:
        options.schemaSubCategory || 'Legal Document Processing, Bates Numbering & PDF Redaction',
      operatingSystem: 'Any (Web Browser)',
      browserRequirements: 'Requires JavaScript, HTML5 Canvas, and WebAssembly-capable browser',
      softwareVersion: '2.6',
      isAccessibleForFree: true,
      description: options.description,
      brand: {
        '@type': 'Brand',
        name: 'LegalBates',
      },
      image: {
        '@id': `${canonicalUrl}#primaryimage`,
      },
      screenshot: screenshotValue,
      featureList: resolvedFeatures,
      offers: freeOffer,
      ...(aggregateRating ? { aggregateRating } : {}),
      author: {
        '@id': 'https://www.legalbates.com/#lead-engineer',
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    };
    graph.push(webAppNode);

    const howToSpec = CORE_LEGAL_TOOL_HOWTO_STEPS[cleanRoute];
    if (howToSpec) {
      graph.push({
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: howToSpec.name,
        description: howToSpec.description,
        inLanguage: 'en-US',
        totalTime: 'PT2M',
        tool: [
          {
            '@type': 'HowToTool',
            name: 'LegalBates Client-Side Browser PDF Engine (pdf-lib & pdfjs-dist)',
          },
        ],
        step: howToSpec.steps.map((s, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: s.name,
          text: s.text,
          url: `${canonicalUrl}#step-${idx + 1}`,
        })),
      });
    }
  }

  if (
    options.video &&
    typeof options.video.youtubeId === 'string' &&
    options.video.youtubeId.trim().length > 0 &&
    !/placeholder/i.test(options.video.youtubeId)
  ) {
    const vid = options.video.youtubeId.trim();
    graph.push({
      '@type': 'VideoObject',
      '@id': `${canonicalUrl}#video`,
      name: options.video.title,
      description: options.video.description,
      thumbnailUrl: [`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`],
      uploadDate: options.video.uploadDate,
      duration: options.video.duration || 'PT1M',
      embedUrl: `https://www.youtube-nocookie.com/embed/${vid}`,
      contentUrl: `https://www.youtube.com/watch?v=${vid}`,
      inLanguage: 'en-US',
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });
  }

  // Synchronized FAQPage structured data matching visible page FAQs
  const resolvedFaqs =
    options.faqs && options.faqs.length > 0 ? options.faqs : DEFAULT_FALLBACK_FAQS;
  if (resolvedFaqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      url: canonicalUrl,
      inLanguage: 'en-US',
      mainEntity: resolvedFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
