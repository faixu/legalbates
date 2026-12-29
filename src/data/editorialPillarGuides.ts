/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Four distinct, original 700–900 word Nordic Editorial pillar guides completing
 * the 5-guide /guides editorial cluster alongside /guides/bates-numbering-best-practices:
 * 1. /guides/permanent-pdf-redaction-guide
 * 2. /guides/client-side-vs-cloud-ediscovery
 * 3. /guides/pdf-metadata-risks-legal
 * 4. /guides/court-efiling-pdf-compression-limits
 */

import type { GuideArticleDefinition, GuideWorkflowLinkPath } from './seoRoutesRegistry';

export const EDITORIAL_PILLAR_GUIDES: GuideArticleDefinition[] = [
  {
    id: 'permanent-pdf-redaction-guide',
    slug: 'permanent-pdf-redaction-guide',
    categoryBadge: 'Redaction Engineering • FRCP 5.2 & 300 DPI',
    title: 'Permanent PDF Redaction Guide: Why Overlays Leak Text & How 300 DPI Prevents It',
    seoTitle: 'Permanent PDF Redaction Guide (300 DPI) | LegalBates',
    metaDescription:
      'Learn why vector black boxes leak hidden PDF text, how 300-DPI HTML5 Canvas rasterization removes character streams locally, and how to audit outputs.',
    primaryKeyword: 'permanent pdf redaction guide',
    secondaryKeywords: [
      'why overlay black boxes leak pdf text',
      '300 dpi raster pdf redaction',
      'verify permanent pdf redaction',
    ],
    summary:
      'A practical engineering and legal-workflow guide explaining how PDF character streams survive beneath cosmetic black rectangles, why rasterizing marked pages at 300 DPI destroys recoverable text, and how litigation teams verify redactions before e-filing.',
    readingTime: '7 min read',
    dateModified: '2026-12-29',
    topCallout: {
      eyebrow: '300-DPI Browser-RAM Redaction',
      description:
        'Test true raster burn-in redaction directly inside your browser memory on files up to 50 MB—no server uploads, no OCR, and no removable black overlays.',
      ctaLabel: 'Open 300-DPI Redactor',
      ctaRoute: '/redact-pdf-300dpi',
      trustLine: 'Runs locally via pdfjs-dist & pdf-lib · Verify outputs before filing',
    },
    primaryToolLink: {
      anchorText: 'Open 300-DPI PDF Redaction (/redact-pdf-300dpi)',
      route: '/redact-pdf-300dpi',
    },
    secondaryLinks: [
      {
        anchorText: 'Sanitize PDF Metadata (/sanitize-pdf-metadata)',
        route: '/sanitize-pdf-metadata',
      },
      {
        anchorText: 'Redact Medical Records (/tools/redact-medical-records-pdf)',
        route: '/tools/redact-medical-records-pdf',
      },
    ],
    sections: [
      {
        heading: '1. Inside the PDF Content Stream: Why Black Boxes Fail',
        paragraphs: [
          'Modern court e-filing failures almost never stem from malice; they happen because PDF viewers make cosmetic drawing tools look identical to destructive redaction. Internally, a PDF page stores a sequence of drawing commands inside a /Contents stream—lines like BT (123-45-6789) Tj ET that encode exact glyph positions for text selection, accessibility readers, and search indexing. When someone draws a black rectangle annotation (/Square) or heavy marker stroke on top of that text, the viewer adds a separate layer above the page stream without deleting a single character code underneath.',
          'Once the document leaves the firm, anyone using standard tools can reverse cosmetic masking in seconds. Pressing Ctrl+A and pasting into a plain-text editor pulls hidden words straight out of the text layer. Automated ingestion pipelines, search engines, and command-line utilities like pdftotext ignore visual overlay shapes entirely and dump raw unredacted text. Even Gaussian blur and pixelation filters remain vulnerable to reconstruction attacks on fixed-width numerals and predictable document fonts.',
        ],
      },
      {
        heading: '2. How 300-DPI Rasterization Permanently Removes Text Operators',
        paragraphs: [
          'True destructive redaction ensures that sensitive text never exists inside the exported binary file. LegalBates accomplishes this inside volatile browser RAM without server uploads. First, pdfjs-dist decodes each page scheduled for redaction and renders its typography, borders, and scanned artwork onto an offscreen HTML5 Canvas at 300 dots per inch—producing a 2,550 × 3,300 pixel bitmap for a US Letter sheet. Next, every redaction bounding box is painted with solid opaque #000000 RGB(0,0,0) pixels directly into that image buffer, permanently overwriting the pixel data beneath it.',
          'Finally, pdf-lib assembles a brand-new PDF document containing only those flattened page images, discarding original vector /Contents text streams, interactive form field values, and hidden XML metadata packets. Why 300 DPI specifically? Lower resolutions such as 72 or 100 DPI can soften 8-point footnote numerals and tabular decimals, whereas 600 DPI quadruples memory pressure and inflates exhibit packet sizes. Three hundred DPI hits the practical courtroom sweet spot for sharp printing and manageable file sizes up to the 50 MB workspace input ceiling.',
        ],
        table: {
          caption: 'Comparison of PDF Redaction Methods for Legal Documents',
          headers: ['Method', 'Underlying Text Removed?', 'Reversible?', 'Searchable Output?'],
          rows: [
            ['Vector black rectangle / marker', 'No — stays in /Contents', 'Yes (Ctrl+A / delete shape)', 'Yes (exposes masked text)'],
            ['Blur / pixelation filter', 'No (or partially recoverable)', 'Often on fixed-width fonts', 'Depends on export tool'],
            ['300-DPI canvas raster burn-in', 'Yes — bitmap pixels only', 'No — original stream discarded', 'No (image-based by design)'],
          ],
        },
      },
      {
        heading: '3. Aligning Redaction Review With Court Privacy Rules',
        paragraphs: [
          'Technical permanence solves only half the problem; legal teams still decide what belongs behind a blackout box. Under Federal Rule of Civil Procedure 5.2, subject to its exceptions, public electronic filings may include the last four digits of Social Security numbers, taxpayer identification numbers, and financial account numbers, the year of an individual’s birth, and a minor’s initials. Healthcare productions governed by HIPAA Safe Harbor (45 CFR § 164.514(b)(2)) expand review to 18 identifier categories, including medical record numbers, admission dates, device serials, and biometric marks.',
          'Because no software can determine case-specific exceptions or waive privilege rules automatically, treat automated regex scans as a first-pass aid rather than final judgment. Always inspect headers, footers, scanned check endorsements, signature blocks, and fax confirmation strips manually before flattening. LegalBates does not guarantee legal or HIPAA compliance; licensed counsel remains responsible for reviewing the finished document against governing court orders.',
        ],
      },
      {
        heading: '4. Four-Step Post-Export Forensic Verification Checklist',
        paragraphs: [
          'Never file or email a redacted PDF solely on the strength of how it looks on screen. Open the newly downloaded file in a separate PDF reader and run a quick verification sequence: (1) Press Ctrl+A and attempt to copy and paste text from redacted zones—a flattened page should yield zero characters. (2) Press Ctrl+F and search for exact redacted surnames, account stems, and SSN digits; zero hits should return. (3) Inspect the Comments and Attachments sidebars to verify no sticky notes or embedded source files slipped through. (4) Open Document Properties (Ctrl+D) and confirm internal draft titles, author names, and XMP streams are clear.',
          'Save the original unredacted source PDF inside your firm’s restricted matter archive and file only the verified export. Keeping a clear separation between working originals and flat production copies prevents accidental cross-filing and keeps your exhibit record defensible.',
        ],
      },
    ],
    keyTakeaway:
      'Vector black boxes leave searchable text intact in the PDF /Contents stream. Rasterizing marked pages at 300 DPI in local browser RAM overwrites sensitive regions with flat pixels, clears metadata, and removes recoverable character streams—always verify every output with Ctrl+A, Ctrl+F, and Document Properties before filing.',
    faqs: [
      {
        question: 'Does flattening at 300 DPI make a PDF file larger?',
        answer:
          'Yes, rasterizing vector text pages into high-resolution bitmaps typically increases file size. If a redacted exhibit exceeds a court upload cap, re-encode only the oversized attachment using the PDF Compressor presets or split the binder into numbered parts.',
      },
      {
        question: 'Can OCR undo a solid #000000 burn-in redaction?',
        answer:
          'No. Once opaque black pixels overwrite the original bitmap coordinates and the vector text stream is discarded, no glyph shape remains for optical character recognition to read.',
      },
      {
        question: 'Why should redacted pages stay non-searchable?',
        answer:
          'Keeping redacted pages as clean image-backed pages avoids accidentally re-embedding stale or misaligned hidden character layers inside the exported PDF.',
      },
      {
        question: 'Should I run metadata removal after or alongside redaction?',
        answer:
          'LegalBates clears standard Document Info and XMP metadata during 300-DPI export, and running a quick check on /sanitize-pdf-metadata confirms no residual properties remain.',
      },
    ],
  },

  {
    id: 'client-side-vs-cloud-ediscovery',
    slug: 'client-side-vs-cloud-ediscovery',
    categoryBadge: 'Security Architecture • Discovery Operations',
    title: 'Client-Side Browser Tools vs. Cloud e-Discovery Platforms (Logikcull & Everlaw)',
    seoTitle: 'Client-Side vs. Cloud e-Discovery Tools | LegalBates',
    metaDescription:
      'Compare zero-upload browser PDF tools with hosted e-discovery platforms like Logikcull and Everlaw across custody, scale, review workflows, and ethics.',
    primaryKeyword: 'client side vs cloud ediscovery',
    secondaryKeywords: [
      'browser ram legal pdf vs logikcull everlaw',
      'zero upload ediscovery tools',
      'aba rule 1.6 cloud vs local processing',
    ],
    summary:
      'An objective, architecture-first comparison of when lightweight zero-upload browser PDF tools outperform hosted e-discovery platforms like Logikcull and Everlaw—and when full cloud review workspaces remain the right investment.',
    readingTime: '7 min read',
    dateModified: '2026-12-29',
    topCallout: {
      eyebrow: 'Right Tool for the Matter Size',
      description:
        'Need quick Bates numbering, 300-DPI redaction, or metadata cleanup on PDFs up to 50 MB without spinning up a hosted matter workspace? Process locally inside browser memory.',
      ctaLabel: 'Open Bates Numbering Tool',
      ctaRoute: '/bates-numbering',
      trustLine: 'No uploads · No project provisioning · Up to 50 MB per PDF',
    },
    primaryToolLink: {
      anchorText: 'Open Sequential Bates Numbering (/bates-numbering)',
      route: '/bates-numbering',
    },
    secondaryLinks: [
      {
        anchorText: 'Compare All PDF Tools (/compare/all-tools)',
        route: '/compare/all-tools',
      },
      {
        anchorText: '300-DPI Local Redaction (/redact-pdf-300dpi)',
        route: '/redact-pdf-300dpi',
      },
    ],
    sections: [
      {
        heading: '1. Understanding the Two Processing Architectures',
        paragraphs: [
          'Modern legal teams choose between two fundamentally different document-processing models. Hosted cloud e-discovery platforms—such as Logikcull and Everlaw—ingest native files (emails, PST archives, spreadsheets, and multi-gigabyte PDF sets) onto remote cloud infrastructure where distributed servers perform indexing, deduplication, OCR, threading, predictive coding, and multi-reviewer coding. That infrastructure excels at high-volume litigation involving tens of thousands of documents, concurrent attorneys, and formal privilege-log workflows.',
          'Client-side browser utilities like LegalBates invert that model for focused PDF tasks. Instead of uploading files to a remote database, your browser downloads static JavaScript and WebAssembly assets once, reads your local PDF into volatile ArrayBuffer memory, executes Bates stamping, 300-DPI redaction, exhibit merging, or metadata removal on your CPU, and writes the result directly back to your disk. No account provisioning, cloud bucket, or backend ingestion pipeline sits in between.',
        ],
      },
      {
        heading: '2. Confidentiality & ABA Model Rule 1.6(c) Considerations',
        paragraphs: [
          'ABA Model Rule 1.6(c) requires attorneys to make reasonable efforts to prevent inadvertent or unauthorized disclosure of, or access to, information relating to the representation of a client. Importantly, the rule does not prohibit cloud services or hosted e-discovery platforms; reputable cloud vendors maintain enterprise encryption, audit logging, SOC 2 reports, and contractual protections designed specifically for law firms.',
          'Where local browser-RAM execution adds practical value is eliminating unnecessary third-party exposure for everyday, single-matter PDF prep. If a paralegal only needs to redact three bank statements, Bates-stamp a twelve-page exhibit, or strip hidden draft metadata before emailing a brief, keeping those bytes inside local memory avoids creating extra copies on outside servers, waiting on vendor onboarding, or evaluating free consumer upload sites whose terms of service may not match firm security standards.',
        ],
        table: {
          caption: 'Client-Side Browser Tools vs. Hosted e-Discovery Platforms',
          headers: ['Dimension', 'LegalBates (Browser RAM)', 'Hosted Platforms (Logikcull / Everlaw)'],
          rows: [
            ['Ideal Document Volume', 'Individual filings & compact PDF sets (up to 50 MB/file)', 'Large multi-gigabyte productions & email archives'],
            ['Data Custody During Work', 'Stays in local tab memory; zero remote copies', 'Stored in vendor-managed cloud infrastructure'],
            ['Collaboration & Search', 'Single-user local workflow; no server OCR/indexing', 'Multi-user tagging, threading, TAR & server OCR'],
            ['Setup & Turnaround', 'Immediate — open URL, process, download', 'Workspace creation, upload ingestion & onboarding'],
          ],
        },
      },
      {
        heading: '3. When Hosted Cloud e-Discovery Is Clearly Better',
        paragraphs: [
          'A balanced architecture evaluation recognizes genuine boundaries. Browser-based tools are not designed to ingest 40 GB PST mailboxes, run email conversation threading across custodians, coordinate twenty contract attorneys reviewing documents simultaneously, or generate court-ordered load files (.DAT / .OPT) linked to full-text OCR indices. Attempting to manage complex multidistrict discovery purely inside browser tabs creates version-control risk and hits device RAM ceilings quickly.',
          'Hosted cloud platforms earn their operational footprint whenever a matter demands collaborative issue coding, automated near-duplicate detection, native Excel/email rendering, granular audit trails of who viewed each document, or scalable cloud compute. Pricing and contract structures vary by vendor, matter size, and storage volume—request current written quotes directly from each provider.',
        ],
      },
      {
        heading: '4. Combining Both Approaches in a Practical Firm Workflow',
        paragraphs: [
          'Many boutique firms, solo practitioners, and in-house legal teams treat client-side tools and cloud platforms as complementary rather than mutually exclusive. Keep full e-discovery review platforms for large Rule 34 productions and custodian collections, while adopting a verified zero-upload browser utility for quick pre-filing tasks: stamping supplemental exhibits, compressing oversized scans for 10 MB state portals, cleaning author metadata off outgoing settlement drafts, and running urgent FRCP 5.2 redactions.',
          'That hybrid playbook keeps litigation support fast, reduces ad-hoc reliance on unknown upload websites, and preserves formal e-discovery workspaces for the complex matters where server-side indexing genuinely saves attorney hours.',
        ],
      },
    ],
    keyTakeaway:
      'Use hosted cloud e-discovery platforms (like Logikcull or Everlaw) for multi-gigabyte email collections, team review coding, and load files. Use zero-upload browser-RAM utilities like LegalBates for fast, local Bates stamping, 300-DPI redaction, metadata scrubbing, and exhibit prep on PDFs up to 50 MB.',
    faqs: [
      {
        question: 'Does ABA Model Rule 1.6(c) ban law firms from using cloud e-discovery software?',
        answer:
          'No. Rule 1.6(c) requires reasonable efforts to prevent unauthorized disclosure of or access to client information. Properly vetted cloud e-discovery platforms can satisfy that standard alongside local processing tools.',
      },
      {
        question: 'Can LegalBates replace a full e-discovery platform for PST or email review?',
        answer:
          'No. LegalBates focuses strictly on local PDF utilities—Bates stamping, 300-DPI redaction, exhibit preparation, compression, and metadata cleanup—and does not perform email threading, server OCR, or multi-user review hosting.',
      },
      {
        question: 'How can IT administrators confirm zero uploads in LegalBates?',
        answer:
          'Open Chrome or Edge DevTools, switch to the Network tab, and load a sample PDF—or disconnect from Wi-Fi after the app finishes loading. PDF processing completes with zero outbound file payloads.',
      },
      {
        question: 'Why do firms still need a browser tool when they already license desktop or cloud software?',
        answer:
          'Contract attorneys, paralegals on locked-down machines, and remote teams frequently encounter quick exhibit prep or redaction tasks where zero-install browser execution avoids seat provisioning delays.',
      },
    ],
  },

  {
    id: 'pdf-metadata-risks-legal',
    slug: 'pdf-metadata-risks-legal',
    categoryBadge: 'Document Hygiene • Confidentiality & Ethics',
    title: 'Hidden PDF Metadata Risks in Legal Filings: Author, Comments & Revision Trails',
    seoTitle: 'PDF Metadata Risks in Legal Filings & Docs | LegalBates',
    metaDescription:
      'See what hidden /Author, /Title, XMP XML, /PieceInfo, comments, and incremental save trails expose in court filings—and when to strip or preserve.',
    primaryKeyword: 'pdf metadata risks legal',
    secondaryKeywords: [
      'hidden pdf author xmp metadata filings',
      'remove pdf revision history legal',
      'when to strip pdf metadata rule 34',
    ],
    summary:
      'Before sending a brief, settlement memo, or motion exhibit externally, hidden PDF dictionaries can reveal internal draft titles, employee usernames, software pipelines, and incremental edit trails. Here is what lives inside a legal PDF and how to handle it responsibly.',
    readingTime: '7 min read',
    dateModified: '2026-12-29',
    topCallout: {
      eyebrow: 'Inspect & Scrub Locally in Browser RAM',
      description:
        'Check Document Info properties, catalog /Metadata XMP XML streams, and /PieceInfo dictionaries locally via pdf-lib without uploading confidential drafts.',
      ctaLabel: 'Open Metadata Sanitizer',
      ctaRoute: '/sanitize-pdf-metadata',
      trustLine: 'Keeps visible text crisp & searchable · Zero server uploads',
    },
    primaryToolLink: {
      anchorText: 'Sanitize PDF Metadata & XMP (/sanitize-pdf-metadata)',
      route: '/sanitize-pdf-metadata',
    },
    secondaryLinks: [
      {
        anchorText: 'Permanent 300-DPI Redaction (/redact-pdf-300dpi)',
        route: '/redact-pdf-300dpi',
      },
      {
        anchorText: 'Strip EXIF From Evidence Photos (/evidence-photo-prep)',
        route: '/evidence-photo-prep',
      },
    ],
    sections: [
      {
        heading: '1. Four Hidden Layers Inside an Ordinary Legal PDF',
        paragraphs: [
          'When counsel converts a Microsoft Word brief or Google Doc to PDF, readers only inspect the rendered page surface. Behind that surface, the PDF specification permits four distinct metadata containers that frequently carry confidential firm context. First is the Document Info dictionary—the eight classic header fields shown in Ctrl+D Properties: /Author, /Title, /Subject, /Keywords, /Creator, /Producer, /CreationDate, and /ModDate. Draft filenames often persist inside /Title long after someone renames the file on their desktop.',
          'Second is the embedded Adobe XMP XML packet (/Metadata), which stores structured Dublin Core author lists, document tracking GUIDs, and editing timestamps even after basic viewer properties look blank. Third are private application dictionaries (/PieceInfo) written by desktop layout suites to retain layer metadata and internal template paths. Fourth are incremental save trailers: some editors append new edits to the end of a PDF file rather than rewriting the whole object tree, allowing specialized inspection tools to recover earlier unedited object revisions.',
        ],
        table: {
          caption: 'Common PDF Metadata Layers & Example Leaks',
          headers: ['PDF Structure', 'What It Often Contains', 'Cleared by Metadata Sanitizer?'],
          rows: [
            ['Document Info Dictionary', 'Associate name, draft title (“FloorOffer_v2”), dates', 'Yes — 8 standard keys cleared'],
            ['XMP /Metadata XML Stream', 'Duplicate author arrays, DocumentID/InstanceID GUIDs', 'Yes — catalog stream deleted'],
            ['/PieceInfo & Incremental Saves', 'Private app state & appended revision blocks', 'Yes — deleted & re-serialized'],
            ['Comments / Sticky Notes', 'Review notes, approval initials, markup balloons', 'Manual check required in viewer'],
          ],
        },
      },
      {
        heading: '2. Real Disclosure Scenarios in Litigation & Deal Work',
        paragraphs: [
          'Metadata mistakes tend to look minor until they land in opposing counsel’s hands. A settlement letter saved with the internal Word title “Client Authorized Up To 450k Draft” broadcasts negotiating posture before the recipient finishes page one. An investigative memo listing a contract whistleblower or silent co-counsel inside /Author exposes sensitive involvement. Creation and modification timestamps can undermine an informal representation about when a draft was prepared, while leftover /Annots sticky notes or embedded source attachments expose internal strategy comments verbatim.',
          'ABA Model Rule 1.6(c) requires lawyers to make reasonable efforts to prevent unauthorized disclosure of or access to client information. Reviewing metadata on outgoing drafts, public court submissions, and FOIA releases is a straightforward operational control that reduces avoidable drafting leaks without slowing down practice.',
        ],
      },
      {
        heading: '3. Critical Distinction: Outgoing Drafts vs. Preserved Evidence',
        paragraphs: [
          'Before automating metadata cleanup across every folder, draw a sharp ethical line between firm-authored outgoing documents and responsive evidence subject to a preservation duty. On briefs, engagement letters, settlement proposals, motion appendices, and public filings, scrubbing hidden drafting history is standard hygiene. By contrast, altering or stripping native metadata from responsive Electronically Stored Information (ESI) governed by a litigation hold or FRCP Rule 34 production protocol risks spoliation disputes or sanctions.',
          'Always verify the scope of your matter’s ESI agreement with counsel before sanitizing produced exhibits. When producing copies of redacted records, keep the untouched native originals preserved securely in your matter repository and clearly document the export step.',
        ],
      },
      {
        heading: '4. Fast Pre-Filing Metadata Hygiene Checklist',
        paragraphs: [
          'Build a short four-point check into your final filing routine: (1) Accept tracked changes and delete all review comments in Word before exporting to PDF. (2) Drop outgoing PDFs into LegalBates’s local /sanitize-pdf-metadata workspace to inspect and delete Document Info keys, XMP /Metadata packets, and /PieceInfo dictionaries without rasterizing sharp vector typography. (3) Open the Comments and Attachments sidebars in your viewer to ensure nothing visual or embedded remains attached. (4) Press Ctrl+D on the sanitized download to verify clean properties before filing on CM/ECF or emailing opposing counsel.',
        ],
      },
    ],
    keyTakeaway:
      'Legal PDFs often retain hidden /Author, draft /Title, XMP XML packets, /PieceInfo dictionaries, and incremental edit trails. Scrub outgoing briefs and public filings locally before release—while preserving native metadata on evidence subject to litigation holds or Rule 34 ESI orders.',
    faqs: [
      {
        question: 'If I rename a PDF file on my computer, does the hidden /Title field change?',
        answer:
          'No. Renaming a file in Finder or File Explorer only alters the operating-system filename. The embedded /Title and XMP Dublin Core title fields remain unchanged until explicitly cleared.',
      },
      {
        question: 'Does sanitizing metadata delete comments printed visibly onto a page?',
        answer:
          'No. Metadata sanitization clears hidden document dictionaries and XML streams while keeping visible page graphics intact. Remove review markup in the source document or inspect the PDF Comments sidebar before finalizing.',
      },
      {
        question: 'Will metadata cleanup break Bates stamps or Ctrl+F text searchability?',
        answer:
          'No. LegalBates modifies non-visual catalog metadata via pdf-lib and leaves vector fonts, Bates numbers, and searchable text operators untouched.',
      },
      {
        question: 'Can I audit a PDF’s metadata without uploading it to a third-party website?',
        answer:
          'Yes. Loading a file into /sanitize-pdf-metadata inspects Document Info, XMP streams, and /PieceInfo entries completely inside local browser RAM.',
      },
    ],
  },

  {
    id: 'court-efiling-pdf-compression-limits',
    slug: 'court-efiling-pdf-compression-limits',
    categoryBadge: 'Court E-Filing • File-Size Limits',
    title: 'Court E-Filing PDF Compression Limits: Meeting 10 MB, 25 MB & 50 MB Portal Caps',
    seoTitle: 'Court E-Filing PDF Compression Limits | LegalBates',
    metaDescription:
      'Meet strict 10 MB, 25 MB, and 50 MB federal CM/ECF and state court PDF upload limits using 100/150/200 DPI presets and grayscale in local browser RAM.',
    primaryKeyword: 'court efiling pdf compression limits',
    secondaryKeywords: [
      'compress pdf for cm/ecf 10mb 25mb 50mb',
      'reduce pdf file size for court filing',
      'grayscale court exhibit pdf compression',
    ],
    summary:
      'Federal CM/ECF districts and state e-filing portals routinely reject attachments above 10 MB, 25 MB, or 50 MB. Learn how to choose the right DPI preset, when grayscale cuts size cleanly, and when splitting an oversized exhibit beats aggressive compression.',
    readingTime: '7 min read',
    dateModified: '2026-12-29',
    topCallout: {
      eyebrow: 'Local Cap Checker: 10 MB / 25 MB / 50 MB',
      description:
        'Test 100, 150, and 200 DPI compression presets with optional grayscale conversion strictly inside browser RAM—check pass/warning status before uploading.',
      ctaLabel: 'Open PDF Compressor',
      ctaRoute: '/compress-pdf-efiling',
      trustLine: 'Preserves exact PDF page dimensions · Zero server uploads',
    },
    primaryToolLink: {
      anchorText: 'Compress PDF for E-Filing Limits (/compress-pdf-efiling)',
      route: '/compress-pdf-efiling',
    },
    secondaryLinks: [
      {
        anchorText: 'Split Discovery PDF by Range (/split-discovery-pdf)',
        route: '/split-discovery-pdf',
      },
      {
        anchorText: 'Permanent 300-DPI Redaction (/redact-pdf-300dpi)',
        route: '/redact-pdf-300dpi',
      },
    ],
    sections: [
      {
        heading: '1. Why Legal PDFs Suddenly Exceed Court Portal Limits',
        paragraphs: [
          'Electronic filing portals across federal CM/ECF districts and state court systems enforce hard per-document upload ceilings to keep dockets reliable—most commonly 10 MB, 25 MB, or 50 MB per uploaded PDF. (Always check your specific court’s standing order or clerk instructions, because local caps differ by jurisdiction and motion type.)',
          'Legal filings blow past those limits for three predictable reasons: (1) office multifunction scanners configured to 400–600 DPI full-color PDFs for black-and-white correspondence; (2) embedded smartphone inspection photos stored at multi-megapixel camera resolution; and (3) permanent raster redaction, which converts lightweight vector text pages into high-DPI flattened bitmaps. Understanding which cause inflated your file determines whether compression or splitting is the smartest fix.',
        ],
      },
      {
        heading: '2. Choosing Between 100, 150, and 200 DPI Compression Presets',
        paragraphs: [
          'Generic online compressors often hide behind vague “basic” or “extreme” buttons that turn 8-point statutory footnotes into blurry blocks. LegalBates exposes three transparent DPI and JPEG-quality settings tuned for courtroom legibility while preserving original page dimensions in PDF points so margins never shift.',
          'Start with “Balanced Court Filing” (150 DPI, JPEG quality 0.72) for typical motion exhibits, invoices, and contracts; it removes excess scan density while keeping body text clean on desktop displays and printouts. Step up to “Archive / Exhibit Quality” (200 DPI, quality 0.85) whenever exhibits contain small accounting schedules, engineering diagrams, or evidentiary photographs. Drop to “Max Compression” (100 DPI, quality 0.55) only when a long scan must clear a tight 10 MB ceiling—and always inspect dense footnotes at 100% zoom before submitting.',
        ],
        table: {
          caption: 'LegalBates E-Filing Compression Presets & Recommended Use',
          headers: ['Preset', 'DPI & JPEG Quality', 'Best Legal Use Case'],
          rows: [
            ['Archive / Exhibit Quality', '200 DPI · Quality 0.85', 'Fine-print tables, site photos, sealed blueprints'],
            ['Balanced Court Filing', '150 DPI · Quality 0.72', 'Everyday motion exhibits, contracts & transcripts'],
            ['Max Compression', '100 DPI · Quality 0.55', 'Lengthy monochrome scans facing strict 10 MB caps'],
          ],
        },
      },
      {
        heading: '3. Grayscale Conversion, Searchability & Redaction Order',
        paragraphs: [
          'Switching scanned white-paper records to grayscale eliminates three-channel RGB color storage while preserving strong dark-on-light contrast for ink text, stamps, and faint signatures. Reserve full color for exhibits where hue carries evidentiary meaning—color-coded bar charts, highlighted contract markups, or property-damage photographs. Keep in mind that canvas-based JPEG compression turns every page into an image-based PDF without a text layer; if a local rule mandates text-searchable briefs, upload main briefs as native Word-to-PDF vectors and apply raster compression only to bulky scanned exhibits (or run desktop OCR afterward).',
          'Order of operations also matters when combining workflows. Apply permanent 300-DPI redactions first, check the resulting size against your court cap, compress only if oversized, and verify redacted areas still appear completely solid and unsearchable before uploading. Never try to redact sensitive identifiers by blurring or over-compressing them.',
        ],
      },
      {
        heading: '4. When Splitting Beats Compressing Further',
        paragraphs: [
          'Every scan reaches a readability floor below which further JPEG degradation compromises numbers, dates, or judicial patience. If stepping down to 100 DPI with grayscale still leaves a 280-page medical chart over a 10 MB or 25 MB court portal cap, stop compressing. Instead, divide the exhibit into logical, clearly titled volumes—such as “Exhibit B – Medical Records (Part 1 of 3, Pages 1–95)”—using LegalBates’s local Split Discovery PDF tool. Splitting preserves crisp readability, prevents clerk rejections for illegible attachments, and keeps confidential files strictly inside browser RAM from start to finish.',
        ],
      },
    ],
    keyTakeaway:
      'Most federal and state portals cap individual PDFs at 10 MB, 25 MB, or 50 MB. Start with 150 DPI (Balanced Court Filing), enable grayscale for monochrome scans, preserve native vector PDFs when searchability is mandated, and split overly long exhibits instead of compressing past legibility.',
    faqs: [
      {
        question: 'Does the PDF Compressor work offline inside browser memory?',
        answer:
          'Yes. Rendering pages to an offscreen canvas, converting to grayscale if toggled, encoding JPEG, and rebuilding with pdf-lib all run locally inside browser RAM on files up to 50 MB.',
      },
      {
        question: 'Will compressing my court brief break local searchable-PDF rules?',
        answer:
          'Yes, JPEG page re-encoding produces image-based pages without embedded text. Keep native text briefs uncompressed as vector PDFs, and reserve raster compression for scanned attachments—or run OCR afterward if required.',
      },
      {
        question: 'Do original page dimensions change when compressing an exhibit?',
        answer:
          'No. LegalBates records each source page’s exact width and height in PDF points and preserves those dimensions in the rebuilt PDF so US Letter and landscape exhibits remain properly scaled.',
      },
      {
        question: 'Can I confirm my compressed PDF fits before downloading?',
        answer:
          'Yes. Select your 10 MB, 25 MB, or 50 MB portal cap inside /compress-pdf-efiling to see a live pass or warning comparison between the compressed output size and your chosen limit.',
      },
    ],
  },
];

