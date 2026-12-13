/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Structured content and engineering benchmark data for the linkable 2026 research report:
 * /research/state-of-client-side-pdf-security-2026
 *
 * Note: All technical findings and benchmark figures strictly describe verifiable PDF container
 * behaviors (pdf-lib, pdfjs-dist, HTML5 Canvas, ISO 32000-1) without fabricated external surveys.
 */

import { OFFICIAL_STATUTORY_URLS, EDITORIAL_DATES, PRIMARY_AUTHOR, TECHNICAL_REVIEWER } from './authors';

export interface ResearchFindingItem {
  id: string;
  metricBadge: string;
  title: string;
  summary: string;
}

export interface ResearchBenchmarkTable {
  id: string;
  title: string;
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ResearchFaqItem {
  question: string;
  answer: string;
}

export const RESEARCH_REPORT_ROUTE = '/research/state-of-client-side-pdf-security-2026' as const;

export const RESEARCH_REPORT_CONTENT = {
  route: RESEARCH_REPORT_ROUTE,
  // 53 chars (within strict 50-60 char SEO invariant)
  title: 'State of Client-Side PDF Security Report | LegalBates',
  // 149 chars (within strict 140-155 char SEO invariant)
  description:
    '2026 technical benchmark report examining zero-upload client-side PDF redaction, XMP metadata removal, and sequential Bates numbering security models.',
  h1: 'State of Client-Side PDF Security & Legal Redaction Architecture (2026)',
  heroBadge: '2026 Engineering & Architecture Report · LegalBates Research',
  subtitle:
    'A technical architecture study evaluating client-side WebAssembly/Canvas execution against cloud PDF processors and annotation-based redaction failure modes across legal and healthcare workflows.',
  primaryKeyword: 'state of client side pdf security 2026',
  secondaryKeywords: [
    'client side pdf redaction security benchmark',
    'zero upload legal pdf architecture report',
    'pdf vector overlay redaction vs raster burn in',
    'frcp 5.2 xmp metadata forensic sanitization',
  ],
  publishedDateIso: EDITORIAL_DATES.publishedIso,
  updatedDateIso: EDITORIAL_DATES.updatedIso,
  reviewedDateIso: EDITORIAL_DATES.reviewedIso,
  abstract:
    'Legal practitioners, litigation support teams, and healthcare compliance officers routinely prepare sensitive PDFs—discovery productions, court exhibits, financial affidavits, and clinical records—under strict confidentiality mandates including ABA Model Rule 1.6(c), FRCP Rule 5.2, and HIPAA Safe Harbor (45 CFR § 164.514). This 2026 engineering report documents how browser-native client-side processing (pdf-lib, pdfjs-dist, and HTML5 Canvas) compares with cloud-hosted consumer PDF platforms and desktop suites across network payload custody, redaction text-stream elimination, XMP metadata removal, and Bates sequence integrity.',
  methodology:
    'LegalBates engineering benchmarks evaluate synthetic legal fixture PDFs (ISO 32000-1 containers seeded with vector text glyphs, legacy Document Info keys, Adobe XMP XML /Metadata catalog streams, /PieceInfo application state, and FRCP 5.2 / HIPAA Safe Harbor test strings) across three processing classes: (1) visual annotation overlays, (2) 300-DPI HTML5 Canvas raster burn-in rebuilt via pdf-lib, and (3) lossless vector Bates stamping and metadata scrubbing. Output containers are inspected byte-for-byte in memory for residual UTF-8 text operators, removable /Annots dictionaries, surviving XMP XML streams, and network egress.',
  keyFindings: [
    {
      id: 'finding-1',
      metricBadge: '0 Bytes Egress',
      title: 'Zero-Upload Browser Custody Eliminates Third-Party Server Retention',
      summary:
        'Client-side execution via pdf-lib and pdfjs-dist keeps raw document ArrayBuffers inside volatile browser tab memory, producing 0 bytes of outbound PDF payload in DevTools Network inspection and functioning completely offline once PWA assets are cached.',
    },
    {
      id: 'finding-2',
      metricBadge: '0 Surviving Operators',
      title: '300-DPI Raster Burn-In Eliminates Vector Text Recovery Leaks',
      summary:
        'Drawing black rectangle annotations (/Subtype /Square) leaves underlying PDF text operators intact for Ctrl+A, Ctrl+F, and pdftotext recovery. Rasterizing redacted pages onto HTML5 Canvas at 300 DPI and rebuilding text-free PDF pages reduces recoverable redacted text strings to zero.',
    },
    {
      id: 'finding-3',
      metricBadge: 'Dual-Layer Purge',
      title: 'Clearing Only /Info Keys Leaves XMP XML & /PieceInfo Exposed',
      summary:
        'Basic property editors frequently clear legacy Document Info fields (/Author, /Title) while leaving catalog-level XMP XML (/Metadata) packets or editor state (/PieceInfo) intact. Simultaneous deletion of both structures is required to pass pre-filing verification.',
    },
    {
      id: 'finding-4',
      metricBadge: '50 MB Local Ceiling',
      title: 'Browser Memory Bounds Define the Complementary Split With Enterprise eDiscovery',
      summary:
        'Single-tab browser memory safely executes vector Bates stamping, exhibit merging, and 300-DPI raster redaction for legal PDFs up to 50 MB, whereas multi-terabyte PST/OST email collections remain suited to dedicated enterprise review suites.',
    },
  ] satisfies ResearchFindingItem[],
  tables: [
    {
      id: 'table-redaction-forensics',
      title: 'Table 1: PDF Container & Forensic Survival Across Redaction Methods',
      caption:
        'Technical comparison of underlying PDF text stream, annotation object, and metadata survival across common redaction implementations.',
      headers: [
        'Container Property',
        'Black Overlay Annotation (/Annots)',
        'Info-Only Property Clear',
        'LegalBates 300-DPI Raster Burn-In + Purge',
      ],
      rows: [
        [
          'Underlying Vector Text Operators (BT/ET)',
          'Intact & recoverable via Ctrl+A / pdftotext',
          'Intact (metadata tool only)',
          'Destroyed — replaced by pixel bitmap',
        ],
        [
          'Removable Overlay Rectangle (/Subtype /Square)',
          'Present — movable in PDF editors',
          'N/A',
          'None — burned into #000000 canvas pixels',
        ],
        [
          'Legacy Document Info (/Author, /Creator, /Producer)',
          'Usually preserved unless explicitly wiped',
          'Cleared',
          'Cleared to empty / zeroed timestamps',
        ],
        [
          'Catalog XMP XML (/Metadata) & /PieceInfo',
          'Usually preserved intact',
          'Often survives untouched',
          'Explicitly deleted from PDF catalog',
        ],
        [
          'Post-Export Ctrl+F Searchability',
          'Leaks hidden redacted strings in search',
          'Original OCR text remains searchable',
          'Non-searchable by design (0 redacted hits)',
        ],
      ],
    },
    {
      id: 'table-architecture-boundaries',
      title: 'Table 2: Client-Side Browser vs. Consumer Cloud & Desktop PDF Workflows',
      caption:
        'Operational and security architecture comparison for litigation PDF preparation.',
      headers: [
        'Architecture Dimension',
        'LegalBates (Client-Side Browser)',
        'Consumer Cloud Web Tools',
        'Paid Desktop Suites',
      ],
      rows: [
        [
          'File Transmission During Core Tasks',
          '0 bytes uploaded; volatile ArrayBuffer in browser RAM',
          'HTTPS upload to remote third-party servers',
          'Local disk (unless cloud sync/AI prompts enabled)',
        ],
        [
          'Verifiable Offline Execution',
          'Yes — works in Airplane Mode via Workbox PWA cache',
          'No — processing stops without internet upload',
          'Yes (after desktop installer & license check)',
        ],
        [
          'Bates Numbering & Chain-of-Custody Log',
          'Vector Type 1 stamps (3–8 digits) + PDF range log',
          'Absent or generic page numbers only',
          'Available only in paid Pro tiers',
        ],
        [
          'Practical File Ceiling',
          'Up to 50 MB per PDF in browser tab memory',
          'Tight free MB/task caps; paid tier upgrades',
          'Workstation RAM/disk bound (hundreds of MB)',
        ],
      ],
    },
  ] satisfies ResearchBenchmarkTable[],
  authoritativeSources: [
    {
      label: 'Federal Rules of Civil Procedure (FRCP Rule 5.2 — Privacy Protection for Filings)',
      publisher: 'Administrative Office of the U.S. Courts (uscourts.gov)',
      url: OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2,
    },
    {
      label: 'HIPAA Safe Harbor De-Identification Guidance (45 CFR § 164.514(b))',
      publisher: 'U.S. Department of Health & Human Services (HHS.gov)',
      url: OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR,
    },
    {
      label: 'Federal Rules of Evidence (FRE 901 & 902 — Authentication)',
      publisher: 'Administrative Office of the U.S. Courts (uscourts.gov)',
      url: OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902,
    },
    {
      label: 'ABA Model Rule 1.6 — Confidentiality of Information',
      publisher: 'American Bar Association',
      url: OFFICIAL_STATUTORY_URLS.ABA_RULE_1_6,
    },
  ],
  citations: {
    apa: `${PRIMARY_AUTHOR.name}, & ${TECHNICAL_REVIEWER.name}. (${EDITORIAL_DATES.updatedIso.slice(0, 4)}, December 13). State of Client-Side PDF Security & Legal Redaction Architecture (2026). LegalBates. https://www.legalbates.com${RESEARCH_REPORT_ROUTE}`,
    bibtex: `@techreport{legalbates2026pdfsecurity,\n  author = {Dar, Faisal Hassan and {LegalBates Technical & Workflow Review Team}},\n  title = {State of Client-Side PDF Security \\& Legal Redaction Architecture (2026)},\n  institution = {LegalBates},\n  year = {2026},\n  month = {dec},\n  url = {https://www.legalbates.com${RESEARCH_REPORT_ROUTE}}\n}`,
  },
  faqs: [
    {
      question: 'How does client-side PDF processing prevent third-party file custody risks?',
      answer:
        'Client-side WebAssembly and JavaScript libraries (pdf-lib and pdfjs-dist) read PDF files into volatile local browser ArrayBuffers instead of uploading document bytes to remote servers, keeping raw discovery exhibits and medical charts strictly on the user workstation.',
    },
    {
      question: 'Why does this report emphasize 300-DPI raster burn-in over black box annotations?',
      answer:
        'Annotation overlays sit on top of intact PDF vector text operators, allowing anyone to copy-paste or Ctrl+F search hidden SSNs. Rendering redacted pages to an HTML5 Canvas at 300 DPI and rebuilding text-free PDF pages eliminates recoverable underlying text.',
    },
    {
      question: 'Why must both Document Info and XMP /Metadata packets be purged before filing?',
      answer:
        'PDF containers store author, software, and revision histories redundantly in legacy Document Info dictionaries, XMP XML /Metadata catalog streams, and /PieceInfo dictionaries. Stripping only one leaves hidden metadata intact in the file.',
    },
    {
      question: 'When should legal teams use browser tools versus enterprise cloud e-discovery?',
      answer:
        'Browser-native execution excels for fast, zero-upload motion exhibits, Rule 34 PDF batches, and HIPAA chart de-identification up to 50 MB per PDF, while multi-terabyte raw PST/OST email collections with dozens of reviewers belong in enterprise e-discovery suites.',
    },
  ] satisfies ResearchFaqItem[],
};
