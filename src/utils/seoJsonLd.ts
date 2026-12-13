/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable Schema.org JSON-LD builder generating valid rich-snippet & GEO/AEO graphs:
 * - Organization (LegalBates canonical publisher entity with verified sameAs & email)
 * - WebSite (canonical site entity)
 * - SoftwareApplication & WebApplication (BusinessApplication, price: "0", InStock Offer, featureList)
 * - ImageObject (for route-specific before/after comparison SVG visuals)
 * - Person author & technical reviewer attribution (linked via author & reviewedBy)
 * - BreadcrumbList, Article / TechArticle, VideoObject, and QAPage structured data
 */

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
  schemaSubCategory?: string;
  breadcrumbItems?: Array<{ name: string; item: string }>;
  featureList?: string[];
  canonicalOverrideUrl?: string;
  video?: SeoVideoObject;
}

export const LEGALBATES_AUTHOR_PERSON_SCHEMA: Record<string, unknown> = {
  '@type': 'Person',
  '@id': 'https://www.legalbates.com/#lead-engineer',
  name: 'Faisal Hassan Dar',
  jobTitle: 'Lead Legal PDF Systems Engineer — LegalBates Editorial Team',
  description:
    'Specializing in client-side pdf-lib / pdfjs-dist browser architecture, FRCP Rule 5.2, and HIPAA Safe Harbor formatting.',
  url: 'https://www.legalbates.com/about',
  sameAs: [
    'https://github.com/faixu',
    'https://github.com/faixu/legal-pdf-tools',
  ],
  worksFor: {
    '@id': 'https://www.legalbates.com/#organization',
  },
};