export const EDITORIAL_PILLAR_GUIDE_LINK_PATHS: Record<string, GuideWorkflowLinkPath> = {
  'permanent-pdf-redaction-guide': {
    matchingTool: {
      role: 'Matching Tool',
      anchorText: 'Open 300-DPI PDF Redaction (/redact-pdf-300dpi)',
      route: '/redact-pdf-300dpi',
      description: 'Flatten marked pages at 300 DPI locally in browser RAM with zero uploads.',
    },
    checklistGuide: {
      role: 'Checklist & Verification Guide',
      anchorText: 'Verify a PDF is permanently redacted',
      route: '/guides/how-to-check-if-pdf-is-properly-redacted',
      description: 'Run the 4-part Ctrl+A, Ctrl+F, annotation, and metadata check before filing.',
    },
    nextWorkflow: {
      role: 'Next Related Workflow',
      anchorText: 'Sanitize PDF metadata & XMP streams',
      route: '/sanitize-pdf-metadata',
      description: 'Inspect and clear Document Info and XMP metadata on companion exhibits.',
    },
  },
  'client-side-vs-cloud-ediscovery': {
    matchingTool: {
      role: 'Matching Tool',
      anchorText: 'Open Sequential Bates Numbering (/bates-numbering)',
      route: '/bates-numbering',
      description: 'Apply continuous vector Bates numbers locally on PDFs up to 50 MB.',
    },
    checklistGuide: {
      role: 'Checklist & Verification Guide',
      anchorText: 'Compare all legal & cloud PDF tools',
      route: '/compare/all-tools',
      description: 'Review architectural differences across desktop, cloud, and browser-RAM tools.',
    },
    nextWorkflow: {
      role: 'Next Related Workflow',
      anchorText: '300-DPI local PDF redaction',
      route: '/redact-pdf-300dpi',
      description: 'Flatten sensitive SSNs, account numbers, and PHI without external uploads.',
    },
  },
  'pdf-metadata-risks-legal': {
    matchingTool: {
      role: 'Matching Tool',
      anchorText: 'Sanitize PDF metadata & XMP (/sanitize-pdf-metadata)',
      route: '/sanitize-pdf-metadata',
      description: 'Strip Document Info, XMP XML, and /PieceInfo dictionaries locally via pdf-lib.',
    },
    checklistGuide: {
      role: 'Checklist & Verification Guide',
      anchorText: 'Remove comments & tracked changes from PDFs',
      route: '/guides/remove-comments-and-tracked-changes-from-pdf',
      description: 'Clear review markup and sticky notes before converting drafts for release.',
    },
    nextWorkflow: {
      role: 'Next Related Workflow',
      anchorText: 'Strip EXIF/GPS from evidence photos',
      route: '/evidence-photo-prep',
      description: 'Remove hidden camera and location tags from image exhibits before filing.',
    },
  },
  'court-efiling-pdf-compression-limits': {
    matchingTool: {
      role: 'Matching Tool',
      anchorText: 'Compress PDF for e-filing limits (/compress-pdf-efiling)',
      route: '/compress-pdf-efiling',
      description: 'Test 100, 150, and 200 DPI presets against 10 MB, 25 MB, and 50 MB court caps.',
    },
    checklistGuide: {
      role: 'Checklist & Verification Guide',
      anchorText: 'Split oversized discovery PDFs by range',
      route: '/split-discovery-pdf',
      description: 'Divide long scans cleanly into numbered exhibit parts instead of over-compressing.',
    },
    nextWorkflow: {
      role: 'Next Related Workflow',
      anchorText: 'Permanent 300-DPI redaction before compression',
      route: '/redact-pdf-300dpi',
      description: 'Burn out sensitive identifiers first, then resize cleanly for portal limits.',
    },
  },
};
