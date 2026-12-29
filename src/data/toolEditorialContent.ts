/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Original, non-duplicative Nordic Editorial long-form content (600–800 words each)
 * for core LegalBates tool routes:
 * - /bates-numbering
 * - /redact-pdf-300dpi
 * - /compress-pdf-efiling
 * - /sanitize-pdf-metadata (canonical target of /remove-pdf-metadata 301 redirect)
 *
 * Rendered directly in semantic HTML (<article>, <section>, <h2>, <h3>, <ol>, <table>, <dl>)
 * so search and AdSense crawlers read every word immediately without collapsed tabs/modals.
 */

export type EditorialToolRoute =
  | '/bates-numbering'
  | '/redact-pdf-300dpi'
  | '/compress-pdf-efiling'
  | '/sanitize-pdf-metadata';

export interface ToolEditorialStep {
  title: string;
  detail: string;
}

export interface ToolEditorialUseCase {
  title: string;
  scenario: string;
  outcome: string;
}

export interface ToolEditorialComparisonRow {
  criterion: string;
  legalBates: string;
  cloudSites: string;
}

export interface ToolEditorialFaq {
  question: string;
  answer: string;
}

export interface ToolEditorialLink {
  label: string;
  route: string;
}

export interface ToolEditorialBundle {
  route: EditorialToolRoute;
  eyebrow: string;
  heading: string;
  architectureTitle: string;
  architectureParagraphs: readonly string[];
  workflowTitle: string;
  workflowSteps: readonly ToolEditorialStep[];
  useCasesTitle: string;
  useCases: readonly ToolEditorialUseCase[];
  comparisonTitle: string;
  comparisonRows: readonly ToolEditorialComparisonRow[];
  faqTitle: string;
  faqs: readonly ToolEditorialFaq[];
  relatedLinks: readonly ToolEditorialLink[];
}

