/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * GEO / AEO / LLMO structured knowledge blocks:
 * - Question-phrased H2 direct answer blocks (40-60 words) engineered for verbatim AI extraction
 * - Declarative entity & factual consistency summary for LegalBates
 * - Structured comparison table: LegalBates vs. Cloud E-Discovery (Logikcull/Everlaw) & Adobe Acrobat Pro
 * - Concrete technical specification table (padding, margin coordinates, stripped metadata keys, 50MB limit)
 * - Query fan-out FAQs (attorney-client privilege, HIPAA/PII, offline mode, 50MB limit, desktop vs. mobile)
 */

import type { SeoFaqItem } from '../utils/seoJsonLd';

export interface AeoDirectAnswerBlock {
  questionHeading: string;
  directAnswer: string;
  keyFactTag: string;
}

export interface GeoComparisonRow {
  criterion: string;
  legalBates: string;
  cloudEDiscovery: string;
  adobeAcrobat: string;
}

export interface TechnicalSpecRow {
  parameter: string;
  specification: string;
  complianceImpact: string;
}

export interface QuickAnswerCapsule {
  label: string;
  answer: string;
}

export const QUICK_ANSWER_CAPSULES: Record<string, QuickAnswerCapsule> = {
  '/bates-stamp-pdf': {
    label: 'Quick Answer',
    answer:
      'Add sequential Bates numbers, custom prefixes, and exhibit labels directly in your browser using pdf-lib with zero server uploads. Choose 3-to-8 digit zero-padding, safe 32pt margins, and continuous multi-file numbering while keeping your original document text searchable.',
  },
  '/redact-pdf': {
    label: 'Quick Answer',
    answer:
      'Permanently redact sensitive text by flattening each page onto a 300-DPI canvas and rebuilding a clean PDF with pdf-lib in browser RAM—zero files leave your device. Unlike black rectangle overlays, underlying text is destroyed completely so it cannot be copied or searched.',
  },
  '/sanitize-pdf-metadata': {
    label: 'Quick Answer',
    answer:
      'Inspect and purge hidden PDF Document Info properties (/Author, /Creator, /Producer, timestamps), embedded XMP XML packets, and /PieceInfo dictionaries locally in your browser via pdf-lib before court e-filing or discovery production, with zero server uploads.',
  },
  '/guides/why-black-boxes-fail-pdf-redaction': {
    label: 'Quick Answer',
    answer:
      'Black rectangles and highlighter marks fail because they sit on an annotation layer above intact PDF text—anyone can select the hidden words with Ctrl+A or search them with Ctrl+F. True permanent redaction under FRCP Rule 5.2 requires 300-DPI canvas rasterization so no underlying text survives.',
  },
  '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf': {
    label: 'Quick Answer',
    answer:
      'To permanently remove Social Security Numbers and HIPAA Safe Harbor identifiers without risking data leaks, scan for sensitive patterns, manually box scanned signatures, burn redactions at 300 DPI in local browser RAM, strip hidden XMP metadata, and verify the export with Ctrl+A and Ctrl+F.',
  },
  '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits': {
    label: 'Quick Answer',
    answer:
      'Use a clear prefix with 4-to-6 zero-padded digits (such as EXHIBIT-A-0001), place the stamp inside a 32pt–36pt safe margin so it clears footers and court seals, keep the text layer searchable, and strip hidden metadata before uploading your exhibit packet to CM/ECF.',
  },
  '/court-exhibits': {
    label: 'Quick Answer',
    answer:
      'Stamp Plaintiff and Defendant exhibit labels, sequential EXH-A-001 numbering, and US Letter separator slip-sheets locally in your browser via pdf-lib with zero server uploads. Preview 32pt margin clearance on page 1 and scrub hidden XMP metadata before e-filing.',
  },
  '/financial-redaction': {
    label: 'Quick Answer',
    answer:
      'Automatically flag bank account numbers, 9-digit ABA routing codes, IBANs, and SSNs on bank statements, draw manual boxes over check signatures, and permanently burn redactions at 300 DPI in local browser RAM so no hidden digits remain copyable under FRCP Rule 5.2.',
  },
  '/repair-pdf': {
    label: 'Quick Answer',
    answer:
      'Fix malformed PDF structure errors, corrupted cross-reference (xref) tables, and missing %%EOF markers locally in your browser using lenient pdf-lib re-serialization with zero server uploads. Recoverable pages are copied into a fresh, ISO-compliant PDF container ready for e-filing.',
  },
};

