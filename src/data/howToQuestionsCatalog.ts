/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Structured catalog of 31 practitioner "how-to" questions for legal PDF workflows
 * (Bates numbering, permanent 300-DPI redaction, metadata security, and court exhibit filing).
 */

export type HowToQuestionCategory =
  | 'Bates Numbering'
  | 'Permanent Redaction'
  | 'Metadata & Security'
  | 'Court Exhibits & Filing';

export interface LegalPdfHowToQuestion {
  id: string;
  number: number;
  category: HowToQuestionCategory;
  question: string;
  shortAnswer: string;
  steps: string[];
  toolRoute: string;
  toolLabel: string;
  toolTitle: string;
}

export const HOW_TO_QUESTION_CATEGORIES: HowToQuestionCategory[] = [
  'Bates Numbering',
  'Permanent Redaction',
  'Metadata & Security',
  'Court Exhibits & Filing',
];

export const HOW_TO_QUESTIONS_CATALOG: LegalPdfHowToQuestion[] = [
  // Category 1: Bates Numbering (1 - 8)
  {
    id: 'how-to-bates-stamp-pdf-without-uploading',
    number: 1,
    category: 'Bates Numbering',
    question: 'How do I Bates stamp a PDF without uploading confidential client files?',
    shortAnswer:
      'Use a client-side browser stamper powered by pdf-lib that reads your PDF into local browser RAM, embeds sequential vector numbers on each page, and writes the output locally with 0 bytes uploaded.',
    steps: [
      'Open /bates-stamp-pdf and drop your PDF (up to 50 MB) directly from your workstation.',
      'Configure your party prefix (e.g., PLTF- or EXH-), start index, zero-padding (3–8 digits), and corner margin.',
      'Verify page placement in the live preview and click Export Stamped PDF offline in your browser.',
    ],
    toolRoute: '/bates-stamp-pdf',
    toolLabel: 'Open Bates Stamp PDF Tool',
    toolTitle: 'Bates Stamp PDF Tool',
  },
  {
    id: 'how-to-choose-bates-prefix-and-padding',
    number: 2,
    category: 'Bates Numbering',
    question: 'How do I format Bates prefixes and zero-padding for litigation discovery?',
    shortAnswer:
      'Use an uppercase party or exhibit identifier followed by a hyphen and 6 to 8 zero-padded digits (such as PLTF-000001 or PROD-0000001) so alphabetical e-discovery indexes sort pages chronologically.',
    steps: [
      'Pick a short uppercase prefix identifying the producing party (PLTF-, DEF-, JONES-).',
      'Select 4 digits for single court exhibits (EXH-0001) or 6–7 digits for multi-volume productions.',
      'Avoid variable-width numbering like PLTF-1 so PLTF-000002 always sorts before PLTF-000010.',
    ],
    toolRoute: '/bates-numbering',
    toolLabel: 'Open Free Bates Numbering Tool',
    toolTitle: 'Free Bates Numbering Tool',
  },
  {
    id: 'how-to-bates-number-multiple-pdfs-continuously',
    number: 3,
    category: 'Bates Numbering',
    question: 'How do I apply continuous Bates numbers across multiple PDF files?',
    shortAnswer:
      'Enable Multi-File Batch Sequence so the ending Bates number of file 1 automatically carries forward as the starting number for file 2, generating a Chain-of-Custody range log.',
    steps: [
      'Open /discovery-productions or toggle Batch Mode inside the Bates Stamping workspace.',
      'Queue your production PDFs in exact production order using drag-and-drop reordering.',
      'Export the stamped batch along with the automated Chain-of-Custody Bates Production Certificate PDF.',
    ],
    toolRoute: '/discovery-productions',
    toolLabel: 'Open Discovery Productions Workflow',
    toolTitle: 'Discovery Productions',
  },
  {
    id: 'how-to-avoid-cmecf-header-overlap',
    number: 4,
    category: 'Bates Numbering',
    question: 'How do I prevent Bates numbers from colliding with CM/ECF filing headers?',
    shortAnswer:
      'Place court exhibit Bates stamps in the bottom-right corner with at least a 32pt–36pt safe margin so top-of-page federal PACER/CM/ECF headers never overwrite your stamp.',
    steps: [
      'Switch the anchor alignment to bottom-right inside /bates-stamp-court-exhibits.',
      'Set the safe margin offset to 32pt or higher and add an optional white-backing pill if scanned footers exist.',
      'If edges are tight on mixed scans, normalize page margins to US Letter first.',
    ],
    toolRoute: '/bates-stamp-court-exhibits',
    toolLabel: 'Open Court Exhibits Preset',
    toolTitle: 'Bates Stamp Court Exhibits',
  },
  {
    id: 'how-to-add-bates-numbers-without-adobe-pro',
    number: 5,
    category: 'Bates Numbering',
    question: 'How do I add Bates numbers to a PDF without Adobe Acrobat Pro?',
    shortAnswer:
      'Launch LegalBates in Chrome, Safari, Edge, or Firefox on Mac, Windows, Linux, or Chromebook to stamp sequential Type 1 vector Bates numbers free with no subscription or desktop install.',
    steps: [
      'Navigate to /bates-numbering in any modern browser—no Adobe ID or signup required.',
      'Select your custom prefix, Times-Roman or Helvetica font size, and bottom-right corner.',
      'Download your Bates-numbered PDF with searchable text layers preserved.',
    ],
    toolRoute: '/bates-numbering',
    toolLabel: 'Use Free Acrobat Alternative',
    toolTitle: 'Free Bates Numbering Tool',
  },
  {
    id: 'how-to-add-confidential-suffix-to-bates-stamp',
    number: 6,
    category: 'Bates Numbering',
    question: 'How do I pair Bates numbers with CONFIDENTIAL or AEO protective order legends?',
    shortAnswer:
      'Put sequential Bates numbers in the bottom-right margin and add an independent bottom-left or top-center CONFIDENTIAL or ATTORNEYS’ EYES ONLY legend via Privilege Watermarks.',
    steps: [
      'Apply sequential bottom-right Bates numbering (e.g., DEF-000001) on your production set.',
      'Open /privilege-watermark-pdf to place CONFIDENTIAL or Attorneys’ Eyes Only in the bottom-left zone.',
      'Inspect the combined preview to guarantee zero text collision between stamps.',
    ],
    toolRoute: '/privilege-watermark-pdf',
    toolLabel: 'Open Privilege Watermark Tool',
    toolTitle: 'Privilege Watermark PDF',
  },
  {
    id: 'how-to-split-pdf-by-bates-range',
    number: 7,
    category: 'Bates Numbering',
    question: 'How do I split a large Bates-stamped production PDF into individual exhibits?',
    shortAnswer:
      'Use a client-side Bates production splitter to detect page intervals or PDF outline bookmarks and export separate files named cleanly after their Bates start-to-end range.',
    steps: [
      'Drop your combined production PDF into /split-discovery-pdf locally in your browser.',
      'Split by detected bookmarks, fixed page intervals, or custom Bates page ranges.',
      'Download cleanly separated exhibit PDFs under court CM/ECF attachment size limits.',
    ],
    toolRoute: '/split-discovery-pdf',
    toolLabel: 'Open Split Discovery PDF Tool',
    toolTitle: 'Split Discovery PDF',
  },
  {
    id: 'how-to-fix-bates-stamp-on-rotated-scans',
    number: 8,
    category: 'Bates Numbering',
    question: 'How do I keep Bates stamps upright on mixed portrait and landscape PDF scans?',
    shortAnswer:
      'Normalize mixed-dimension scans onto uniform US Letter sheets with extra margin clearance before stamping so landscape spreadsheets and tall receipts display uniform bottom-right Bates coordinates.',
    steps: [
      'Open /normalize-pdf-margins and load your mixed-orientation exhibit PDF.',
      'Scale and center every page onto 612 × 792 pt US Letter with 32pt–36pt margin padding.',
      'Pass the normalized PDF straight into /bates-stamp-pdf for uniform placement.',
    ],
    toolRoute: '/normalize-pdf-margins',
    toolLabel: 'Normalize PDF Margins First',
    toolTitle: 'Normalize PDF Margins',
  },

  // Category 2: Permanent Redaction (9 - 16)
  {
    id: 'how-to-permanently-redact-pdf-text',
    number: 9,
    category: 'Permanent Redaction',
    question: 'How do I permanently redact PDF text so it cannot be copied or searched?',
    shortAnswer:
      'Never draw black annotation rectangles over vector text; render redacted pages to high-DPI HTML5 Canvas bitmaps, burn solid #000000 pixels over sensitive regions, and discard the underlying text stream.',
    steps: [
      'Open /redact-pdf and stage redaction boxes over sensitive words, digits, or paragraphs.',
      'Click Apply Permanent Redaction to raster-flatten redacted pages at 300 DPI.',
      'Verify with Ctrl+A and Ctrl+F that 0 redacted characters remain selectable or searchable.',
    ],
    toolRoute: '/redact-pdf',
    toolLabel: 'Open 300-DPI Permanent Redactor',
    toolTitle: 'Redact PDF Client-Side',
  },
  {
    id: 'how-to-redact-ssn-under-frcp-5-2',
    number: 10,
    category: 'Permanent Redaction',
    question: 'How do I redact Social Security numbers from court filings under FRCP Rule 5.2?',
    shortAnswer:
      'Run automated SSN and taxpayer ID regex detection inside a zero-upload FRCP 5.2 redaction workspace, verify birthdates and minor names visually, and flatten the output to destroy hidden digits.',
    steps: [
      'Launch /redact-ssn-pii-pdf with FRCP 5.2 regex detection pre-enabled.',
      'Click Scan Document to stage all 9-digit SSNs, emails, and telephone numbers automatically.',
      'Draw manual blackout boxes over minor children’s names or birthdates, then flatten and export.',
    ],
    toolRoute: '/redact-ssn-pii-pdf',
    toolLabel: 'Open FRCP 5.2 SSN Redactor',
    toolTitle: 'Redact SSN and PII PDF Tool',
  },
  {
    id: 'how-to-redact-medical-records-hipaa',
    number: 11,
    category: 'Permanent Redaction',
    question: 'How do I redact medical records for HIPAA Safe Harbor compliance without a cloud BAA?',
    shortAnswer:
      'Process electronic Protected Health Information strictly offline inside local browser RAM so 0 bytes of patient data leave your workstation, combining 18-identifier scanning with manual chart review.',
    steps: [
      'Load your clinical PDF into /hipaa-compliant-pdf-redaction or /tools/redact-medical-records-pdf.',
      'Run automated Safe Harbor scanning for MRNs, DOBs, patient names, and beneficiary IDs.',
      'Manually box out fax headers, barcodes, and handwritten signatures before flattening at 300 DPI.',
    ],
    toolRoute: '/hipaa-compliant-pdf-redaction',
    toolLabel: 'Open HIPAA Safe Harbor Preset',
    toolTitle: 'HIPAA Compliant PDF Redaction',
  },
  {
    id: 'how-to-redact-bank-accounts-and-ibans',
    number: 12,
    category: 'Permanent Redaction',
    question: 'How do I redact bank account numbers, routing codes, and IBANs in discovery PDFs?',
    shortAnswer:
      'Use automated financial regex detection targeting ABA routing numbers, IBANs, SWIFT/BIC codes, and card numbers, then raster-flatten statements so ledger totals stay readable while account digits vanish.',
    steps: [
      'Open /financial-redaction and drop bank statements, wire logs, or tax schedules locally.',
      'Review staged financial matches and draw manual boxes over account headers.',
      'Export the raster-flattened PDF and test Ctrl+F for the masked account digits.',
    ],
    toolRoute: '/financial-redaction',
    toolLabel: 'Open Financial Redaction Preset',
    toolTitle: 'Financial Redaction Workflow',
  },
  {
    id: 'how-to-check-if-pdf-redacted-properly',
    number: 13,
    category: 'Permanent Redaction',
    question: 'How do I verify whether a PDF is permanently redacted before filing with the court?',
    shortAnswer:
      'Run the 4-part verification audit: Ctrl+A copy-paste into plain text, Ctrl+F keyword search for hidden strings, Document Properties inspection, and annotation/layer review.',
    steps: [
      'Press Ctrl+A (Cmd+A) and paste into Notepad—any pasted SSN means the redaction failed.',
      'Run Ctrl+F (Cmd+F) for exact redacted names, MRNs, or account numbers to confirm 0 matches.',
      'Follow the complete verification checklist in /guides/how-to-check-if-pdf-is-properly-redacted.',
    ],
    toolRoute: '/guides/how-to-check-if-pdf-is-properly-redacted',
    toolLabel: 'Read Verification Checklist Guide',
    toolTitle: 'How to Verify PDF Redaction',
  },
  {
    id: 'how-to-redact-scanned-pdf-without-ocr',
    number: 14,
    category: 'Permanent Redaction',
    question: 'How do I redact handwritten notes and scanned fax pages that lack searchable text?',
    shortAnswer:
      'Drag manual opaque blackout boxes directly across the rendered PDF page canvas over handwritten signatures, fax banners, and margin stamps, then flatten pages at 300 DPI.',
    steps: [
      'Open /redact-text-in-pdf or /redact-pdf and scroll through every scanned page thumbnail.',
      'Click and drag directly over signatures, stamps, or handwritten clinical text on the canvas.',
      'Preview the flattened result and export a single clean image-backed PDF.',
    ],
    toolRoute: '/redact-text-in-pdf',
    toolLabel: 'Open Manual & Regex Redactor',
    toolTitle: 'Redact Text in PDF',
  },
  {
    id: 'how-to-prevent-blur-filter-unredaction',
    number: 15,
    category: 'Permanent Redaction',
    question: 'How do I fix a PDF redacted with reversible blur filters or Preview shapes?',
    shortAnswer:
      'Re-process the file through a destructive 300-DPI canvas rasterizer to overwrite the pixel buffer and strip removable /Annots annotation layers and residual text operators.',
    steps: [
      'Load the previously annotated PDF into /redact-pdf (even if black boxes already look visible).',
      'Draw confirmed opaque LegalBates redaction zones over any exposed or box-covered text.',
      'Apply Permanent Redaction to flatten the PDF and destroy hidden underlying text.',
    ],
    toolRoute: '/redact-pdf',
    toolLabel: 'Re-Flatten Unsafe Redactions',
    toolTitle: 'Redact PDF Client-Side',
  },
  {
    id: 'how-to-redact-pdf-completely-offline',
    number: 16,
    category: 'Permanent Redaction',
    question: 'How do I redact confidential legal PDFs offline with zero internet access?',
    shortAnswer:
      'Because LegalBates caches its PWA assets locally and runs regex matching and HTML5 Canvas flattening in local JavaScript, you can disconnect Wi-Fi after page load and redact offline.',
    steps: [
      'Load /tools/redact-medical-records-pdf or /redact-pdf in your browser.',
      'Disconnect Wi-Fi or turn on Airplane Mode (optional verification step).',
      'Drop confidential PDFs, stage redactions, flatten at 300 DPI, and save locally.',
    ],
    toolRoute: '/tools/redact-medical-records-pdf',
    toolLabel: 'Open Offline Redaction Tool',
    toolTitle: 'HIPAA Medical Records Redaction',
  },

  // Category 3: Metadata & Security (17 - 23)
  {
    id: 'how-to-remove-pdf-metadata-before-filing',
    number: 17,
    category: 'Metadata & Security',
    question: 'How do I strip hidden author and XMP metadata from a PDF before e-filing?',
    shortAnswer:
      'Run a client-side forensic metadata sanitizer to clear both the legacy Document Info dictionary and the embedded Adobe XMP XML /Metadata catalog stream before uploading to PACER or CM/ECF.',
    steps: [
      'Open /sanitize-pdf-metadata or /remove-pdf-metadata-before-filing.',
      'Inspect the live metadata table showing exposed Author, Creator, Producer, dates, and XMP streams.',
      'Export the sanitized PDF and confirm every metadata field reads empty in the post-export audit.',
    ],
    toolRoute: '/sanitize-pdf-metadata',
    toolLabel: 'Open Forensic Metadata Sanitizer',
    toolTitle: 'Sanitize PDF Metadata',
  },
  {
    id: 'how-to-clear-pdf-author-creator-quickly',
    number: 18,
    category: 'Metadata & Security',
    question: 'How do I quickly clear Author, Title, Creator, and Producer properties from a PDF?',
    shortAnswer:
      'Use /strip-pdf-metadata to wipe all 8 standard Document Info keys visible in Ctrl+D Properties locally without rasterizing fonts or breaking clickable brief bookmarks.',
    steps: [
      'Drop your finalized brief or contract PDF into /strip-pdf-metadata.',
      'Review the 8 Document Info properties currently embedded by Word or Acrobat.',
      'Click Strip & Download Sanitized PDF while preserving vector text and bookmarks.',
    ],
    toolRoute: '/strip-pdf-metadata',
    toolLabel: 'Strip Document Info Keys',
    toolTitle: 'Strip PDF Metadata',
  },
  {
    id: 'how-to-strip-exif-gps-from-evidence-photos',
    number: 19,
    category: 'Metadata & Security',
    question: 'How do I remove GPS coordinates and camera EXIF tags from evidence photographs?',
    shortAnswer:
      'Draw evidence JPEGs and PNGs onto a local HTML5 Canvas to discard APP1/EXIF GPS and device serial segments completely, then assemble them into a captioned US Letter PDF exhibit.',
    steps: [
      'Open /evidence-photo-prep and upload smartphone accident or inspection photos locally.',
      'Add clean exhibit captions (e.g., Exhibit 1A — Intersection Photo) in the workspace.',
      'Export a GPS-scrubbed, court-ready US Letter PDF exhibit with 0 EXIF bytes remaining.',
    ],
    toolRoute: '/evidence-photo-prep',
    toolLabel: 'Open Evidence Photo Prep Tool',
    toolTitle: 'Evidence Photo Prep Tool',
  },
  {
    id: 'how-to-preserve-bookmarks-when-stripping-metadata',
    number: 20,
    category: 'Metadata & Security',
    question: 'How do I scrub PDF metadata without losing clickable bookmarks or searchable OCR text?',
    shortAnswer:
      'Use non-destructive pdf-lib catalog cleaning instead of "Print to PDF," which deletes only /Info, XMP /Metadata, and /PieceInfo while leaving page streams, OCR layers, and outline bookmarks intact.',
    steps: [
      'Load your appellate brief or exhibit binder into /remove-pdf-metadata-before-filing.',
      'Confirm XMP and Document Info sanitization are toggled on.',
      'Verify in your viewer afterward that bookmarks and Ctrl+F search still function normally.',
    ],
    toolRoute: '/remove-pdf-metadata-before-filing',
    toolLabel: 'Sanitize Without Losing Text',
    toolTitle: 'Remove PDF Metadata Before Filing',
  },
  {
    id: 'how-to-fix-malformed-pdf-structure-error',
    number: 21,
    category: 'Metadata & Security',
    question: 'How do I fix a "Malformed PDF structure" or corrupted xref table rejection on CM/ECF?',
    shortAnswer:
      'Re-serialize surviving page nodes locally using pdf-lib to rebuild a single clean cross-reference (xref) table, strip broken /PieceInfo packets, and write a valid terminating %%EOF trailer.',
    steps: [
      'Follow the diagnostic checklist in /guides/malformed-pdf-structure.',
      'Drop the rejected PDF into /sanitize-pdf-metadata to strip corrupt trailers and /PieceInfo.',
      'Standardize page boxes if needed via /normalize-pdf-margins and re-test in CM/ECF.',
    ],
    toolRoute: '/guides/malformed-pdf-structure',
    toolLabel: 'Read Malformed PDF Repair Guide',
    toolTitle: 'Malformed PDF Structure Repair Guide',
  },
  {
    id: 'how-to-prove-zero-upload-privacy-to-it',
    number: 22,
    category: 'Metadata & Security',
    question: 'How can law firm IT teams verify zero document bytes are uploaded to external servers?',
    shortAnswer:
      'Open Chrome DevTools Network tab (or disconnect Wi-Fi completely after initial page load) while stamping, redacting, or sanitizing a test PDF to observe 0 outbound file transfer requests.',
    steps: [
      'Open any LegalBates tool and press F12 -> Network tab (filter by Fetch/XHR).',
      'Process a sample confidential PDF through Bates stamping or 300-DPI redaction.',
      'Review Privacy Policy (/privacy) and observe 0 KB transmitted off your workstation.',
    ],
    toolRoute: '/privacy',
    toolLabel: 'Review Zero-Upload Privacy Policy',
    toolTitle: 'Privacy Policy',
  },
  {
    id: 'how-to-avoid-cloud-pdf-ethics-risks',
    number: 23,
    category: 'Metadata & Security',
    question: 'How do attorneys avoid ABA Model Rule 1.6 confidentiality risks when editing PDFs?',
    shortAnswer:
      'Replace remote-upload consumer PDF converters with client-side browser software or firm-approved local tools so unredacted client files never touch third-party multi-tenant servers.',
    steps: [
      'Audit which web PDF tools upload files—see our Smallpdf, Sejda & iLovePDF comparisons.',
      'Use /compare/legalbates-vs-smallpdf-sejda or /compare/legalbates-vs-ilovepdf for firm policy review.',
      'Standardize legal support staff on client-side browser workflows for sensitive exhibits.',
    ],
    toolRoute: '/compare/legalbates-vs-ilovepdf',
    toolLabel: 'Compare Local vs Cloud Privacy',
    toolTitle: 'LegalBates vs iLovePDF Cloud Upload Risks',
  },

  // Category 4: Court Exhibits & Filing (24 - 31)
  {
    id: 'how-to-add-digital-exhibit-stickers',
    number: 24,
    category: 'Court Exhibits & Filing',
    question: 'How do I add digital Exhibit A / Exhibit 1 stickers to a PDF for depositions or motions?',
    shortAnswer:
      'Use a digital court exhibit sticker tool pre-configured with EXHIBIT-A-0001 top-right or bottom-right Times-Roman stamps so you never need to print, stick physical labels, and re-scan.',
    steps: [
      'Open /exhibit-sticker-pdf and upload your deposition or declaration exhibit PDF.',
      'Customize the prefix (e.g., EXHIBIT A- or DEF EXH 01-) and select corner placement.',
      'Preview margin clearance and export a crisp, watermark-free court PDF.',
    ],
    toolRoute: '/exhibit-sticker-pdf',
    toolLabel: 'Open Exhibit Sticker Tool',
    toolTitle: 'Exhibit Sticker PDF Tool',
  },
  {
    id: 'how-to-merge-exhibits-with-slip-sheets',
    number: 25,
    category: 'Court Exhibits & Filing',
    question: 'How do I merge multiple court exhibits with US Letter divider slip-sheets and bookmarks?',
    shortAnswer:
      'Combine your exhibit PDFs in order using a client-side exhibit merger that automatically inserts centered US Letter slip-sheets, builds an Exhibit Index cover page, and embeds clickable PDF bookmarks.',
    steps: [
      'Open /merge-court-exhibits and add your separate exhibit PDFs in filing sequence.',
      'Select Exhibit A/B/C or Exhibit 1/2/3 divider slip-sheets and enable the Exhibit Index cover sheet.',
      'Export the unified binder PDF with clickable Outlines and clean XMP metadata.',
    ],
    toolRoute: '/merge-court-exhibits',
    toolLabel: 'Open Court Exhibit Merger',
    toolTitle: 'Merge Court Exhibits',
  },
  {
    id: 'how-to-resize-mixed-scans-to-us-letter',
    number: 26,
    category: 'Court Exhibits & Filing',
    question: 'How do I resize A4, legal-size, and phone receipt scans into uniform US Letter PDFs?',
    shortAnswer:
      'Run mixed-dimension PDFs through a local page-size normalizer that proportionally scales content onto standardized 8.5 × 11 inch (612 × 792 pt) pages without clipping text.',
    steps: [
      'Open /normalize-pdf-margins and load your multi-size exhibit or medical bill PDF.',
      'Choose US Letter (8.5 × 11 in) and specify safe margin padding (e.g., 32pt–36pt).',
      'Download the uniform PDF ready for clean Bates numbering and CM/ECF filing.',
    ],
    toolRoute: '/normalize-pdf-margins',
    toolLabel: 'Open Margin Normalizer Tool',
    toolTitle: 'Normalize PDF Margins',
  },
  {
    id: 'how-to-stamp-attorney-client-privilege-banners',
    number: 27,
    category: 'Court Exhibits & Filing',
    question: 'How do I stamp CONFIDENTIAL or ATTORNEY-CLIENT PRIVILEGED banners onto PDFs?',
    shortAnswer:
      'Apply non-destructive bottom-left or diagonal confidentiality stamps across every page locally via /privilege-watermark-pdf or pre-configured /confidential-stamps.',
    steps: [
      'Launch /privilege-watermark-pdf (or /confidential-stamps for bottom-center Courier 14pt).',
      'Select Attorney-Client Privileged, Work Product, Confidential, or Attorneys’ Eyes Only.',
      'Verify readability in the preview canvas and export locally.',
    ],
    toolRoute: '/privilege-watermark-pdf',
    toolLabel: 'Open Privilege Watermark Tool',
    toolTitle: 'Privilege Watermark PDF',
  },
  {
    id: 'how-to-split-oversized-pdf-for-cmecf-upload',
    number: 28,
    category: 'Court Exhibits & Filing',
    question: 'How do I split an oversized exhibit packet to stay under a court’s 10 MB or 35 MB CM/ECF limit?',
    shortAnswer:
      'Break a large compiled appendix or discovery production into smaller sequential volumes by page range or bookmark boundaries locally without re-compressing or degrading image clarity.',
    steps: [
      'Drop your oversized PDF binder into /split-discovery-pdf.',
      'Split into Part 1 / Part 2 page intervals or split automatically at exhibit bookmark boundaries.',
      'Check each downloaded volume file size before uploading to PACER/CM/ECF.',
    ],
    toolRoute: '/split-discovery-pdf',
    toolLabel: 'Split Oversized Filing PDF',
    toolTitle: 'Split Discovery PDF',
  },
  {
    id: 'how-to-prepare-court-exhibits-step-by-step',
    number: 29,
    category: 'Court Exhibits & Filing',
    question: 'How do I order redaction, margin normalization, exhibit merging, and Bates stamping?',
    shortAnswer:
      'Always (1) redact SSNs/PHI permanently first, (2) normalize mixed page sizes to US Letter, (3) merge exhibits with slip-sheets, and (4) apply continuous Bates numbering and metadata scrubbing last.',
    steps: [
      'Redact sensitive PII/PHI first via /redact-pdf (pages flatten at 300 DPI).',
      'Normalize margins (/normalize-pdf-margins) and merge dividers (/merge-court-exhibits).',
      'Apply final sequential Bates numbers and scrub metadata via /bates-stamp-pdf.',
    ],
    toolRoute: '/bates-stamp-pdf',
    toolLabel: 'Start Ordered Filing Workflow',
    toolTitle: 'Bates Stamp PDF Tool',
  },
  {
    id: 'how-to-preserve-searchable-text-after-bates-stamping',
    number: 30,
    category: 'Court Exhibits & Filing',
    question: 'How do I make sure Bates-stamped PDFs remain text-searchable for court e-filing rules?',
    shortAnswer:
      'Use vector Type 1 stamping via pdf-lib (never rasterize unredacted files), which preserves every underlying OCR text layer, hyperlink, and PDF bookmark intact for court portals.',
    steps: [
      'Stamp unredacted briefs and exhibits in /bates-stamp-pdf or /exhibit-sticker-pdf.',
      'Avoid running pages through image-only converters unless applying 300-DPI redactions.',
      'Press Ctrl+F on the exported PDF to verify both body text and Bates numbers are searchable.',
    ],
    toolRoute: '/court-exhibits',
    toolLabel: 'Open Court Exhibits Workflow',
    toolTitle: 'Court Exhibits Preparation',
  },
  {
    id: 'how-to-compare-free-legal-pdf-tools',
    number: 31,
    category: 'Court Exhibits & Filing',
    question: 'How do I choose between LegalBates, Adobe Acrobat Pro, Foxit, Smallpdf, and Everlaw?',
    shortAnswer:
      'Match your matter volume and security posture: use client-side browser tools for fast zero-upload Bates stamping and FRCP 5.2 redaction, desktop Pro suites for inline PDF prose editing, and cloud e-discovery for multi-terabyte email collections.',
    steps: [
      'Inspect the 7-platform matrix at /compare/all-tools across upload risk, cost, and redaction permanence.',
      'Review head-to-head breakdowns such as /compare/legalbates-vs-adobe-acrobat or /compare/legalbates-vs-logikcull-everlaw.',
      'Standardize solo and small-firm exhibit preparation on zero-upload browser execution.',
    ],
    toolRoute: '/compare/all-tools',
    toolLabel: 'View 7-Platform Comparison Matrix',
    toolTitle: 'Compare All PDF Competitors Matrix',
  },
  {
    id: 'is-bates-numbering-required-for-all-legal-documents',
    number: 32,
    category: 'Bates Numbering',
    question: 'Is Bates numbering required for all legal documents or only litigation discovery?',
    shortAnswer:
      'No—routine contracts, wills, and internal memos do not require Bates numbers. Bates stamping is used primarily for litigation discovery productions (FRCP Rule 34), multi-page court exhibits, regulatory subpoenas, and deposition binders where parties must cite exact page IDs.',
    steps: [
      'Check your case scheduling order, ESI protocol, or subpoena instructions for mandatory prefix and padding rules.',
      'Use /bates-stamp-pdf for discovery sets and /court-exhibits for motion or trial exhibit attachments.',
      'Skip Bates numbering on standalone transactional agreements unless a closing binder index specifically calls for it.',
    ],
    toolRoute: '/guides/bates-numbering-best-practices',
    toolLabel: 'Read Bates Numbering Rules',
    toolTitle: 'Bates Numbering Guide',
  },
  {
    id: 'how-long-does-bates-numbering-take-for-large-sets',
    number: 33,
    category: 'Bates Numbering',
    question: 'How long does Bates numbering take for large multi-file document sets?',
    shortAnswer:
      'Vector Bates stamping in a modern desktop browser typically stamps hundreds of pages in a few seconds because pdf-lib writes lightweight text operators without re-rendering page images. Processing time scales mainly with total file size (up to 50 MB per PDF) and local workstation RAM.',
    steps: [
      'Queue related exhibits in filing order inside /discovery-productions for continuous multi-file numbering.',
      'Keep unredacted PDFs in vector mode so stamping stays fast and text remains searchable.',
      'For multi-gigabyte productions exceeding thousands of files, plan batch runs in desktop Acrobat Pro or a dedicated e-discovery platform.',
    ],
    toolRoute: '/discovery-productions',
    toolLabel: 'Open Discovery Batch Preset',
    toolTitle: 'Discovery Productions',
  },
  {
    id: 'what-happens-if-you-dont-redact-a-pdf-properly',
    number: 34,
    category: 'Permanent Redaction',
    question: 'What happens if a PDF is not redacted properly before court filing or public release?',
    shortAnswer:
      'Reversible black rectangles and highlighter overlays leave underlying SSNs, bank numbers, medical PHI, or privileged strategy text selectable via Ctrl+A and indexed in public dockets—risking court sanctions under FRCP Rule 5.2, HIPAA breach notifications, or waiver of privilege.',
    steps: [
      'Always use 300-DPI raster burn-in via /redact-pdf rather than drawing opaque shapes or highlights.',
      'Run the 4-part pre-sharing audit at /guides/how-to-check-if-pdf-is-properly-redacted (Ctrl+A, Ctrl+F, metadata, and annotations).',
      'If an improperly redacted document was already filed, contact the court clerk immediately to request emergency sealing and file a corrected replacement.',
    ],
    toolRoute: '/guides/how-to-check-if-pdf-is-properly-redacted',
    toolLabel: 'Run Pre-Sharing Redaction Audit',
    toolTitle: 'How to Verify PDF Redaction',
  },
  {
    id: 'can-you-remove-bates-numbers-from-a-pdf',
    number: 35,
    category: 'Bates Numbering',
    question: 'Can you remove Bates numbers from a PDF or fix a wrong Bates prefix?',
    shortAnswer:
      'Only Adobe Acrobat’s own tagged pagination artifacts can be removed automatically; standard vector stamps and scanned Bates numbers cannot be cleanly undone. Never erase opposing counsel’s Bates numbers—for unproduced internal drafts, always re-stamp from untouched source originals.',
    steps: [
      'Archive a read-only master copy of raw exhibits before running any Bates batch.',
      'If an internal draft has a prefix typo, re-run /bates-stamp-pdf on the clean original files after verifying the page-1 preview.',
      'To add exhibit numbers onto opposing counsel’s Bates-stamped PDF, place EXHIBIT-A-0001 in an open top-right corner via /court-exhibits.',
    ],
    toolRoute: '/guides/can-you-remove-bates-numbers-from-pdf',
    toolLabel: 'Read Bates Removal Guide',
    toolTitle: 'Can You Remove Bates Numbers from a PDF Guide',
  },
  {
    id: 'how-to-remove-comments-and-tracked-changes-from-pdf',
    number: 36,
    category: 'Metadata & Security',
    question: 'How do I remove hidden comments, sticky notes, and Word tracked changes from a PDF?',
    shortAnswer:
      'Accept all changes and delete all comments in Word before saving as PDF—hiding markup does not delete it. Then scrub remaining Document Info, XMP /Metadata, and /PieceInfo streams locally via /sanitize-pdf-metadata and verify the Comments sidebar is empty.',
    steps: [
      'In Word or Google Docs, accept/reject every tracked change, turn off Track Changes, and delete all comments before exporting.',
      'Drop the exported PDF into /sanitize-pdf-metadata to inspect and strip Author, Creator, XMP XML, and /PieceInfo streams locally.',
      'Open the output and confirm zero entries appear in the Annotations/Comments pane and Document Properties (Ctrl+D).',
    ],
    toolRoute: '/guides/remove-comments-and-tracked-changes-from-pdf',
    toolLabel: 'Read Comments & Tracked Changes Guide',
    toolTitle: 'Remove Comments and Tracked Changes from PDF Guide',
  },
];