export const LEGALBATES_REVIEWER_PERSON_SCHEMA: Record<string, unknown> = {
  '@type': 'Person',
  '@id': 'https://www.legalbates.com/#editorial-review-team',
  name: 'LegalBates Technical & Workflow Review Team',
  jobTitle: 'Security, eDiscovery & Redaction Verification QA',
  description:
    'Technical review group verifying client-side raster text elimination, XMP packet deletion, and official U.S. Courts & HHS statutory citations.',
  url: 'https://www.legalbates.com/about',
  worksFor: {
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

export const LEGALBATES_ORGANIZATION_SCHEMA: Record<string, unknown> = {
  '@type': 'Organization',
  '@id': 'https://www.legalbates.com/#organization',
  name: 'LegalBates',
  url: 'https://www.legalbates.com/',
  logo: 'https://www.legalbates.com/favicon.svg',
  image: 'https://www.legalbates.com/assets/aistudio/bates_494dd382.png',
  email: 'contact@legalbates.com',
  telephone: '+91 6006580370',
  description:
    'Free, zero-upload browser-native legal PDF software for sequential Bates stamping, permanent 300-DPI PII/HIPAA redaction, and forensic metadata sanitization.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Srinagar',
    addressRegion: 'Jammu and Kashmir',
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

  const isInformationalRoute =
    cleanRoute === '/about' ||
    cleanRoute === '/privacy' ||
    cleanRoute === '/terms' ||
    cleanRoute === '/contact' ||
    cleanRoute === '/sitemap';

  const isEditorialComparisonOrHub =
    cleanRoute.startsWith('/compare/') ||
    cleanRoute === '/bates-numbering-guide' ||
    cleanRoute === '/pdf-redaction-guide' ||
    cleanRoute.startsWith('/research/');

  const imageSrc = options.articleImageSrc || '/assets/seo/bates-before-after.svg';
  const absoluteImageUrl = imageSrc.startsWith('http')
    ? imageSrc
    : `https://www.legalbates.com${imageSrc}`;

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
    dateModified: options.dateModified || '2026-12-13',
    keywords: keywordsStr,
    applicationCategory: 'BusinessApplication',
    applicationSubCategory:
      options.schemaSubCategory || 'Legal Document Processing, Bates Numbering & PDF Redaction',
    operatingSystem: 'All',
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
    featureList:
      options.featureList && options.featureList.length > 0
        ? options.featureList
        : DEFAULT_SOFTWARE_FEATURE_LIST,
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
  graph.push({
    '@type': 'ImageObject',
    '@id': `${canonicalUrl}#primaryimage`,
    url: absoluteImageUrl,
    contentUrl: absoluteImageUrl,
    width: 1200,
    height: 630,
    caption: options.articleImageAlt || `${options.h1} — technical workflow diagram`,
    license: 'https://www.legalbates.com/terms',
    acquireLicensePage: 'https://www.legalbates.com/terms',
    creditText: 'LegalBates',
    copyrightNotice: '© 2026 LegalBates. All rights reserved.',
    creator: {
      '@type': 'Organization',
      '@id': 'https://www.legalbates.com/#organization',
      name: 'LegalBates',
    },
  });

  if (options.isGuideArticle || isEditorialComparisonOrHub) {
    const resolvedArticleType =
      options.articleType ||
      (cleanRoute.startsWith('/research/') ||
      cleanRoute === '/guides/how-client-side-redaction-works' ||
      cleanRoute === '/guides/malformed-pdf-structure'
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
      datePublished: options.datePublished || '2026-12-07T00:00:00+00:00',
      dateModified: options.dateModified
        ? `${options.dateModified}T00:00:00+00:00`
        : '2026-12-13T00:00:00+00:00',
      author: {
        '@id': 'https://www.legalbates.com/#lead-engineer',
      },
      reviewedBy: {
        '@id': 'https://www.legalbates.com/#editorial-review-team',
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });
    graph.push(softwareApplicationNode);
  } else if (isInformationalRoute) {
    const pageType =
      cleanRoute === '/about'
        ? 'AboutPage'
        : cleanRoute === '/contact'
        ? 'ContactPage'
        : 'WebPage';
    graph.push({
      '@type': pageType,
      '@id': `${canonicalUrl}#webpage`,
      name: options.title,
      headline: options.h1,
      description: options.description,
      inLanguage: 'en-US',
      url: canonicalUrl,
      datePublished: '2026-12-07',
      dateModified: options.dateModified || '2026-12-13',
      author: {
        '@id': 'https://www.legalbates.com/#lead-engineer',
      },
      reviewedBy: {
        '@id': 'https://www.legalbates.com/#editorial-review-team',
      },
      isPartOf: {
        '@id': 'https://www.legalbates.com/#website',
      },
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });
    graph.push(softwareApplicationNode);
  } else {
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonicalUrl}#webapplication`,
      name: options.title,
      headline: options.h1,
      url: canonicalUrl,
      description: options.description,
      inLanguage: 'en-US',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript, HTML5 Canvas, and WebAssembly-capable browser',
      isAccessibleForFree: true,
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });
    graph.push(softwareApplicationNode);
  }

  if (options.video) {
    graph.push({
      '@type': 'VideoObject',
      '@id': `${canonicalUrl}#video`,
      name: options.video.title,
      description: options.video.description,
      thumbnailUrl: [`https://i.ytimg.com/vi/${options.video.youtubeId}/hqdefault.jpg`],
      uploadDate: options.video.uploadDate,
      duration: options.video.duration || 'PT1M',
      embedUrl: `https://www.youtube-nocookie.com/embed/${options.video.youtubeId}`,
      contentUrl: `https://www.youtube.com/watch?v=${options.video.youtubeId}`,
      inLanguage: 'en-US',
      publisher: {
        '@id': 'https://www.legalbates.com/#organization',
      },
    });
  }

  // QAPage structured Q&A schema synchronized with visible page questions and answers
  const resolvedFaqs =
    options.faqs && options.faqs.length > 0 ? options.faqs : DEFAULT_FALLBACK_FAQS;
  const [primaryQuestion, ...secondaryQuestions] = resolvedFaqs;
  const qaPageNode: Record<string, unknown> = {
    '@type': 'QAPage',
    '@id': `${canonicalUrl}#qa`,
    url: canonicalUrl,
    inLanguage: 'en-US',
    mainEntity: {
      '@type': 'Question',
      name: primaryQuestion.question,
      text: primaryQuestion.question,
      answerCount: 1,
      acceptedAnswer: {
        '@type': 'Answer',
        text: primaryQuestion.answer,
        url: `${canonicalUrl}#qa-1`,
      },
    },
  };
  if (secondaryQuestions.length > 0) {
    qaPageNode.hasPart = secondaryQuestions.map((faq, idx) => ({
      '@type': 'Question',
      name: faq.question,
      text: faq.question,
      answerCount: 1,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
        url: `${canonicalUrl}#qa-${idx + 2}`,
      },
    }));
  }
  graph.push(qaPageNode);

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