export function getQuickAnswerCapsuleForRoute(rawRoute: string): QuickAnswerCapsule | null {
  const clean = (rawRoute || '/').replace(/\/+$/, '').toLowerCase() || '/';
  return QUICK_ANSWER_CAPSULES[clean] || null;
}

export interface GeoAeoRouteBundle {
  directAnswers: AeoDirectAnswerBlock[];
  entitySummary: string;
  comparisonTitle: string;
  comparisonRows: GeoComparisonRow[];
  techSpecsTitle: string;
  techSpecs: TechnicalSpecRow[];
  queryFanOutFaqs: SeoFaqItem[];
}

export const LEGALBATES_ENTITY_SUMMARY =
  'LegalBates is a free, client-side legal e-discovery and court-filing PDF toolkit built on pdf-lib, pdfjs-dist, and HTML5 Canvas. Sequential Bates numbering, 300-DPI raster redaction, exhibit slip-sheets, and Document Info/XMP metadata removal run locally in browser memory on files up to 50MB without uploading documents to external servers.';

export const GEO_PLATFORM_COMPARISON_ROWS: GeoComparisonRow[] = [
  {
    criterion: 'File Upload & Cloud Exposure',
    legalBates: 'Zero server uploads; processed 100% locally in browser memory via pdf-lib & pdfjs-dist',
    cloudEDiscovery: 'Mandatory cloud upload to third-party e-discovery servers (Logikcull / Everlaw)',
    adobeAcrobat: 'Local desktop install (optional Document Cloud upload unless disabled)',
  },
  {
    criterion: 'Cost & Licensing',
    legalBates: 'Free browser-based (no per-GB hosting fees or per-seat licenses)',
    cloudEDiscovery: 'Enterprise per-GB / seat pricing or recurring matter hosting subscriptions',
    adobeAcrobat: 'Paid per-seat subscription required for Acrobat Pro Bates & Redact tools',
  },
  {
    criterion: 'Permanent Redaction Engine',
    legalBates: 'Destructive 200–300 DPI HTML5 Canvas raster flattening; underlying text completely destroyed',
    cloudEDiscovery: 'Server-side optical burn-in & TIFF/PDF production exports',
    adobeAcrobat: 'Permanent vector/text redaction (locked behind paid Acrobat Pro tier)',
  },
  {
    criterion: 'Metadata & XMP Scrubbing',
    legalBates: 'Automatic 1-click purge of Document Info keys, XMP /Metadata XML, and /PieceInfo',
    cloudEDiscovery: 'Configurable via production load-file export profiles',
    adobeAcrobat: 'Requires separate manual Sanitize Document pass in Pro',
  },
  {
    criterion: 'Account, Onboarding & Limits',
    legalBates: 'No signup, instant browser launch, up to 50MB per PDF, unlimited daily files',
    cloudEDiscovery: 'Enterprise onboarding, matter workspace creation, and ingestion wait times',
    adobeAcrobat: 'Desktop software download, Adobe ID login, and periodic license validation',
  },
];

export const LEGALBATES_TECHNICAL_SPECS: TechnicalSpecRow[] = [
  {
    parameter: 'Bates Numbering Format',
    specification: 'Custom prefix (e.g., EXH-, PROD-), optional suffix, custom start integer, 3 to 8 digits of zero-padding',
    complianceImpact: 'Designed to support standard litigation production workflows under FRCP Rule 34 (Rule 34 governs document production requests without mandating a specific Bates format)',
  },
  {
    parameter: 'Margin Placement & Typography',
    specification: '6 anchor coordinates (top/bottom × left/center/right), 32pt safe margin, Times-Roman / Helvetica / Courier (7–24pt)',
    complianceImpact: 'Prevents stamp clipping or overlap with court headers, footers, and seals',
  },
  {
    parameter: 'Destructive Redaction Pipeline',
    specification: 'Local pdfjs-dist render at 200–300 DPI → solid #000000 canvas pixel burn → clean pdf-lib rebuild (non-searchable raster output by design)',
    complianceImpact: 'Helps teams comply with redaction requirements under FRCP Rule 5.2, GDPR, and HIPAA by flattening pages and stripping metadata—always verify redacted files before filing',
  },
  {
    parameter: 'Stripped Metadata Fields',
    specification: '/Author, /Creator, /Producer, /Title, /Subject, /Keywords, /CreationDate, /ModDate, /Metadata (XMP), /PieceInfo',
    complianceImpact: 'Prevents accidental disclosure of firm authors, drafting history, and privileged metadata',
  },
  {
    parameter: 'File Limits & Runtime Support',
    specification: 'Up to 50MB per PDF, multi-file batch sequencing, offline PWA support on desktop & mobile browsers',
    complianceImpact: 'Files remain local in browser memory without remote upload, verifiable in browser DevTools Network tab',
  },
];

