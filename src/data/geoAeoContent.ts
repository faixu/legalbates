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
      'Accountants and CPAs can automatically flag SSNs, EINs, bank account numbers, 9-digit ABA routing codes, and IBANs on 1040s, K-1s, audit workpapers, and bank statements, burning 300 DPI redactions in browser RAM so zero copyable digits survive under FRCP Rule 5.2.',
  },
  '/guides/how-to-redact-bank-statements-pdf': {
    label: 'Quick Answer',
    answer:
      'Confirm in writing what your lender or court requires left visible, keep the last four account digits intact for FRCP Rule 5.2 filings, manually box scanned check images, and burn redactions locally at 300 DPI so zero hidden digits remain copyable via Ctrl+A or Ctrl+F.',
  },
  '/guides/can-you-remove-bates-numbers-from-pdf': {
    label: 'Quick Answer',
    answer:
      'Only Adobe Acrobat’s own tagged pagination artifacts can be stripped automatically; standard vector stamps and scanned Bates numbers cannot be cleanly removed. Never erase opposing counsel’s Bates stamps—re-stamp unproduced drafts from clean source originals or place exhibit labels in an open corner.',
  },
  '/guides/remove-comments-and-tracked-changes-from-pdf': {
    label: 'Quick Answer',
    answer:
      'Hiding markup never deletes it. Accept all tracked changes and delete all comments in Word before saving as PDF, then wipe remaining Document Info, XMP XML /Metadata, and /PieceInfo dictionaries locally via /sanitize-pdf-metadata and confirm the Comments sidebar is empty.',
  },
  '/guides/redacting-pdfs-for-government-contracts-foia': {
    label: 'Quick Answer',
    answer:
      'Never upload restricted federal proposals or FOIA packets to public cloud PDF sites or rely on black rectangle overlays. Burn proprietary pricing tables and PII locally at 300 DPI in offline browser RAM, purge XMP metadata, and audit every page with Ctrl+A and Ctrl+F.',
  },
  '/guides/how-to-redact-a-pdf-on-mac-or-windows': {
    label: 'Quick Answer',
    answer:
      'On Mac, only Preview’s dedicated Tools → Redact permanently removes text (never Markup shapes), and it leaves metadata intact; Windows has no built-in permanent redactor. Browser-native 300-DPI burn-in destroys underlying text streams and strips XMP metadata identically across both platforms.',
  },
  '/guides/batch-redact-pdfs-and-reduce-file-size': {
    label: 'Quick Answer',
    answer:
      'Permanent raster redaction enlarges PDFs because compact vector text becomes high-DPI bitmaps. Keep unredacted exhibits as vectors, redact sensitive files first at 200–300 DPI, compress or split locally to clear 10–35 MB CM/ECF caps, and apply vector Bates numbers last.',
  },
  '/guides/what-information-should-be-redacted-from-documents': {
    label: 'Quick Answer',
    answer:
      'Under FRCP Rule 5.2 redact all but the last four SSN or financial account digits, birth month and day, and minor names; under HIPAA Safe Harbor remove all 18 patient identifiers. Always inspect headers, scanned checks, email chains, and XMP metadata before 300-DPI burn-in.',
  },
  '/guides/what-happens-if-pdf-is-not-redacted-properly': {
    label: 'Quick Answer',
    answer:
      'Improper black-box redactions can be reversed in seconds via Ctrl+A copy-paste, pdftotext extraction, or deleting overlay shapes—exposing firms to privilege waiver, Rule 5.2 sanctions, and breach notices. Permanently destroy text at 300 DPI, wipe XMP metadata, and never rely on copy-lock passwords.',
  },
  '/guides/free-vs-paid-pdf-redaction-software': {
    label: 'Quick Answer',
    answer:
      'Paid editors like Acrobat Pro and Everlaw beat free tools on searchable vector excision, FOIA reason codes, and 10,000-page productions. For solo and small-firm filings up to 50 MB, free client-side 300-DPI browser redaction delivers true permanent text destruction without risky cloud uploads.',
  },
  '/guides/bates-numbering-requirements-for-legal-discovery': {
    label: 'Quick Answer',
    answer:
      'FRCP Rule 34 requires organized, labeled productions without naming Bates explicitly, yet court ESI orders make sequential Bates numbers effectively mandatory in civil discovery. Do not Bates-stamp pleadings; use slip-sheets for native Excel files, and stamp clean vector sequences last.',
  },
  '/guides/how-to-add-exhibit-stickers-to-pdf': {
    label: 'Quick Answer',
    answer:
      "To add exhibit stickers to PDFs without Adobe Acrobat, use a client-side browser tool like LegalBates that embeds color-coded Plaintiff, Defendant, or Joint labels directly onto each exhibit's first page. Place stickers in the bottom-right corner above Bates numbers, keep consistent dimensions and case prefixes, and avoid covering signatures or CM/ECF headers.",
  },
  '/guides/pdf-metadata-sanitization-legal-guide': {
    label: 'Quick Answer',
    answer:
      'Legal PDFs hide Document Info fields, XMP XML packets, edit histories, comment authors, and sometimes AI-generated content provenance tags that leak privileged work product. Before filing or sharing under ABA Rule 1.6, strip metadata dictionaries and XMP streams locally in your browser, flatten annotations, and verify empty fields before release.',
  },
  '/guides/confidentiality-watermarks-for-legal-pdfs': {
    label: 'Quick Answer',
    answer:
      "Add Draft, Confidential, or Attorneys' Eyes Only watermarks without Adobe Acrobat using a zero-upload browser tool that stamps semi-transparent vector text behind or across page margins. Visible watermarks deter misuse and establish notice while keeping scans legible in print, though no watermark can fully prevent screenshots, phone photos, or manual copying.",
  },
  '/guides/legal-exhibit-stickers-pdf-exhibit-stamps': {
    label: 'Quick Answer',
    answer:
      'Apply legal exhibit stamps and digital stickers to PDFs using color-coded Plaintiff (yellow), Defendant (blue), or Joint (green) badges placed inside a 32pt–36pt safe margin—without overlapping signatures, notary seals, or existing Bates numbers. Generate A–Z or 1–100 stamps directly in your browser or configure custom Adobe Acrobat dynamic stamps.',
  },
  '/guides/redact-pdf-permanently-free': {
    label: 'Quick Answer',
    answer:
      'Permanently redact PDFs for free by flattening marked pages onto a 300-DPI canvas and rebuilding a clean PDF strictly in browser RAM using pdf-lib—with zero server uploads or watermarks. Unlike reversible black box overlays or blur filters, underlying text is completely destroyed across Mac and Windows and verified via Ctrl+A and Ctrl+F.',
  },
  '/guides/compress-pdf-for-court-efiling': {
    label: 'Quick Answer',
    answer:
      'Compress legal PDFs under 10 MB, 25 MB, or 50 MB court e-filing limits in browser RAM using Balanced (150 DPI · Q 0.72), Max (100 DPI · Q 0.55), or Archive (200 DPI · Q 0.85) presets with optional grayscale conversion—preserving original page dimensions with zero server uploads. Split oversized binders rather than degrading fine text.',
  },
  '/guides/regex-pattern-auto-redaction-guide': {
    label: 'Quick Answer',
    answer:
      'Auto-redact SSNs, phone numbers, emails, numeric dates, account numbers, and custom keywords or regex patterns locally in browser RAM. Always review detected matches to remove false positives, manually box image-only scans, and burn final redactions permanently at 300 DPI via pdf-lib with zero cloud uploads.',
  },
  '/guides/numbered-line-pleading-paper-guide': {
    label: 'Quick Answer',
    answer:
      'Generate court-ready California 28-line (double left rule) or Federal 26- and 28-line (single rule) pleading paper PDFs directly in your browser using pure vector pdf-lib geometry. Export 1–25 US Letter pages with an attorney/bar block, court caption, and optional footer title—eliminating Word template drift with zero uploads.',
  },
  '/guides/bates-production-log-csv-guide': {
    label: 'Quick Answer',
    answer:
      'Build an Excel-ready Bates production log CSV from multi-file PDF batches locally in browser RAM. Calculate sequential Start/End Bates ranges or auto-detect existing stamped text via pdfjs-dist, assign Doc IDs, confidentiality designations, and notes inline, and export RFC-4180 UTF-8 BOM CSV files with zero server uploads.',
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

export const LEGALBATES_WHAT_IS_ENTITY_BLOCK =
  'LegalBates is a free, zero-upload browser-native legal PDF and eDiscovery workspace engineered for litigators, paralegals, healthcare compliance officers, and CPAs. Built on client-side pdf-lib, pdfjs-dist, and HTML5 Canvas, it executes sequential Bates stamping, destructive 300-DPI raster redaction, court exhibit stickers, and forensic Document Info and XMP metadata scrubbing strictly inside local browser RAM on documents up to 50 MB without sending a single byte to external servers. Unlike cosmetic overlay editors that leave selectable text behind, LegalBates flattens redacted pages into text-free raster bitmaps to support FRCP Rule 5.2 privacy filings and HIPAA Safe Harbor de-identification across all 18 Protected Health Information identifiers (45 CFR § 164.514(b)). Progressive Web App caching enables full offline operation on desktop and mobile browsers, with zero accounts, zero daily caps, and zero watermarks—remaining completely free forever for every legal production, tax workpaper, and trial exhibit binder, verifiable directly in browser DevTools Network logs.';

export const HOME_TOP_5_EXPANDED_FAQS: SeoFaqItem[] = [
  {
    question: 'Do my legal PDFs ever leave my computer or get uploaded to a cloud server?',
    answer:
      'No. Every core PDF operation in LegalBates, including sequential Bates numbering, 300-DPI burn-in redaction, exhibit sticker stamping, and metadata removal, executes 100% locally inside your browser tab memory using client-side pdf-lib, pdfjs-dist, and HTML5 Canvas. Unlike cloud PDF utilities that transmit sensitive discovery files up to 50 MB to remote third-party servers, zero document bytes ever leave your workstation. This zero-upload architecture helps attorneys uphold reasonable technological safeguards for client confidentiality under ABA Model Rule 1.6(c) and supports HIPAA Safe Harbor privacy workflows under 45 CFR § 164.514(b). You can independently verify zero network transmission in seconds: open your browser Developer Tools Network tab while processing a confidential brief and confirm zero outbound PDF payloads occur, or disconnect Wi-Fi after loading LegalBates as an offline Progressive Web App and continue stamping and redacting protected exhibits reliably.',
  },
  {
    question: 'Why is permanent 300-DPI burn-in redaction required instead of black box overlays?',
    answer:
      'Drawing a black rectangle or highlight over sensitive PDF text in a standard editor only places a cosmetic annotation shape above intact characters. Any opposing counsel or third party can reveal concealed Social Security numbers, bank accounts, or medical diagnoses in seconds using Ctrl+A copy-paste, Ctrl+F search, or command-line utilities like pdftotext. Under FRCP Rule 5.2 and HIPAA Safe Harbor 45 CFR § 164.514(b), recoverable overlay redactions risk court sanctions, confidentiality breaches, and mandatory breach notifications. LegalBates prevents text recovery completely by rendering redacted pages locally via pdfjs-dist onto an offscreen HTML5 Canvas at selectable 150, 300, or 600 DPI resolution, burning solid #000000 pixels directly over staged coordinates, stripping original text operators from the content stream, and rebuilding a clean raster PDF via pdf-lib with XMP streams deleted so no underlying characters survive extraction.',
  },
  {
    question: 'How does continuous Bates stamping work when I Bates stamp a PDF batch?',
    answer:
      'LegalBates supports continuous sequential Bates stamping (frequently spelled Bate stamp) across multi-file discovery productions up to 50 MB per PDF without manual page counting or external desktop software. Inside the Discovery Productions batch workflow, upload multiple exhibits in sequence and configure any litigation prefix such as PROD-, PLTF-, DEF-, or EXH-A-, optional confidentiality suffixes, starting integers, and 3 to 8 digits of zero-padding (for example, PROD-0000001 through PROD-0002450). Vector stamps embed cleanly inside 32pt to 36pt safe margins using Times-Roman, Helvetica, or Courier typography while preserving 100% of original searchable PDF text and internal hyperlinks under FRCP Rule 34 civil discovery workflows. Optional opaque white-backing pills keep numbers legible on dark scanned receipts or fax headers. Upon completion, LegalBates exports all stamped PDFs alongside a downloadable Chain-of-Custody Production Certificate documenting filenames, page counts, and exact sequential Bates ranges stamped inside local browser RAM.',
  },
  {
    question: 'Which hidden PDF metadata fields and XMP streams does LegalBates strip before court filing?',
    answer:
      'Word processors, scanners, and desktop PDF editors routinely embed hidden forensic properties inside court filings and opposing productions, exposing internal attorney names, firm software versions, workstation usernames, drafting timestamps, revision software identifiers, and Extensible Metadata Platform XML packets. LegalBates includes automated and standalone Document Info and XMP metadata scrubbing powered locally inside your browser by pdf-lib with zero server uploads. By default across exports and inside Strip Metadata mode, LegalBates wipes all eight Document Info dictionary keys (/Author, /Creator, /Producer, /Title, /Subject, /Keywords, /CreationDate, and /ModDate), deletes catalog /Metadata XMP XML streams completely, and removes proprietary /PieceInfo application dictionaries prior to federal CM/ECF or PACER submission. Practitioners can also inspect detected fields beforehand and selectively clear hidden page annotations, review comments, and embedded file attachments so opposing counsel receives clean files with zero hidden drafting history.',
  },
  {
    question: 'How does client-side LegalBates compare to cloud e-discovery platforms and Adobe Acrobat Pro?',
    answer:
      'LegalBates gives litigation teams, solo attorneys, paralegals, healthcare compliance officers, and CPAs core Bates stamping, 300-DPI permanent redaction, court exhibit stickers, and metadata sanitization for $0 free forever, without per-seat software licenses, per-gigabyte hosting fees, account registration, or page watermarks. Desktop Adobe Acrobat Pro charges $239.88 per year per user (roughly $720 per seat over three years, or $3,598 for a five-user firm) to unlock Bates numbering and permanent redaction, while cloud e-discovery vendors such as Logikcull and Everlaw require uploading client records to third-party servers under recurring monthly matter subscriptions. Because LegalBates runs natively inside Chrome, Edge, Safari, and Firefox via WebAssembly, HTML5 Canvas, and Progressive Web App offline caching, small firms process confidential PDFs up to 50 MB directly on workstation hardware with zero onboarding delays, zero vendor lock-in, and zero remote retention exposure.',
  },
];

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