export const TOOL_EDITORIAL_CONTENT: Record<EditorialToolRoute, ToolEditorialBundle> = {
  '/redact-pdf-300dpi': {
    route: '/redact-pdf-300dpi',
    eyebrow: '300-DPI Raster Flattening · Zero Server Uploads',
    heading: 'How 300-DPI Browser-RAM Redaction Eliminates Recoverable Text',
    architectureTitle: 'Technical Architecture Note: Raster Flattening vs. Overlay Black Boxes',
    architectureParagraphs: [
      'A PDF is a structured container of vector drawing instructions, embedded font subsets, annotation dictionaries, and selectable UTF-8 character streams. When a basic editor draws a black rectangle on top of a Social Security number or medical diagnosis, that shape sits in a separate layer while the original character codes stay intact underneath. Pressing Ctrl+A, running a text-search query, or opening the file in pdftotext can still extract the concealed words verbatim.',
      'LegalBates removes that vector layer completely by executing a local rasterization pipeline inside your browser tab’s volatile memory. Using pdfjs-dist, each marked page is decoded and painted onto an offscreen HTML5 Canvas at 300 dots per inch (2,550 × 3,300 pixels for a standard US Letter sheet). Every redaction zone you stage is filled with solid opaque #000000 pixels directly inside the canvas image buffer before pdf-lib packages the flattened bitmaps into a fresh, metadata-scrubbed PDF document.',
      'Because this pipeline runs purely in local browser RAM on files up to 50 MB without external uploads or OCR, confidential client drafts never transit remote queues or temporary cloud storage. ABA Model Rule 1.6(c) requires reasonable efforts to prevent unauthorized disclosure of or access to client information; local rasterization gives legal teams a practical option when vendor uploads are undesirable. Remember that raster flattening intentionally makes affected pages non-searchable images, and LegalBates does not guarantee legal or HIPAA compliance—human verification remains mandatory before filing.',
    ],
    workflowTitle: 'Step-by-Step Legal Workflow for 300-DPI Permanent Redaction',
    workflowSteps: [
      {
        title: 'Load the unredacted source PDF into local memory',
        detail:
          'Drop or select a filing, contract, or discovery exhibit up to 50 MB. Verify the page count in the document stage; zero bytes leave your workstation during parsing.',
      },
      {
        title: 'Confirm the 300-DPI raster output setting',
        detail:
          'Keep the default 300-DPI burn-in resolution so small 8-point footnote typography, tabular borders, and scanned handwritten notes stay crisp for judges and print copies without inflating file size unnecessarily.',
      },
      {
        title: 'Mark every sensitive region across searchable and scanned text',
        detail:
          'Run automated pattern checks for structured identifiers such as SSNs and account numbers, then draw manual bounding boxes over signatures, letterheads, check images, and scanned marginalia.',
      },
      {
        title: 'Export the flattened PDF and purge residual metadata',
        detail:
          'Build the new PDF locally via pdf-lib. Solid black pixels replace redacted regions inside the page bitmap, and standard Document Info fields and XMP catalog metadata are cleared during serialization.',
      },
      {
        title: 'Run an independent post-export verification check',
        detail:
          'Open the downloaded copy in a separate viewer, press Ctrl+A to test copy-paste extraction, run Ctrl+F for redacted terms, and inspect Document Properties (Ctrl+D) before serving or e-filing.',
      },
    ],
    useCasesTitle: 'Real-World Litigation & Privacy Use Cases',
    useCases: [
      {
        title: 'HIPAA Medical Record & Billing De-Identification',
        scenario:
          'A litigation paralegal prepares a 38-page hospital discharge summary and itemized billing packet that mixes typed ICD notes with scanned patient wristband labels.',
        outcome:
          'Manual and pattern-assisted boxes mark patient names, medical record numbers, admission dates, and barcodes before 300-DPI canvas flattening converts every marked page into a flat image with zero surviving text layer.',
      },
      {
        title: 'Federal Court Filing Review Under FRCP Rule 5.2',
        scenario:
          'Before filing a motion exhibit packet containing bank statements and tax schedules on CM/ECF, counsel reviews personal data identifiers governed by Rule 5.2.',
        outcome:
          'Subject to Rule 5.2’s exceptions, the team retains permitted partial data (such as the last four digits of account numbers, birth year, or minor initials) while permanently burning out full account headers and SSNs locally.',
      },
      {
        title: 'Remediation of Prior Cosmetic Black-Box Drafts',
        scenario:
          'Opposing counsel or an internal team circulates a PDF edited with dark highlighter marks or vector rectangles that still expose underlying text on cursor drag.',
        outcome:
          'Re-running the file through LegalBates’s local 300-DPI burn-in replaces the layered page stream with flat raster pixels so hidden characters cannot be selected or copied.',
      },
    ],
    comparisonTitle: 'LegalBates Local 300-DPI Redaction vs. Generic Cloud PDF Sites',
    comparisonRows: [
      {
        criterion: 'Document Custody & Privacy',
        legalBates: 'Processed strictly in local browser RAM; zero uploads or server retention.',
        cloudSites: 'Files uploaded to remote servers subject to vendor storage and sub-processor policies.',
      },
      {
        criterion: 'Redaction Permanence',
        legalBates: 'True 300-DPI HTML5 Canvas raster flattening removes underlying text operators.',
        cloudSites: 'Many free tiers draw removable vector overlays or limit true redaction to paid plans.',
      },
      {
        criterion: 'Metadata & Post-Export Hygiene',
        legalBates: 'Clears standard Document Info and XMP streams during local pdf-lib rebuild.',
        cloudSites: 'Often retains creator software fields, edit timestamps, or platform watermarks.',
      },
    ],
    faqTitle: '300-DPI PDF Redaction FAQ',
    faqs: [
      {
        question: 'Why does LegalBates flatten redacted pages at 300 DPI instead of using black boxes?',
        answer:
          'Overlay black boxes leave the underlying PDF text stream intact, meaning anyone can copy, search, or extract concealed characters. Rendering each page at 300 DPI onto an HTML5 Canvas and burning solid #000000 pixels directly into the bitmap removes the vector text layer completely while preserving print-ready legibility.',
      },
      {
        question: 'Are redacted pages still text-searchable after 300-DPI flattening?',
        answer:
          'No. Raster flattening intentionally turns redacted pages into image-backed PDF pages without an embedded text or OCR layer so no hidden character fragments survive underneath redacted areas. If a court requires searchable unredacted pages, keep unredacted exhibits in a separate vector file.',
      },
      {
        question: 'What is the largest PDF file supported by the 300-DPI browser redactor?',
        answer:
          'LegalBates accepts input PDFs up to 50 MB directly in browser memory. For very long color-scanned packets that approach your device’s RAM limits, splitting the discovery set into smaller sections before flattening improves responsiveness and keeps exported files under court upload caps.',
      },
      {
        question: 'Does running 300-DPI redaction here guarantee HIPAA or FRCP Rule 5.2 compliance?',
        answer:
          'No software tool can guarantee legal or HIPAA compliance on its own. LegalBates supports technical removal of marked text and metadata inside local RAM, but attorneys and compliance reviewers remain responsible for deciding what must be redacted and checking every exported page before release.',
      },
    ],
    relatedLinks: [
      { label: 'Permanent PDF Redaction Guide', route: '/guides/permanent-pdf-redaction-guide' },
      { label: 'Redact Medical Records (18 PHI Checklist)', route: '/tools/redact-medical-records-pdf' },
      { label: 'PDF Metadata & XMP Sanitizer', route: '/sanitize-pdf-metadata' },
    ],
  },

  '/bates-numbering': {
    route: '/bates-numbering',
    eyebrow: 'Vector Discovery Numbering · Local Browser RAM',
    heading: 'Architecture & Practice Guide for Sequential PDF Bates Numbering',
    architectureTitle: 'Technical Architecture Note: Lossless Vector Stamping in Browser Memory',
    architectureParagraphs: [
      'Unlike raster redaction, Bates numbering should never degrade crisp court typography or break Ctrl+F text searchability inside discovery productions. LegalBates loads your PDF directly into browser ArrayBuffer memory via pdf-lib and draws each sequential label as a native vector text operator using embedded PDF standard fonts (Helvetica, Times Roman, or Courier) rather than flattening pages into bitmaps.',
      'Each page’s MediaBox and CropBox coordinates are inspected locally so the 32-point safe margin keeps prefixes, suffixes, and zero-padded counters clear of existing footers, federal CM/ECF filing banners, and page-edge print cutoffs. When you queue multiple PDFs in one batch, the sequence counter persists across file boundaries without server uploads—so document 1 ending at PLTF-000014 automatically starts document 2 at PLTF-000015.',
      'Keeping stamping inside local browser memory aligns well with ABA Model Rule 1.6(c), which calls for reasonable efforts to prevent unauthorized disclosure of or access to client information. Because files up to 50 MB never leave your workstation, litigators can number privileged productions, draft deposition binders, and supplemental disclosures without creating third-party cloud copies, while preserving searchable text and optional production range logs.',
    ],
    workflowTitle: 'Step-by-Step Legal Workflow for Discovery Bates Stamping',
    workflowSteps: [
      {
        title: 'Define a non-overlapping prefix, suffix, and zero-padding width',
        detail:
          'Choose a party-specific prefix such as PLTF- or DEF- and pad numbers to 6 digits (000001) so alphabetical file sorting matches chronological production order across large cases.',
      },
      {
        title: 'Verify starting sequence number against prior productions',
        detail:
          'Check your production log before applying stamps to a supplemental disclosure so you resume cleanly at the next unused integer without creating duplicate page identifiers.',
      },
      {
        title: 'Load single filings or multi-PDF discovery batches locally',
        detail:
          'Drop PDFs up to 50 MB in exact production order. All page counting, font embedding, and sequence checks execute inside your browser tab with zero remote queue delays.',
      },
      {
        title: 'Select safe-margin corner placement and high-contrast ink',
        detail:
          'Preview page 1 to verify your stamp clears court headers, signature lines, and exhibit tabs. Bottom-right placement with a 32-point margin works cleanly on most US Letter pleadings.',
      },
      {
        title: 'Export stamped PDFs and record the exact Bates range',
        detail:
          'Download your sequentially numbered PDFs, keep the companion production range record for your Rule 34 transmittal letter, and test text searchability with Ctrl+F.',
      },
    ],
    useCasesTitle: 'Real-World Discovery & Exhibit Use Cases',
    useCases: [
      {
        title: 'Multi-Volume Federal Rule 34 Production',
        scenario:
          'A litigation team produces twelve PDF contract folders on a tight scheduling-order deadline and must track exact start and end pages for opposing counsel.',
        outcome:
          'Batch processing numbers every page consecutively from PLTF-000001 forward in local memory while preserving searchable vector text across all twelve files.',
      },
      {
        title: 'Protective Order Confidentiality Tier Labeling',
        scenario:
          'Pricing spreadsheets and board minutes produced under a stipulated protective order need both a unique Bates ID and a clear tier designation on every page.',
        outcome:
          'Combining a sequential counter with a suffix such as -CONFIDENTIAL or -AEO applies consistent identification in a single local pass.',
      },
      {
        title: 'Motion Practice & Deposition Exhibit Packets',
        scenario:
          'A solo practitioner prepares witness exhibits for a remote deposition and needs concise page references so counsel and the court reporter stay aligned on the record.',
        outcome:
          'Applying an exhibit-scoped stamp such as EXH-0001 keeps citations unambiguous during questioning without flattening embedded text or hyperlinked bookmarks.',
      },
    ],
    comparisonTitle: 'LegalBates Local Bates Numbering vs. Generic Cloud PDF Sites',
    comparisonRows: [
      {
        criterion: 'File Transmission & Privilege',
        legalBates: 'Zero server uploads; multi-file PDFs stay inside local browser RAM.',
        cloudSites: 'Discovery files uploaded to external servers with varying retention windows.',
      },
      {
        criterion: 'Text Searchability & Output Quality',
        legalBates: 'Lossless vector text stamps keep existing PDF text crisp and Ctrl+F searchable.',
        cloudSites: 'Some online stampers rasterize pages, reducing sharpness or breaking search.',
      },
      {
        criterion: 'Cross-File Continuous Sequencing',
        legalBates: 'Maintains running counters across batches with zero per-page fees or watermarks.',
        cloudSites: 'Often restricts batch numbering or custom prefixes behind paid subscriptions.',
      },
    ],
    faqTitle: 'Sequential Bates Numbering FAQ',
    faqs: [
      {
        question: 'How many zero-padded digits should I use for legal Bates numbering?',
        answer:
          'Six digits (for example, PLTF-000001) cover up to 999,999 pages and remain standard for most commercial and personal-injury matters. Use 7 or 8 digits for multi-party MDLs or regulatory productions expected to exceed one million pages, and 4 digits for small motion exhibit sets.',
      },
      {
        question: 'Does Bates stamping in LegalBates remove searchable text from my PDF?',
        answer:
          'No. LegalBates embeds vector text stamps directly into the PDF content stream via pdf-lib without converting pages into images. Existing searchable text layers, fonts, and embedded vector graphics remain crisp and searchable after stamping.',
      },
      {
        question: 'Should I redact sensitive information before or after applying Bates numbers?',
        answer:
          'Always redact sensitive SSNs, PHI, and financial identifiers first using flattened raster redaction, then apply vector Bates numbers to the final redacted output. That order keeps your Bates stamps crisp and prevents unredacted copies from receiving conflicting production ranges.',
      },
      {
        question: 'Can I continue Bates numbering in a supplemental production next month?',
        answer:
          'Yes. Record the final Bates number from your prior transmittal log (for example, DEF-000412), then enter the next sequential integer (413) as your Start Number with the identical prefix and zero-padding width.',
      },
    ],
    relatedLinks: [
      { label: 'Bates Numbering Best Practices Guide', route: '/guides/bates-numbering-best-practices' },
      { label: 'Bates Production Log CSV Exporter', route: '/bates-production-log' },
      { label: 'Permanent 300-DPI Redaction', route: '/redact-pdf-300dpi' },
    ],
  },

  '/compress-pdf-efiling': {
    route: '/compress-pdf-efiling',
    eyebrow: '10 MB / 25 MB / 50 MB Court Caps · Local Browser RAM',
    heading: 'Shrinking Legal PDFs for Court E-Filing Caps Without Losing Legibility',
    architectureTitle: 'Technical Architecture Note: Controlled DPI Presets & Grayscale Encoding',
    architectureParagraphs: [
      'Court electronic filing portals enforce rigid per-document size ceilings—frequently 10 MB, 25 MB, or 50 MB per uploaded attachment. Color-scanned medical records, high-resolution property photographs, and raster-flattened redaction bundles regularly exceed those thresholds right before a statutory deadline.',
      'LegalBates compresses PDFs entirely in local browser memory using pdfjs-dist and pdf-lib with three explicit DPI/JPEG presets designed around legal readability rather than aggressive lossy shrinking. “Max Compression” renders pages at 100 DPI with JPEG quality 0.55 for oversized scans; “Balanced Court Filing” targets 150 DPI at quality 0.72 for mixed exhibits; and “Archive / Exhibit Quality” retains 200 DPI at quality 0.85 when fine print or diagrams matter. Original page dimensions in PDF points are preserved on rebuild so margins and court headers do not shift.',
      'Toggling grayscale conversion removes unnecessary RGB color channels on black-and-white scans, frequently cutting file size substantially without reducing text contrast. Because every pixel is re-encoded inside volatile browser RAM on files up to 50 MB, sensitive exhibits never pass through third-party compression servers. Note that re-rendering pages to JPEG converts pages to image-based PDFs—so apply OCR or retain a separate searchable copy when a court requires text searchability.',
    ],
    workflowTitle: 'Step-by-Step Legal Workflow for Court Cap Compression',
    workflowSteps: [
      {
        title: 'Select your target court portal upload limit',
        detail:
          'Check your district’s standing order or e-filing portal instructions and select the matching 10 MB, 25 MB, or 50 MB cap checker before compressing.',
      },
      {
        title: 'Start with the Balanced Court Filing preset (150 DPI)',
        detail:
          'For most pleadings, depositions, and contracts, 150 DPI at JPEG quality 0.72 cuts file size sharply while keeping 9-to-12-point serif and sans-serif body text comfortable to read on screen.',
      },
      {
        title: 'Enable grayscale conversion for monochrome scanned records',
        detail:
          'Many office scanners save white paper pages as full-color RGB bitmaps. Turning on grayscale drops redundant color data while keeping ink signatures, stamps, and faint pencil notes legible.',
      },
      {
        title: 'Verify the pass/warning cap indicator before downloading',
        detail:
          'Compare original versus compressed megabytes. If a 200-DPI export remains above the court cap, step down to 150 DPI or 100 DPI—or split the packet into labeled exhibit parts.',
      },
      {
        title: 'Inspect fine print and signatures at 100% zoom',
        detail:
          'Open the compressed PDF and spot-check dense footnotes, financial tables, dates, and notarized seals to confirm every figure remains legible before submitting on CM/ECF or state portals.',
      },
    ],
    useCasesTitle: 'Real-World E-Filing Compression Use Cases',
    useCases: [
      {
        title: 'Clearing Strict 10 MB State Court Motion Attachments',
        scenario:
          'A family-law paralegal tries to upload a 19 MB color-scanned bank statement packet to a state e-filing portal capped at 10 MB per document.',
        outcome:
          'Applying Balanced Court Filing (150 DPI) with grayscale drops the file below the 10 MB ceiling in local memory while preserving clear check amounts and account dates.',
      },
      {
        title: 'Reducing Post-Redaction Rasterized Exhibits for CM/ECF',
        scenario:
          'A 300-DPI permanently redacted medical chronology expands beyond a federal district’s 25 MB attachment limit after vector text becomes high-resolution page bitmaps.',
        outcome:
          'Re-encoding at 150 DPI or 200 DPI shrinks the redacted packet cleanly under 25 MB while keeping every solid black burn-in intact and non-searchable.',
      },
      {
        title: 'Preparing Inspection Photos & Blueprints Under 50 MB',
        scenario:
          'Construction-defect counsel compiles high-resolution site photos into an appendix PDF that exceeds a 50 MB appellate portal cap.',
        outcome:
          'Running the Archive / Exhibit Quality preset (200 DPI, quality 0.85) preserves visual detail on cracks and labels while fitting safely inside the portal limit.',
      },
    ],
    comparisonTitle: 'LegalBates Local PDF Compressor vs. Generic Cloud PDF Sites',
    comparisonRows: [
      {
        criterion: 'Client-File Exposure During Compression',
        legalBates: 'Re-encodes pages strictly inside browser RAM with zero server upload or retention.',
        cloudSites: 'Uploads full unredacted court exhibits to external cloud workers for transcoding.',
      },
      {
        criterion: 'Court Cap Checking & Explicit DPI Control',
        legalBates: 'Selectable 100 / 150 / 200 DPI presets with live 10 / 25 / 50 MB cap check.',
        cloudSites: 'Opaque “Low / Medium / High” sliders that often blur small legal footnotes.',
      },
      {
        criterion: 'Page Dimension & Margin Preservation',
        legalBates: 'Rebuilds PDFs preserving exact original page widths and heights in PDF points.',
        cloudSites: 'May auto-crop margins, rotate landscape exhibits, or insert branding watermarks.',
      },
    ],
    faqTitle: 'Court E-Filing PDF Compression FAQ',
    faqs: [
      {
        question: 'Which compression preset should I use for federal CM/ECF exhibits?',
        answer:
          'Start with Balanced Court Filing (150 DPI, JPEG quality 0.72), which balances readable legal type against compact file sizes. Switch to Archive / Exhibit Quality (200 DPI) for dense tables or photo evidence, or Max Compression (100 DPI) when you must fit a long scan under a 10 MB cap.',
      },
      {
        question: 'Does compressing a PDF here keep searchable text or OCR intact?',
        answer:
          'No. Rendering pages to an offscreen canvas and re-encoding as JPEG creates image-based PDF pages without a searchable text layer. If a local court rule mandates text-searchable filings, compress only scanned exhibits or run your firm’s desktop OCR tool afterward.',
      },
      {
        question: 'When is grayscale conversion better than keeping full color?',
        answer:
          'Use grayscale on black-and-white pleadings, correspondence, invoices, bank records, and medical charts scanned in color by mistake. Keep full color whenever exhibits rely on color-coded charts, highlighted markup, wet-ink blue signatures, or photographic damage evidence.',
      },
      {
        question: 'What if a compressed PDF still exceeds my court’s upload cap?',
        answer:
          'If dropping to 100 DPI and grayscale still leaves the document over the limit, split the filing into clearly labeled sequential parts (for example, Exhibit A – Part 1 of 2 and Part 2 of 2) using the Split Discovery PDF tool rather than compressing text past legibility.',
      },
    ],
    relatedLinks: [
      { label: 'Court E-Filing Compression Limits Guide', route: '/guides/court-efiling-pdf-compression-limits' },
      { label: 'Split Discovery PDF by Range', route: '/split-discovery-pdf' },
      { label: 'Bates Numbering Tool', route: '/bates-numbering' },
    ],
  },

  '/sanitize-pdf-metadata': {
    route: '/sanitize-pdf-metadata',
    eyebrow: 'Document Info, XMP & /PieceInfo Purge · Local Browser RAM',
    heading: 'Why Pre-Filing Metadata Sanitization Prevents Inadvertent Disclosure',
    architectureTitle: 'Technical Architecture Note: Clearing Document Info, XMP XML & Private Dictionaries',
    architectureParagraphs: [
      'A PDF that looks spotless on screen frequently carries two separate layers of hidden history. The first is the classic Document Info dictionary visible under File → Properties (Ctrl+D / Cmd+D), holding /Author, /Title, /Subject, /Keywords, /Creator, /Producer, /CreationDate, and /ModDate. The second—and often missed by basic “strip author” tools—is the root catalog’s embedded Adobe XMP XML packet (/Metadata) alongside private editor state dictionaries (/PieceInfo) written by desktop layout suites.',
      'LegalBates inspects and rewrites those structures directly inside browser RAM using pdf-lib. During sanitization, standard Document Info keys are cleared, the catalog /Metadata XMP stream and /PieceInfo dictionaries are deleted from the document tree, and the PDF is re-serialized into a clean single-trailer file without retaining prior incremental save appendages. Crucially, visible text operators, embedded vector fonts, Bates stamps, and readable margins stay completely sharp and searchable.',
      'Before deleting metadata from responsive discovery evidence, pause to distinguish outgoing drafts from records subject to a litigation hold or FRCP Rule 34 ESI protocol. Stripping author names and internal draft titles from outgoing briefs, settlement proposals, and public filings reduces inadvertent drafting disclosures under ABA Model Rule 1.6(c), whereas altering native metadata on preserved evidence could violate discovery obligations. Confirm scope with counsel before cleaning produced evidence.',
    ],
    workflowTitle: 'Step-by-Step Legal Workflow for PDF Metadata Sanitization',
    workflowSteps: [
      {
        title: 'Verify whether the file is a draft filing or preserved evidence',
        detail:
          'Confirm you are sanitizing an outgoing brief, exhibit copy, settlement draft, or public filing—not altering native ESI subject to a litigation hold or forensic production order.',
      },
      {
        title: 'Load the PDF into local memory and inspect exposed fields',
        detail:
          'Drop a PDF up to 50 MB to inspect live Document Info properties, XMP XML catalog presence, and private editor dictionaries before making changes.',
      },
      {
        title: 'Strip standard Document Info keys and embedded XMP streams',
        detail:
          'Run sanitization locally via pdf-lib to wipe /Author, /Title, /Creator, /Producer, timestamps, Dublin Core XMP packets, and /PieceInfo editor layers in one pass.',
      },
      {
        title: 'Review visible comments, annotations, and attachments separately',
        detail:
          'Because metadata removal preserves visible page content, check the Comments sidebar and Attachments panel in your PDF reader to verify no sticky notes or markup remain.',
      },
      {
        title: 'Spot-check Document Properties on the sanitized download',
        detail:
          'Open the downloaded copy, press Ctrl+D (or Cmd+D), and confirm internal draft titles, employee usernames, and original creation timestamps are cleared while text remains searchable.',
      },
    ],
    useCasesTitle: 'Real-World Legal Metadata Sanitization Use Cases',
    useCases: [
      {
        title: 'Removing Internal Draft Titles Before Opposing Counsel Review',
        scenario:
          'A partner exports a settlement memorandum from Word where the hidden /Title field still reads “Internal Max Settlement Authority v3” and /Author displays a junior associate’s username.',
        outcome:
          'Sanitizing locally clears all Document Info keys and XMP author arrays prior to emailing the PDF, without re-rendering crisp text or hyperlinks.',
      },
      {
        title: 'Cleaning Desktop Layout Metadata on Appellate Briefs',
        scenario:
          'An appellate appendix assembled in desktop layout software embeds Adobe XMP DocumentID/InstanceID tracking GUIDs and /PieceInfo layer state.',
        outcome:
          'Deleting /Metadata and /PieceInfo streams re-serializes a clean PDF object tree ready for court filing while keeping bookmarks and vector typography intact.',
      },
      {
        title: 'Pairing Metadata Scrubbing With Post-Redaction Exports',
        scenario:
          'After redacting an HR investigation report or FOIA response, exported file headers still leak original report generator names or source file paths.',
        outcome:
          'Running a final metadata pass ensures neither hidden Document Info headers nor embedded XML packets undermine the visible redactions.',
      },
    ],
    comparisonTitle: 'LegalBates Local Metadata Sanitizer vs. Generic Cloud PDF Sites',
    comparisonRows: [
      {
        criterion: 'Document Custody Before Filing',
        legalBates: 'Inspects and scrubs PDF headers locally in browser RAM; zero file uploads.',
        cloudSites: 'Requires uploading uncleaned confidential drafts containing hidden author info to servers.',
      },
      {
        criterion: 'Depth of Metadata Cleanup',
        legalBates: 'Clears 8 Document Info keys plus catalog /Metadata XMP and /PieceInfo streams.',
        cloudSites: 'Many free cleaners blank only /Author and /Title while leaving XMP XML intact.',
      },
      {
        criterion: 'Searchable Text & Vector Preservation',
        legalBates: 'Re-serializes cleanly via pdf-lib without flattening fonts or adding watermarks.',
        cloudSites: 'Some services re-print pages as low-resolution images or add platform Producer tags.',
      },
    ],
    faqTitle: 'PDF Metadata Sanitization FAQ',
    faqs: [
      {
        question: 'Does removing PDF metadata flatten my document or break Ctrl+F search?',
        answer:
          'No. Metadata sanitization edits the non-visual Document Info dictionary, XMP XML catalog stream, and /PieceInfo entries while leaving page content streams untouched. Vector fonts, Bates stamps, and searchable text remain intact.',
      },
      {
        question: 'What is the difference between Document Info fields and XMP metadata?',
        answer:
          'Document Info holds the 8 legacy header keys shown in basic viewer properties (/Author, /Title, /Subject, /Keywords, /Creator, /Producer, /CreationDate, /ModDate). XMP (/Metadata) is a richer embedded XML packet that frequently stores duplicate author lists, edit histories, and tracking GUIDs.',
      },
      {
        question: 'Should I strip metadata from every PDF in a Rule 34 discovery production?',
        answer:
          'Not automatically. Removing drafting metadata from outgoing briefs or redacted copies protects confidentiality, but stripping native metadata from responsive evidence subject to a litigation hold or ESI agreement can trigger discovery disputes or sanctions. Confirm with counsel first.',
      },
      {
        question: 'Can clearing PDF metadata replace permanent redaction of sensitive text?',
        answer:
          'No. Metadata removal only clears hidden file properties and XML streams—it never removes visible text, comments printed into the page, or text concealed under cosmetic black boxes. Use 300-DPI flattened redaction to permanently destroy sensitive text on pages.',
      },
    ],
    relatedLinks: [
      { label: 'Legal Risks of Hidden PDF Metadata Guide', route: '/guides/pdf-metadata-risks-legal' },
      { label: 'Permanent 300-DPI PDF Redaction', route: '/redact-pdf-300dpi' },
      { label: 'Client-Side vs. Cloud e-Discovery Guide', route: '/guides/client-side-vs-cloud-ediscovery' },
    ],
  },
};

export function getToolEditorialWordCount(bundle: ToolEditorialBundle): number {
  const parts: string[] = [
    bundle.heading,
    bundle.architectureTitle,
    ...bundle.architectureParagraphs,
    bundle.workflowTitle,
    ...bundle.workflowSteps.flatMap((s) => [s.title, s.detail]),
    bundle.useCasesTitle,
    ...bundle.useCases.flatMap((u) => [u.title, u.scenario, u.outcome]),
    bundle.comparisonTitle,
    ...bundle.comparisonRows.flatMap((r) => [r.criterion, r.legalBates, r.cloudSites]),
    bundle.faqTitle,
    ...bundle.faqs.flatMap((f) => [f.question, f.answer]),
  ];
  return parts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