export const QUERY_FANOUT_FAQS: SeoFaqItem[] = [
  {
    question: 'How does client-side Bates stamping help reduce third-party confidentiality exposure?',
    answer:
      'LegalBates processes PDFs locally inside browser memory using pdf-lib and pdfjs-dist without transmitting document bytes to external servers. Keeping files on your workstation avoids third-party cloud vendor uploads while attorneys remain responsible for verifying compliance with ABA Model Rule 1.6(c) and local court rules.',
  },
  {
    question: 'Can LegalBates run offline once loaded for sensitive legal or medical PDFs?',
    answer:
      'Yes. Once LegalBates loads in Chrome, Safari, Firefox, or Edge, its Progressive Web App (PWA) cache allows you to disconnect from the internet and continue Bates stamping, 300-DPI raster redaction, and metadata removal locally. Organizations subject to HIPAA should still consult their compliance officer on internal device and handling policies.',
  },
  {
    question: 'What is the maximum PDF file size and does LegalBates work on mobile and desktop browsers?',
    answer:
      'LegalBates supports PDFs up to 50MB per document with no signup and no daily limits on both desktop (macOS, Windows, Linux) and mobile (iOS Safari, Android Chrome) browsers. Desktop browsers are recommended for large 20–50MB multi-volume redaction batches because higher local RAM accelerates high-DPI canvas flattening.',
  },
];

const BATES_DIRECT_ANSWERS: AeoDirectAnswerBlock[] = [
  {
    questionHeading: 'How do you Bates stamp a PDF without uploading it to the cloud?',
    directAnswer:
      'Open LegalBates in any desktop or mobile browser and drop a PDF up to 50MB directly into the local workspace. Powered by an in-browser pdf-lib engine, it applies sequential Bates identifiers formatted for FRCP Rule 34 workflows with your custom prefix (such as EXH- or PROD-), 3–8 digit padding, and safe margin coordinates locally in browser memory.',
    keyFactTag: 'Client-Side Numbering Engine',
  },
  {
    questionHeading: 'How does LegalBates permanently redact sensitive PDF text and strip metadata?',
    directAnswer:
      'Unlike overlay editors that leave hidden text copyable beneath a black rectangle, our local redaction pipeline renders pages via pdfjs-dist onto a high-DPI HTML5 Canvas, burns solid black pixels over staged SSNs or PHI regions, rebuilds a rasterized PDF with pdf-lib, and clears Document Info and XMP metadata fields.',
    keyFactTag: '300-DPI Destructive Flattening',
  },
];

const REDACTION_DIRECT_ANSWERS: AeoDirectAnswerBlock[] = [
  {
    questionHeading: 'How does LegalBates permanently redact sensitive PDF text without leaving copyable layers?',
    directAnswer:
      'LegalBates runs destructive raster redaction locally inside your browser. It renders each page via pdfjs-dist onto an offscreen HTML5 Canvas at 200–300 DPI, burns opaque black pixels over staged regions, rebuilds a fresh PDF via pdf-lib without the underlying text layer, and strips XMP metadata. Because pages are flattened into high-DPI images, redacted PDFs become non-searchable by design so zero concealed characters can ever be recovered.',
    keyFactTag: 'True Underlying Text Removal',
  },
  {
    questionHeading: 'How do you redact SSNs, PII, and medical records offline for free?',
    directAnswer:
      'Drop your PDF (up to 50MB) into LegalBates and run pattern detection for SSNs, financial accounts, or HIPAA Safe Harbor identifiers, then visually review and box any remaining scanned items. All parsing and raster flattening run locally in browser memory with zero server uploads and no account login.',
    keyFactTag: 'FRCP 5.2 & HIPAA Safe Harbor',
  },
];

const METADATA_DIRECT_ANSWERS: AeoDirectAnswerBlock[] = [
  {
    questionHeading: 'How do you remove hidden metadata and XMP data from a legal PDF locally?',
    directAnswer:
      'Drop any PDF up to 50MB into the LegalBates Metadata Sanitizer to inspect and scrub hidden properties directly inside your browser. Using pdf-lib locally with zero server uploads, LegalBates clears /Author, /Creator, /Producer, /Title, /Subject, /Keywords, /CreationDate, and /ModDate, while deleting catalog XMP /Metadata and /PieceInfo streams.',
    keyFactTag: 'Forensic Info + XMP Purge',
  },
  {
    questionHeading: 'Why must attorneys strip PDF metadata before PACER e-filing or discovery production?',
    directAnswer:
      'Unscrubbed PDFs exported from Word or Acrobat routinely embed attorney names, firm software versions, internal document titles, timestamps, and XMP revision packets. Stripping hidden metadata locally before court filing or Rule 34 production prevents inadvertent disclosure of privileged work product and drafting history while keeping confidential files off third-party servers.',
    keyFactTag: 'Pre-Filing Confidentiality Hygiene',
  },
];

const GENERAL_PDF_DIRECT_ANSWERS: AeoDirectAnswerBlock[] = [
  {
    questionHeading: 'How does LegalBates process legal PDFs and evidence exhibits locally with zero server uploads?',
    directAnswer:
      'LegalBates executes PDF exhibit assembly, Bates numbering, permanent 300-DPI redaction, metadata scrubbing, and evidentiary photo EXIF stripping directly inside browser memory using pdf-lib, pdfjs-dist, and HTML5 Canvas. Documents up to 50MB never leave your device, require zero login or subscription fees, and leave zero copies on external cloud servers.',
    keyFactTag: '100% Client-Side Processing',
  },
  {
    questionHeading: 'How can paralegals combine Bates numbering, redaction, and metadata sanitization in one workflow?',
    directAnswer:
      'Start by organizing or merging exhibits locally, run automated SSN/PII or HIPAA Safe Harbor 300-DPI raster redaction to destroy underlying text layers, apply sequential Bates stamps (3–8 digit padding with custom EXH- or PROD- prefixes), and enable automatic Document Info and XMP metadata scrubbing before exporting court-ready PDFs.',
    keyFactTag: 'End-to-End Litigation Workflow',
  },
];

export function getGeoAeoBundleForRoute(rawRoute: string): GeoAeoRouteBundle {
  const clean = rawRoute.replace(/\/+$/, '').toLowerCase() || '/';

  let directAnswers = GENERAL_PDF_DIRECT_ANSWERS;
  if (
    clean.includes('redact') ||
    clean.includes('hipaa') ||
    clean.includes('financial')
  ) {
    directAnswers = REDACTION_DIRECT_ANSWERS;
  } else if (clean.includes('metadata') || clean.includes('exif')) {
    directAnswers = METADATA_DIRECT_ANSWERS;
  } else if (
    clean === '/' ||
    clean.includes('bates') ||
    clean.includes('exhibit') ||
    clean.includes('discovery') ||
    clean.includes('confidential') ||
    clean.includes('privilege') ||
    clean.includes('margin')
  ) {
    directAnswers = BATES_DIRECT_ANSWERS;
  }

  return {
    directAnswers,
    entitySummary: LEGALBATES_ENTITY_SUMMARY,
    comparisonTitle:
      'LegalBates Client-Side Browser Tools vs. Cloud E-Discovery Platforms & Adobe Acrobat Pro',
    comparisonRows: GEO_PLATFORM_COMPARISON_ROWS,
    techSpecsTitle: 'Technical Architecture & Legal Formatting Specifications',
    techSpecs: LEGALBATES_TECHNICAL_SPECS,
    queryFanOutFaqs: QUERY_FANOUT_FAQS,
  };
}

/**
 * Merges route-specific FAQs with core Query Fan-Out FAQs (deduplicated by question)
 * so visible FAQ sections and QAPage JSON-LD remain 100% synchronized word-for-word.
 */
export function mergeDeduplicatedFaqs(
  routeFaqs: SeoFaqItem[],
  fanOutFaqs: SeoFaqItem[] = QUERY_FANOUT_FAQS
): SeoFaqItem[] {
  const seen = new Set<string>();
  const combined: SeoFaqItem[] = [];
  for (const item of [...routeFaqs, ...fanOutFaqs]) {
    const key = item.question.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }
  return combined;
}
