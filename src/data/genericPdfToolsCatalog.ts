/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Authoritative catalog of all 34 client-side Generic PDF Tools hosted at their
 * exact indexed URLs on LegalBates (100% browser-native, zero uploads).
 */

export type GenericPdfToolCategory =
  | 'Organize & Pages'
  | 'Optimize & Repair'
  | 'Convert to PDF'
  | 'Convert from PDF'
  | 'Edit, Sign & Security';

export type GenericPdfToolRoute =
  | '/merge-pdf'
  | '/split-pdf'
  | '/remove-pdf-pages'
  | '/extract-pdf-pages'
  | '/organize-pdf'
  | '/rotate-pdf'
  | '/crop-pdf'
  | '/resize-pdf'
  | '/compress-pdf'
  | '/repair-pdf'
  | '/ocr'
  | '/ocr-pdf'
  | '/scan-to-pdf'
  | '/jpg-to-pdf'
  | '/images-to-pdf'
  | '/word-to-pdf'
  | '/powerpoint-to-pdf'
  | '/excel-to-pdf'
  | '/html-to-pdf'
  | '/pdf-to-jpg'
  | '/pdf-to-word'
  | '/pdf-to-powerpoint'
  | '/pdf-to-excel'
  | '/pdf-to-pdfa'
  | '/pdf-to-markdown'
  | '/add-page-numbers-pdf'
  | '/watermark-pdf'
  | '/edit-pdf'
  | '/pdf-forms'
  | '/sign-pdf'
  | '/unlock-pdf'
  | '/protect-pdf'
  | '/compare-pdf'
  | '/translate-pdf';

export interface GenericPdfToolFaq {
  question: string;
  answer: string;
}

export interface GenericPdfToolDefinition {
  route: GenericPdfToolRoute;
  label: string;
  shortLabel: string;
  category: GenericPdfToolCategory;
  /** 50-60 characters strictly for optimal Google SERP display */
  title: string;
  /** 140-155 characters strictly for optimal meta description display */
  description: string;
  h1: string;
  heroBadge: string;
  subtitle: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  ctaLabel: string;
  acceptedFiles: string;
  acceptLabel: string;
  supportsMultiple?: boolean;
  introParagraphs: string[];
  examples: Array<{ label: string; codeSample: string; useCase: string }>;
  relatedRoutes: string[];
  faqs: GenericPdfToolFaq[];
}

export const GENERIC_PDF_TOOLS_CATALOG: readonly GenericPdfToolDefinition[] = [
  // =========================================================================
  // CATEGORY 1: ORGANIZE & PAGES (8 TOOLS)
  // =========================================================================
  {
    route: '/merge-pdf',
    label: 'Merge PDF',
    shortLabel: 'Merge PDF',
    category: 'Organize & Pages',
    title: 'Merge PDF Files Online Free — Local Browser | LegalBates',
    description:
      'Combine multiple PDF documents into one ordered file locally in your browser with zero server uploads, no file limits, and instant download.',
    h1: 'Merge PDF Files Locally in Your Browser',
    heroBadge: 'Zero-Upload PDF Combiner · Local RAM',
    subtitle:
      'Join multiple PDFs into a single cleanly ordered document directly in your browser using pdf-lib with zero cloud uploads or watermarks.',
    primaryKeyword: 'merge pdf',
    secondaryKeywords: ['combine pdf online free', 'merge pdf files offline', 'join pdf documents browser'],
    ctaLabel: 'Merge PDFs & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF files (select multiple)',
    supportsMultiple: true,
    introParagraphs: [
      'Merge PDF combines multiple contracts, scans, reports, or exhibits into a single unified PDF file strictly inside your local browser memory. Reorder documents before exporting and keep every original vector font and searchable text layer intact.',
      'Unlike cloud PDF combiners that upload your files to remote servers and enforce hourly quotas, LegalBates executes every page copy locally using pdf-lib so sensitive business and personal documents never leave your device.',
    ],
    examples: [
      { label: 'Combine Contracts', codeSample: 'Agreement.pdf + Addendum.pdf -> Merged_Packet.pdf', useCase: 'Join signed signature pages with main agreements in order.' },
      { label: 'Bundle Monthly Invoices', codeSample: 'Q1_01.pdf + Q1_02.pdf + Q1_03.pdf -> Q1_Statements.pdf', useCase: 'Consolidate accounting PDFs for tax filing or client review.' },
    ],
    relatedRoutes: ['/split-pdf', '/organize-pdf', '/compress-pdf', '/merge-court-exhibits'],
    faqs: [
      { question: 'How do I merge multiple PDF files without uploading them?', answer: 'Drop two or more PDFs into the Merge PDF workspace, arrange them in the order you want, and click Merge PDFs & Download. Everything runs locally in browser RAM.' },
      { question: 'Does merging PDFs reduce text quality or break searchability?', answer: 'No. LegalBates copies original PDF page objects directly with pdf-lib, preserving crisp vector text, selectable paragraphs, and embedded images.' },
      { question: 'Is there a daily file limit or watermark on merged PDFs?', answer: 'No. You can combine PDFs up to 50 MB per session with zero watermarks, zero sign-up walls, and zero daily quotas.' },
      { question: 'When should I use Merge Court Exhibits instead of Merge PDF?', answer: 'Use Merge PDF for fast everyday combining, or switch to /merge-court-exhibits when you need automatic US Letter exhibit divider slip-sheets, a Table of Contents, and sequential Bates numbers.' },
    ],
  },
  {
    route: '/split-pdf',
    label: 'Split PDF',
    shortLabel: 'Split PDF',
    category: 'Organize & Pages',
    title: 'Split PDF Online Free — Divide Pages Locally | LegalBates',
    description:
      'Split any PDF into separate documents by custom page ranges, fixed page intervals, or single pages locally in your browser with zero uploads.',
    h1: 'Split PDF Pages into Separate Files Locally',
    heroBadge: 'Browser PDF Splitter · Custom Ranges',
    subtitle:
      'Break a large PDF into smaller files by custom ranges (e.g., 1-3, 4-6), fixed page counts, or one file per page completely inside your browser.',
    primaryKeyword: 'split pdf',
    secondaryKeywords: ['split pdf online free', 'divide pdf pages', 'separate pdf into multiple files'],
    ctaLabel: 'Split PDF & Download Files',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Split PDF divides multi-page packets, scanned batches, and combined binders into clean standalone PDF documents inside your browser. Choose fixed page intervals, custom comma-separated page ranges, or burst every page into its own PDF.',
      'All page extraction runs locally in memory with pdf-lib, preserving original vector layout and keeping private files completely off external servers.',
    ],
    examples: [
      { label: 'Custom Ranges', codeSample: '1-2, 3-5, 6 -> 3 Standalone PDFs', useCase: 'Separate a combined scan into cover letter, contract, and appendix.' },
      { label: 'Single-Page Burst', codeSample: '10-page PDF -> 10 Individual 1-Page PDFs', useCase: 'Save every page of a scanned packet as its own numbered file.' },
    ],
    relatedRoutes: ['/extract-pdf-pages', '/remove-pdf-pages', '/merge-pdf', '/split-discovery-pdf'],
    faqs: [
      { question: 'How can I split a PDF by specific page ranges?', answer: 'Select Custom Ranges mode, enter comma-separated intervals such as 1-3, 4-8, 9, and click Split PDF & Download Files to export each range as its own PDF.' },
      { question: 'Can I burst every page into an individual PDF file?', answer: 'Yes. Choose 1 Page Per File mode to split every page into a separate numbered PDF locally in one click.' },
      { question: 'Are my PDFs uploaded to a server when splitting?', answer: 'Never. Page parsing and rebuilding happen 100% locally in your browser via pdf-lib with zero network transfers.' },
      { question: 'Will splitting preserve searchable text and formatting?', answer: 'Yes. Pages are copied directly at the PDF object level so fonts, vector graphics, and selectable text remain untouched.' },
    ],
  },
  {
    route: '/remove-pdf-pages',
    label: 'Remove PDF Pages',
    shortLabel: 'Remove Pages',
    category: 'Organize & Pages',
    title: 'Remove PDF Pages Free — Delete Pages Locally | LegalBates',
    description:
      'Delete unwanted, blank, or confidential pages from any PDF document locally in your browser with instant visual page selection and zero uploads.',
    h1: 'Remove Unwanted Pages from a PDF Locally',
    heroBadge: 'Local Page Deleter · Zero Uploads',
    subtitle:
      'Click pages to mark them for deletion or enter page numbers to remove blank covers, draft sheets, or extra pages cleanly in your browser.',
    primaryKeyword: 'remove pdf pages',
    secondaryKeywords: ['delete pages from pdf free', 'remove blank pages pdf', 'cut pages out of pdf'],
    ctaLabel: 'Remove Selected Pages & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Remove PDF Pages lets you strip blank scanner pages, draft cover sheets, or outdated appendices from any PDF without installing desktop software. Toggle individual pages visually or type page ranges like 1, 4-5 to delete.',
      'Your remaining pages are copied cleanly into a new PDF inside local browser memory so no document bytes ever leave your computer.',
    ],
    examples: [
      { label: 'Drop Blank Cover Page', codeSample: 'Remove: 1 -> Keeps Pages 2–N intact', useCase: 'Remove fax cover sheets or blank separator pages before sharing.' },
      { label: 'Strip Trailing Draft Pages', codeSample: 'Remove: 8-12 -> Exports Clean Pages 1–7', useCase: 'Trim internal worksheet pages from the end of a client report.' },
    ],
    relatedRoutes: ['/extract-pdf-pages', '/organize-pdf', '/split-pdf', '/merge-pdf'],
    faqs: [
      { question: 'How do I delete specific pages from a PDF?', answer: 'Load your PDF, click the page tiles you want to remove (or enter page numbers like 2, 5-6), and click Remove Selected Pages & Download.' },
      { question: 'Does deleting pages remove their hidden data from the output file?', answer: 'Yes. LegalBates builds a brand-new PDF document containing only the kept pages so deleted pages are completely excluded from the exported file.' },
      { question: 'Can I remove pages from a confidential document safely?', answer: 'Yes. All processing executes locally in browser RAM with zero server uploads and zero file retention.' },
      { question: 'What happens if I try to remove every page in the PDF?', answer: 'The tool prevents exporting an empty zero-page file and prompts you to keep at least one page before downloading.' },
    ],
  },
  {
    route: '/extract-pdf-pages',
    label: 'Extract PDF Pages',
    shortLabel: 'Extract Pages',
    category: 'Organize & Pages',
    title: 'Extract PDF Pages Free — Save Selected Pages | LegalBates',
    description:
      'Extract exact pages or page ranges from any PDF into a new standalone PDF file locally in your browser with zero server uploads or watermarks.',
    h1: 'Extract Selected Pages from a PDF Locally',
    heroBadge: 'Local Page Extractor · Vector Safe',
    subtitle:
      'Pick only the pages you need—visually or by range—and export them into a clean standalone PDF or individual files directly in your browser.',
    primaryKeyword: 'extract pdf pages',
    secondaryKeywords: ['extract pages from pdf free', 'save specific pages of pdf', 'pull pages out of pdf'],
    ctaLabel: 'Extract Selected Pages & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Extract PDF Pages pulls exact signature pages, single exhibits, or selected chapters out of large PDF documents in seconds. Select page tiles interactively or type ranges such as 1, 3-5.',
      'Choose whether to combine your extracted pages into one new PDF or save each extracted page as its own individual PDF file, all locally in your browser.',
    ],
    examples: [
      { label: 'Pull Signature Page', codeSample: 'Extract: 14 -> Single Executed Signature PDF', useCase: 'Isolate an executed signature block from a full contract.' },
      { label: 'Extract Key Section', codeSample: 'Extract: 2-4 -> 3-Page Standalone PDF', useCase: 'Share only the relevant pages of a lengthy packet with colleagues.' },
    ],
    relatedRoutes: ['/split-pdf', '/remove-pdf-pages', '/organize-pdf', '/merge-pdf'],
    faqs: [
      { question: 'How is Extract PDF Pages different from Remove PDF Pages?', answer: 'Extract lets you pick the exact pages you want to keep in the new PDF, while Remove lets you pick unwanted pages to drop from the document.' },
      { question: 'Can I extract non-contiguous pages like 1, 4, and 7?', answer: 'Yes. Click any combination of page tiles or enter comma-separated numbers and ranges such as 1, 4, 7-9.' },
      { question: 'Will extracted pages keep their original size and text searchability?', answer: 'Yes. Pages are copied directly via pdf-lib so original page dimensions, fonts, and searchable text remain identical.' },
      { question: 'Can I export each extracted page as a separate PDF?', answer: 'Yes. Toggle the "Export each extracted page as a separate PDF" option before clicking Extract.' },
    ],
  },
  {
    route: '/organize-pdf',
    label: 'Organize PDF',
    shortLabel: 'Organize PDF',
    category: 'Organize & Pages',
    title: 'Organize PDF Pages Free — Reorder & Rotate | LegalBates',
    description:
      'Reorder, rotate, duplicate, or delete individual PDF pages visually in your browser with zero uploads, full quality preservation, and fast export.',
    h1: 'Organize, Reorder & Rotate PDF Pages Locally',
    heroBadge: 'Visual Page Organizer · Zero Uploads',
    subtitle:
      'Rearrange page order, fix upside-down scans, duplicate divider sheets, or delete extra pages in one clean local browser workspace.',
    primaryKeyword: 'organize pdf',
    secondaryKeywords: ['reorder pdf pages online free', 'rearrange pdf pages', 'sort pdf pages browser'],
    ctaLabel: 'Save Organized PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Organize PDF gives you full page-level control over any PDF document inside your browser. Move pages earlier or later, reverse the entire document order, rotate sideways scans 90 degrees, duplicate a page, or remove blanks.',
      'When you click Save Organized PDF, LegalBates constructs a crisp new PDF matching your exact page sequence and rotation angles with zero cloud transmission.',
    ],
    examples: [
      { label: 'Fix Reverse-Scanned Stack', codeSample: 'Reverse Page Order -> Pages N..1 become 1..N', useCase: 'Correct duplex scans loaded upside down in an office feeder.' },
      { label: 'Reorder & Rotate Mix', codeSample: 'Move Pg 3 -> Pg 1 + Rotate Pg 2 90° CW', useCase: 'Clean up mixed portrait and landscape packets before distribution.' },
    ],
    relatedRoutes: ['/rotate-pdf', '/remove-pdf-pages', '/merge-pdf', '/extract-pdf-pages'],
    faqs: [
      { question: 'Can I reorder and rotate pages in the same pass?', answer: 'Yes. Each page card lets you move left/right, rotate 90° clockwise, duplicate, or remove the page before saving once.' },
      { question: 'Is there a one-click way to reverse all pages in a PDF?', answer: 'Yes. Click Reverse Order to invert the full sequence of pages instantly—ideal for reverse-fed scanner stacks.' },
      { question: 'Does organizing pages compress or degrade my document?', answer: 'No. Pages are copied structurally via pdf-lib with zero lossy re-compression.' },
      { question: 'Do my files stay private while organizing pages?', answer: 'Yes. Zero bytes are sent to any server; all page rearrangement happens strictly inside your browser.' },
    ],
  },
  {
    route: '/rotate-pdf',
    label: 'Rotate PDF',
    shortLabel: 'Rotate PDF',
    category: 'Organize & Pages',
    title: 'Rotate PDF Pages Free — Fix Orientation Offline | LegalBates',
    description:
      'Rotate all pages or specific pages of a PDF 90°, 180°, or 270° permanently inside your browser with zero uploads and original quality preserved.',
    h1: 'Rotate PDF Pages Permanently in Your Browser',
    heroBadge: 'Local PDF Rotator · 90° / 180° / 270°',
    subtitle:
      'Permanently fix sideways or upside-down PDF pages by rotating the entire document or targeted page ranges right in your browser.',
    primaryKeyword: 'rotate pdf',
    secondaryKeywords: ['rotate pdf pages permanently', 'turn pdf sideways free', 'flip upside down pdf'],
    ctaLabel: 'Rotate PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Rotate PDF permanently updates the page rotation angle of an entire document or specific page ranges (such as landscape tables or sideways scanned attachments) so every viewer opens the file upright.',
      'Unlike viewer-only temporary rotation, LegalBates writes the updated rotation directly into the exported PDF locally via pdf-lib without touching text quality.',
    ],
    examples: [
      { label: 'Fix Sideways Scan', codeSample: 'All Pages -> Rotate 90° Clockwise', useCase: 'Turn landscape scanned documents upright permanently.' },
      { label: 'Rotate Single Exhibit Page', codeSample: 'Pages: 3 -> Rotate 180°', useCase: 'Correct a single upside-down page inside a larger PDF.' },
    ],
    relatedRoutes: ['/organize-pdf', '/crop-pdf', '/resize-pdf', '/normalize-pdf-margins'],
    faqs: [
      { question: 'Is the PDF rotation saved permanently?', answer: 'Yes. LegalBates updates each target page rotation dictionary and saves a fresh PDF that opens upright in Adobe, Chrome, Preview, and court portals.' },
      { question: 'Can I rotate only specific pages instead of the whole PDF?', answer: 'Yes. Switch scope to Specific Pages and enter numbers or ranges like 2, 4-5.' },
      { question: 'Does rotating a PDF reduce resolution or blur text?', answer: 'No. Rotation updates vector page geometry without rasterizing or re-compressing content.' },
      { question: 'Are rotated files uploaded anywhere?', answer: 'No. Everything runs locally in your browser with zero server upload.' },
    ],
  },
  {
    route: '/crop-pdf',
    label: 'Crop PDF',
    shortLabel: 'Crop PDF',
    category: 'Organize & Pages',
    title: 'Crop PDF Margins Free — Trim Pages Locally | LegalBates',
    description:
      'Trim excess white margins, dark scanner borders, or headers from PDF pages in points or inches locally in your browser with zero file uploads.',
    h1: 'Crop PDF Margins & Trim Page Borders Locally',
    heroBadge: 'Precision PDF Cropper · Zero Uploads',
    subtitle:
      'Remove excess scanner borders, wide white margins, or unwanted header/footer edges across all pages or selected page ranges in your browser.',
    primaryKeyword: 'crop pdf',
    secondaryKeywords: ['trim pdf margins online free', 'cut pdf borders', 'crop pdf pages locally'],
    ctaLabel: 'Crop PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Crop PDF updates the visible CropBox and MediaBox of each page by trimming exact Top, Right, Bottom, and Left margin insets in points (72 pt = 1 inch). Remove dark flatbed scanner edges or narrow overly wide document borders cleanly.',
      'Apply uniform margin trims or asymmetric top/bottom crops across the whole PDF or only chosen pages completely offline in your browser.',
    ],
    examples: [
      { label: 'Remove Scanner Borders', codeSample: 'Top/Bottom/Left/Right: 24pt (0.33 in)', useCase: 'Trim dark shadows along the perimeter of flatbed scans.' },
      { label: 'Trim Top Header Margin', codeSample: 'Top: 54pt, Others: 0pt -> Clean Page Top', useCase: 'Crop excessive blank top margin before printing or reviewing.' },
    ],
    relatedRoutes: ['/resize-pdf', '/rotate-pdf', '/normalize-pdf-margins', '/compress-pdf'],
    faqs: [
      { question: 'How do points translate to inches when cropping a PDF?', answer: 'Standard PDF coordinates use 72 points per inch—so 36 pt equals 0.5 inches, 18 pt equals 0.25 inches, and 72 pt equals 1 full inch.' },
      { question: 'Can I crop only selected pages instead of every page?', answer: 'Yes. Choose Specific Pages and enter a list like 1, 3-4 to trim only those pages.' },
      { question: 'Does cropping affect text sharpness?', answer: 'No. Cropping adjusts PDF page box bounds cleanly without rasterizing vector fonts.' },
      { question: 'Note on cropping vs. redaction: does cropping permanently delete hidden text outside the border?', answer: 'PDF cropping sets the visible CropBox/MediaBox; if you need to permanently destroy confidential content, use /redact-pdf which burns in 300-DPI raster redactions.' },
    ],
  },
  {
    route: '/resize-pdf',
    label: 'Resize PDF',
    shortLabel: 'Resize PDF',
    category: 'Organize & Pages',
    title: 'Resize PDF Page Size Free — US Letter & A4 | LegalBates',
    description:
      'Resize PDF pages to US Letter, A4, Legal, or A3 dimensions with aspect-ratio centering and safe margins locally in your browser with zero uploads.',
    h1: 'Resize PDF Pages to US Letter, A4 or Legal Locally',
    heroBadge: 'Local Page Resizer · Standard Paper Sizes',
    subtitle:
      'Standardize oversized receipts, A4 documents, or mixed-size scans onto uniform US Letter, ISO A4, US Legal, or A3 pages in your browser.',
    primaryKeyword: 'resize pdf',
    secondaryKeywords: ['change pdf page size online free', 'convert a4 pdf to letter', 'scale pdf pages'],
    ctaLabel: 'Resize PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Resize PDF scales and centers every page of a mixed-size PDF onto a consistent target paper size—US Letter (8.5×11 in), ISO A4 (210×297 mm), US Legal (8.5×14 in), or ISO A3—without stretching or clipping content.',
      'Optionally reserve outer margin padding (0 to 72 pt) so printers, binders, and page stamps always fit cleanly without overlapping body text.',
    ],
    examples: [
      { label: 'A4 to US Letter', codeSample: '595×842 pt -> 612×792 pt (Centered, Fit)', useCase: 'Convert European A4 contracts to US Letter for local printing or filing.' },
      { label: 'Standardize Receipt Scans', codeSample: 'Mixed Scan Sizes -> Uniform US Letter + 36pt Margin', useCase: 'Normalize mobile scans into one clean printable packet.' },
    ],
    relatedRoutes: ['/crop-pdf', '/rotate-pdf', '/normalize-pdf-margins', '/compress-pdf'],
    faqs: [
      { question: 'Will resizing distort or stretch my text and images?', answer: 'No. Aspect-ratio preservation scales each page proportionally and centers it neatly inside the chosen target page dimensions.' },
      { question: 'Can I convert an A4 PDF to US Letter (8.5 × 11 in)?', answer: 'Yes. Select US Letter (8.5 × 11 in) as the target paper size and click Resize PDF & Download.' },
      { question: 'Does Resize PDF work on PDFs with different page sizes inside the same file?', answer: 'Yes. Each page is individually measured and scaled to fit the uniform output size.' },
      { question: 'Are resized files uploaded to the cloud?', answer: 'Never. All scaling and embedding happen locally in browser RAM via pdf-lib.' },
    ],
  },

  // =========================================================================
  // CATEGORY 2: OPTIMIZE & REPAIR (5 TOOLS)
  // =========================================================================
  {
    route: '/compress-pdf',
    label: 'Compress PDF',
    shortLabel: 'Compress PDF',
    category: 'Optimize & Repair',
    title: 'Compress PDF Online Free — Reduce Size Locally | LegalBates',
    description:
      'Reduce PDF file size locally in your browser with lossless structural optimization or high-efficiency image recompression and zero cloud uploads.',
    h1: 'Compress PDF File Size Locally in Your Browser',
    heroBadge: 'Local PDF Compressor · Real Size Savings',
    subtitle:
      'Shrink oversized PDFs for email attachments and upload portals using lossless object-stream rebuilding or adjustable raster compression in browser RAM.',
    primaryKeyword: 'compress pdf',
    secondaryKeywords: ['reduce pdf file size online free', 'shrink pdf offline', 'pdf compressor no upload'],
    ctaLabel: 'Compress PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Compress PDF reduces bloated document sizes locally without uploading confidential files to remote compression servers. Choose Lossless Structural Optimization (keeps 100% vector text while stripping redundant metadata and packing object streams) or Balanced / Strong Image Compression for heavy scanned PDFs.',
      'After processing, LegalBates reports exact original size, compressed size, and total percentage saved so you can verify your file fits email or e-filing limits immediately.',
    ],
    examples: [
      { label: 'Lossless Structural Pack', codeSample: 'Object Streams + Metadata Strip -> Vector Text Intact', useCase: 'Shrink digital PDFs while preserving Ctrl+F text searchability.' },
      { label: 'Balanced / Strong Scan Shrink', codeSample: '120–150 DPI JPEG Re-encode -> Up to 70% Smaller Scans', useCase: 'Compress heavy scanned packets to fit 10 MB email or portal limits.' },
    ],
    relatedRoutes: ['/repair-pdf', '/resize-pdf', '/split-pdf', '/pdf-to-pdfa'],
    faqs: [
      { question: 'Which compression mode keeps my PDF text searchable?', answer: 'Lossless Structural Optimization keeps 100% of vector text searchable while removing bloat, unused metadata, and enabling object-stream compression.' },
      { question: 'When should I choose Balanced or Strong Compression?', answer: 'Use Balanced (150 DPI JPEG) or Strong (110 DPI JPEG) for large scanned PDFs or photo-heavy documents where maximum file-size reduction matters most.' },
      { question: 'Does LegalBates show how many bytes were saved?', answer: 'Yes. Every compression run displays the exact original file size, compressed file size, and percentage reduction before and after download.' },
      { question: 'Is compressing a sensitive PDF here safe?', answer: 'Yes. Compression runs entirely inside your local browser memory via pdf-lib and pdfjs-dist with zero server upload.' },
    ],
  },
  {
    route: '/repair-pdf',
    label: 'Repair PDF',
    shortLabel: 'Repair PDF',
    category: 'Optimize & Repair',
    title: 'Repair Corrupted PDF & Fix EOF Marker Errors Online',
    description:
      'Fix malformed PDF structures, invalid XRef tables, and missing End-of-File (EOF) markers directly in your browser without uploading private files.',
    h1: 'Repair Corrupted PDF & Fix EOF Marker Errors Locally',
    heroBadge: 'Local PDF Recovery · Clean Xref Rebuild',
    subtitle:
      'Attempt resilient client-side recovery on damaged PDFs by tolerating broken objects, reconstructing a fresh cross-reference table, and saving a clean PDF.',
    primaryKeyword: 'repair pdf',
    secondaryKeywords: ['malformed pdf structure', 'repair corrupted pdf online', 'rebuild pdf xref table'],
    ctaLabel: 'Repair & Rebuild Clean PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'Damaged or malformed PDF file',
    introParagraphs: [
      'Repair PDF uses lenient client-side parsing to recover pages from malformed PDFs that fail strict court e-filing portals or show structural warnings. It copies every recoverable page into a clean ISO-compliant PDF container with a rebuilt xref table and valid %%EOF trailer.',
      'A built-in diagnostic readout reports header integrity, recovered page count, and whether metadata or encryption flags were normalized during rebuild.',
    ],
    examples: [
      { label: 'Rebuild Broken Xref Table', codeSample: 'Malformed Stream -> Fresh Clean pdf-lib Serialization', useCase: 'Fix PDFs rejected by CM/ECF or enterprise portals due to corrupt cross-references.' },
      { label: 'Strip Corrupt Metadata', codeSample: 'Broken XMP Packet -> Clean Valid Document Info', useCase: 'Eliminate malformed XML packets that cause viewer crashes.' },
    ],
    relatedRoutes: ['/compress-pdf', '/pdf-to-pdfa', '/unlock-pdf', '/guides/malformed-pdf-structure'],
    faqs: [
      {
        question: 'What causes a "malformed PDF structure" or broken cross-reference (xref) error?',
        answer:
          'Malformed PDF structure errors happen when interrupted downloads, scanner firmware bugs, legacy print drivers, or corrupt XMP packets break byte offsets in the PDF cross-reference (xref) table or truncate the trailing %%EOF marker, causing Adobe Acrobat and court CM/ECF portals to reject the file.',
      },
      {
        question: 'How does client-side pdf-lib re-serialization repair a corrupted PDF safely?',
        answer:
          'LegalBates parses the damaged file leniently inside browser RAM with zero server uploads, extracts every intact page object, and re-serializes them into a brand-new ISO-compliant PDF container with a freshly indexed xref table, clean Document Info, and valid %%EOF trailer.',
      },
      {
        question: 'Does repairing a malformed PDF alter my visible page layout or embedded fonts?',
        answer:
          'No. Valid page content streams, vector graphics, and embedded fonts are copied cleanly into the reconstructed PDF container without adding watermarks or altering page dimensions.',
      },
      {
        question: 'Can Repair PDF recover a completely truncated zero-byte file?',
        answer:
          'No recovery tool can recreate binary page streams that were never written to disk, so LegalBates reports an honest diagnostic error when valid page objects are absent. Read /guides/malformed-pdf-structure for deeper forensic troubleshooting.',
      },
    ],
  },
  {
    route: '/ocr',
    label: 'OCR PDF',
    shortLabel: 'OCR',
    category: 'Optimize & Repair',
    title: 'Free PDF OCR & Text Extraction Locally | LegalBates',
    description:
      'Extract text, audit searchable layers, and inspect scanned PDF pages locally in your browser with zero uploads, page-by-page output, and TXT export.',
    h1: 'PDF OCR & Text Extraction Workspace (Local Browser)',
    heroBadge: 'Zero-Upload Text Audit & OCR Prep',
    subtitle:
      'Inspect every page of a PDF for searchable text layers, extract clean plain text page-by-page, identify image-only scanned pages, and export `.txt` locally.',
    primaryKeyword: 'ocr',
    secondaryKeywords: ['pdf ocr online free', 'extract text from pdf locally', 'check if pdf is searchable'],
    ctaLabel: 'Extract Text & Download TXT',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'The OCR & Text Extraction workspace inspects every page of your PDF inside local browser memory via pdfjs-dist, extracting embedded text cleanly while flagging any image-only scanned pages that lack a searchable text layer.',
      'Copy extracted text per page, download a combined `.txt` transcript, or export a clean searchable text PDF summary without uploading confidential files to cloud OCR APIs.',
    ],
    examples: [
      { label: 'Searchability Audit', codeSample: 'Pages 1–3: Searchable (1,420 chars) | Page 4: Image Scan', useCase: 'Instantly find which pages in a packet need OCR before court filing.' },
      { label: 'Full Transcript Export', codeSample: 'Document.pdf -> Document_extracted.txt', useCase: 'Extract clean selectable text for quoting, indexing, or review.' },
    ],
    relatedRoutes: ['/ocr-pdf', '/pdf-to-markdown', '/pdf-to-word', '/scan-to-pdf'],
    faqs: [
      { question: 'How does LegalBates check whether a PDF is searchable?', answer: 'It parses every page locally with pdfjs-dist, counts real Unicode text characters per page, and clearly labels each page as Searchable Text or Image-Only Scan.' },
      { question: 'Can I copy or download all extracted text from a PDF?', answer: 'Yes. Review extracted text page-by-page in the workspace, copy it to your clipboard in one click, or download a UTF-8 `.txt` file.' },
      { question: 'Why does LegalBates avoid sending PDFs to remote cloud OCR servers?', answer: 'Uploading contracts, medical charts, or client filings to remote OCR APIs exposes confidential data. Everything here executes strictly inside your browser.' },
      { question: 'Can I also convert extracted PDF text directly into Word or Markdown?', answer: 'Yes—use /pdf-to-word for a `.docx` file or /pdf-to-markdown for structured `.md` output.' },
    ],
  },
  {
    route: '/ocr-pdf',
    label: 'OCR PDF Online',
    shortLabel: 'OCR PDF',
    category: 'Optimize & Repair',
    title: 'OCR PDF Free — Extract & Audit Text Locally | LegalBates',
    description:
      'Audit PDF searchability, extract text from multi-page documents, and generate clean TXT or searchable PDF exports locally inside your browser.',
    h1: 'OCR PDF & Searchable Text Inspector Locally',
    heroBadge: 'Client-Side PDF Text Engine · Zero Uploads',
    subtitle:
      'Extract text across all pages, detect unindexed scan pages, edit recognized transcripts, and export `.txt` or a clean searchable PDF locally.',
    primaryKeyword: 'ocr pdf',
    secondaryKeywords: ['ocr pdf online free', 'make pdf searchable text', 'pdf text extractor offline'],
    ctaLabel: 'Run Text Extraction & Export',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'OCR PDF scans every page of your loaded PDF inside browser memory to extract text blocks, report character density per page, and highlight image-only scan pages that cannot be searched with Ctrl+F.',
      'You can refine extracted text directly in the editor and export either a clean `.txt` file or a newly built text-searchable PDF document with zero server uploads.',
    ],
    examples: [
      { label: 'Batch Text Extraction', codeSample: 'Multi-Page PDF -> Structured Page-by-Page Text', useCase: 'Pull text from contracts, reports, and filings without Acrobat.' },
      { label: 'Searchable PDF Rebuild', codeSample: 'Extracted Transcript -> Clean Searchable PDF', useCase: 'Create a lightweight, fully Ctrl+F searchable text copy.' },
    ],
    relatedRoutes: ['/ocr', '/pdf-to-word', '/pdf-to-markdown', '/compress-pdf'],
    faqs: [
      { question: 'How does /ocr-pdf differ from /pdf-to-word?', answer: '/ocr-pdf focuses on page-by-page searchability auditing, raw text extraction, and `.txt` or clean searchable PDF export, while /pdf-to-word packages output as a Microsoft Word `.docx` file.' },
      { question: 'Does it tell me if a scanned page has zero embedded text?', answer: 'Yes. Any page with zero Unicode characters is flagged as an Image-Only Scan so you know immediately before e-filing.' },
      { question: 'Are there page limits or watermarks?', answer: 'No. Process PDFs up to 50 MB locally in your browser with zero watermarks or registration.' },
      { question: 'Is my PDF text sent to any AI or external server?', answer: 'Never. All text extraction runs 100% client-side in your browser.' },
    ],
  },
  {
    route: '/scan-to-pdf',
    label: 'Scan to PDF',
    shortLabel: 'Scan to PDF',
    category: 'Optimize & Repair',
    title: 'Scan to PDF Online Free — Photo Scans to PDF | LegalBates',
    description:
      'Turn phone scans, receipts, and camera photos into crisp multi-page PDF documents with optional high-contrast scan cleanup locally in your browser.',
    h1: 'Scan Documents & Photos to Clean PDF Locally',
    heroBadge: 'Document Scan Enhancer · Local Browser',
    subtitle:
      'Upload scanned photos or paper captures, apply optional high-contrast grayscale document enhancement, and compile into a neat US Letter or A4 PDF.',
    primaryKeyword: 'scan to pdf',
    secondaryKeywords: ['scan document to pdf online free', 'photo scan to pdf', 'receipt scan to pdf browser'],
    ctaLabel: 'Enhance Scans & Build PDF',
    acceptedFiles: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
    acceptLabel: 'Scanned images (JPG, PNG, WebP)',
    supportsMultiple: true,
    introParagraphs: [
      'Scan to PDF converts smartphone document captures, receipts, and flatbed images into crisp, uniformly sized PDF documents inside your browser. Choose Original Color, Clean Grayscale, or High-Contrast Black & White Document Scan mode to whiten paper backgrounds and sharpen ink.',
      'Every image is normalized onto US Letter or ISO A4 pages with clean margins and zero EXIF GPS data leakage—completely offline.',
    ],
    examples: [
      { label: 'High-Contrast Document Mode', codeSample: 'Phone Photo -> Crisp B&W Scan on US Letter PDF', useCase: 'Turn dim smartphone captures of signed forms into legible PDFs.' },
      { label: 'Multi-Page Receipt Packet', codeSample: '4 Receipt Photos -> 4-Page Expense Report PDF', useCase: 'Compile travel receipts into a single shareable PDF locally.' },
    ],
    relatedRoutes: ['/jpg-to-pdf', '/images-to-pdf', '/compress-pdf', '/evidence-photo-prep'],
    faqs: [
      { question: 'What does High-Contrast Document Scan mode do?', answer: 'It boosts paper contrast and converts dim shadows into clean grayscale or high-contrast ink using HTML5 Canvas so photographed paper reads like an office scanner.' },
      { question: 'Does Scan to PDF strip GPS location metadata from my phone photos?', answer: 'Yes. Re-rendering through HTML5 Canvas strips EXIF camera serials and GPS coordinates automatically before embedding into the PDF.' },
      { question: 'Can I combine multiple scanned pages into one PDF?', answer: 'Yes. Upload as many page images as you need, reorder them, and export one multi-page PDF.' },
      { question: 'Are my scanned documents uploaded to any cloud service?', answer: 'Never. Image enhancement and PDF assembly happen 100% locally in your browser.' },
    ],
  },

  // =========================================================================
  // CATEGORY 3: CONVERT TO PDF (6 TOOLS)
  // =========================================================================
  {
    route: '/jpg-to-pdf',
    label: 'JPG to PDF',
    shortLabel: 'JPG to PDF',
    category: 'Convert to PDF',
    title: 'JPG to PDF Converter Free — Local Browser | LegalBates',
    description:
      'Convert JPG and JPEG photos into a crisp multi-page PDF locally in your browser with custom page size, orientation, margins, and zero uploads.',
    h1: 'Convert JPG Images to PDF Locally in Your Browser',
    heroBadge: 'Local JPG to PDF · Zero Cloud Uploads',
    subtitle:
      'Drop one or more JPG/JPEG images, choose US Letter, A4, or Fit-to-Image sizing with custom margins, and export a clean PDF instantly.',
    primaryKeyword: 'jpg to pdf',
    secondaryKeywords: ['convert jpg to pdf free', 'jpeg to pdf online', 'combine jpg into one pdf'],
    ctaLabel: 'Convert JPG to PDF & Download',
    acceptedFiles: 'image/jpeg,.jpg,.jpeg,image/png,.png',
    acceptLabel: 'JPG / JPEG images (multiple supported)',
    supportsMultiple: true,
    introParagraphs: [
      'JPG to PDF turns single photos or multi-image batches into clean, printable PDF documents directly inside your browser. Choose Portrait or Landscape orientation, US Letter / A4 / Fit-to-Image sizing, and exact margin padding.',
      'Because images are processed strictly inside local browser memory, your personal photos, IDs, and scanned documents never touch a remote server.',
    ],
    examples: [
      { label: 'Multi-Photo Packet', codeSample: 'Photo1.jpg + Photo2.jpg -> Combined_Photos.pdf', useCase: 'Combine multiple JPEG pages into one clean PDF document.' },
      { label: 'Fit to US Letter', codeSample: 'JPG -> Centered US Letter (8.5×11 in) + 36pt Margin', useCase: 'Format camera images cleanly for printing or email attachment.' },
    ],
    relatedRoutes: ['/images-to-pdf', '/pdf-to-jpg', '/scan-to-pdf', '/evidence-photo-prep'],
    faqs: [
      { question: 'Can I combine multiple JPG images into one PDF file?', answer: 'Yes. Select multiple JPG files at once, reorder them if needed, and export them as consecutive pages in a single PDF.' },
      { question: 'What page sizes are supported for JPG to PDF?', answer: 'Choose US Letter (8.5×11 in), ISO A4, US Legal, or Fit-to-Image (exact photo dimensions with zero cropping).' },
      { question: 'Does converting JPG to PDF add watermarks?', answer: 'Never. LegalBates exports clean, watermark-free PDFs with zero daily conversion limits.' },
      { question: 'Are EXIF GPS coordinates removed from converted JPGs?', answer: 'Yes. When normalized through browser Canvas, hidden GPS and camera metadata are excluded from the resulting PDF.' },
    ],
  },
  {
    route: '/images-to-pdf',
    label: 'Images to PDF',
    shortLabel: 'Images to PDF',
    category: 'Convert to PDF',
    title: 'Images to PDF Free — PNG, JPG & WebP to PDF | LegalBates',
    description:
      'Convert PNG, JPG, WebP, and GIF images into a unified multi-page PDF locally in your browser with layout controls, reordering, and zero uploads.',
    h1: 'Convert PNG, JPG & WebP Images to PDF Locally',
    heroBadge: 'Multi-Format Image to PDF · Offline Engine',
    subtitle:
      'Combine mixed PNG screenshots, JPG photos, and WebP graphics into one neatly formatted PDF document completely inside your browser.',
    primaryKeyword: 'images to pdf',
    secondaryKeywords: ['png to pdf free', 'webp to pdf online', 'multiple images to pdf browser'],
    ctaLabel: 'Convert Images to PDF & Download',
    acceptedFiles: 'image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif',
    acceptLabel: 'PNG, JPG, WebP, or GIF images',
    supportsMultiple: true,
    introParagraphs: [
      'Images to PDF accepts mixed PNG, JPG, WebP, and GIF graphics in a single queue and compiles them into a cleanly formatted PDF. Reorder frames, pick Portrait or Landscape orientation, and configure white margin padding.',
      'All raster decoding and PDF embedding execute locally inside your browser with zero file uploads or watermarks.',
    ],
    examples: [
      { label: 'Screenshots to PDF', codeSample: 'Screen1.png + Screen2.webp -> Report_Screenshots.pdf', useCase: 'Turn mixed web screenshots into a single shareable PDF.' },
      { label: 'Mixed Photo Binder', codeSample: 'JPG + PNG Batch -> Uniform A4 / US Letter PDF', useCase: 'Normalize heterogeneous image formats into uniform pages.' },
    ],
    relatedRoutes: ['/jpg-to-pdf', '/scan-to-pdf', '/pdf-to-jpg', '/evidence-photo-prep'],
    faqs: [
      { question: 'Which image file formats can I convert to PDF?', answer: 'PNG, JPG/JPEG, WebP, and static GIF images are supported natively and can be mixed freely in the same PDF batch.' },
      { question: 'How are transparent PNG backgrounds handled?', answer: 'Transparent PNG areas are cleanly composited onto a crisp white page canvas so dark text and graphics print legibly.' },
      { question: 'Can I reorder images before exporting the PDF?', answer: 'Yes. Use the move-up and move-down buttons on each queued image card to set the exact page order.' },
      { question: 'Is there a limit on image conversions?', answer: 'No daily limit—process image batches up to 50 MB per session locally for free.' },
    ],
  },
  {
    route: '/word-to-pdf',
    label: 'Word to PDF',
    shortLabel: 'Word to PDF',
    category: 'Convert to PDF',
    title: 'Word to PDF Converter Free — DOCX Locally | LegalBates',
    description:
      'Convert Microsoft Word (.docx) and text documents into crisp, paginated PDF files locally in your browser with zero uploads and instant download.',
    h1: 'Convert Word (DOCX) to PDF Locally in Your Browser',
    heroBadge: 'Client-Side DOCX to PDF · Zero Uploads',
    subtitle:
      'Parse Microsoft Word `.docx` (or `.txt`) documents directly in browser RAM via OpenXML extraction and generate a clean, searchable PDF with zero server uploads.',
    primaryKeyword: 'word to pdf',
    secondaryKeywords: ['docx to pdf free online', 'convert word document to pdf offline', 'word to pdf no upload'],
    ctaLabel: 'Convert Word to PDF & Download',
    acceptedFiles: '.docx,.txt,.rtf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain',
    acceptLabel: 'Word (.docx) or plain text (.txt) file',
    introParagraphs: [
      'Word to PDF converts Microsoft Word `.docx` files directly inside your browser without uploading sensitive drafts, agreements, or resumes to cloud conversion servers. LegalBates unpacks the OpenXML `word/document.xml` structure locally via JSZip, preserves headings, paragraphs, and line spacing, and typesets a crisp searchable PDF via pdf-lib.',
      'Choose US Letter or ISO A4 page geometry, font family (Times Roman, Helvetica, or Courier), and margin width—plus test instantly with our built-in sample `.docx` document.',
    ],
    examples: [
      { label: 'DOCX Contract to PDF', codeSample: 'Service_Agreement.docx -> Service_Agreement.pdf', useCase: 'Lock Word drafts into searchable, clean PDFs without cloud upload.' },
      { label: 'Custom Typography & Paper', codeSample: 'Times-Roman 11pt · US Letter · 1.0 in Margins', useCase: 'Match standard business or legal formatting during conversion.' },
    ],
    relatedRoutes: ['/pdf-to-word', '/excel-to-pdf', '/powerpoint-to-pdf', '/html-to-pdf'],
    faqs: [
      { question: 'How does Word to PDF work without uploading my .docx file to a server?', answer: 'A `.docx` file is a standard ZIP archive containing `word/document.xml`. LegalBates reads that XML locally inside your browser using JSZip and renders paginated vector PDF pages via pdf-lib.' },
      { question: 'Is the exported PDF text fully selectable and searchable?', answer: 'Yes. Text is rendered as native vector PDF fonts so Ctrl+F search and copy-paste work perfectly.' },
      { question: 'Can I choose page size and font when converting Word to PDF?', answer: 'Yes. Select US Letter or A4 paper, Times Roman / Helvetica / Courier font families, and standard margins before exporting.' },
      { question: 'What if I have a complex Word file with floating macros or legacy .doc format?', answer: 'Modern `.docx` and `.txt` files work directly in browser memory; for legacy binary `.doc` files, save as `.docx` first in Word or LibreOffice before converting.' },
    ],
  },
  {
    route: '/powerpoint-to-pdf',
    label: 'PowerPoint to PDF',
    shortLabel: 'PPTX to PDF',
    category: 'Convert to PDF',
    title: 'PowerPoint to PDF Free — PPTX Locally | LegalBates',
    description:
      'Convert PowerPoint (.pptx) presentations into clean widescreen 16:9 PDF handouts locally in your browser with zero uploads and instant download.',
    h1: 'Convert PowerPoint (PPTX) Slides to PDF Locally',
    heroBadge: 'Client-Side PPTX to PDF · 16:9 Slides',
    subtitle:
      'Extract slides from PowerPoint `.pptx` decks locally in browser memory and build clean widescreen 16:9 or handout PDFs with zero server transmission.',
    primaryKeyword: 'powerpoint to pdf',
    secondaryKeywords: ['pptx to pdf free online', 'convert slides to pdf offline', 'ppt to pdf no upload'],
    ctaLabel: 'Convert PowerPoint to PDF & Download',
    acceptedFiles: '.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation',
    acceptLabel: 'PowerPoint (.pptx) presentation',
    introParagraphs: [
      'PowerPoint to PDF unpacks `.pptx` OpenXML slide archives (`ppt/slides/slide*.xml`) directly inside your browser in strict slide order and renders each slide onto crisp widescreen 16:9 PDF pages with titles, bullet points, and slide numbers.',
      'Ideal for sharing pitch decks, board slides, and classroom handouts without uploading confidential presentations to third-party servers.',
    ],
    examples: [
      { label: 'Widescreen Deck Export', codeSample: 'Quarterly_Review.pptx -> 16:9 Widescreen PDF', useCase: 'Convert pitch decks and internal slide decks into clean PDFs.' },
      { label: 'Printable Handout Layout', codeSample: 'Slide Titles + Structured Bullet Content + Page Numbers', useCase: 'Export readable slide summaries for printing and archiving.' },
    ],
    relatedRoutes: ['/pdf-to-powerpoint', '/word-to-pdf', '/excel-to-pdf', '/compress-pdf'],
    faqs: [
      { question: 'How does PowerPoint to PDF convert .pptx files locally?', answer: 'LegalBates parses each `ppt/slides/slideN.xml` file inside your `.pptx` ZIP container via JSZip and draws clean widescreen PDF slides locally with pdf-lib.' },
      { question: 'Does it preserve slide order and slide numbers?', answer: 'Yes. Slides are sorted numerically (Slide 1, 2, 3...) and include optional slide footer numbering.' },
      { question: 'Are confidential presentation decks ever uploaded?', answer: 'Never. Conversion executes 100% locally in your browser RAM with zero server transmission.' },
      { question: 'Can I test PowerPoint to PDF without uploading my own file first?', answer: 'Yes. Click Load Sample PPTX inside the workspace to generate and convert a sample 4-slide deck immediately.' },
    ],
  },
  {
    route: '/excel-to-pdf',
    label: 'Excel to PDF',
    shortLabel: 'Excel to PDF',
    category: 'Convert to PDF',
    title: 'Excel to PDF Converter Free — XLSX & CSV | LegalBates',
    description:
      'Convert Excel (.xlsx) workbooks and CSV spreadsheets into clean, grid-formatted Landscape or Portrait PDFs locally in your browser with zero uploads.',
    h1: 'Convert Excel (XLSX) & CSV Spreadsheets to PDF Locally',
    heroBadge: 'Client-Side XLSX & CSV to PDF · Zero Uploads',
    subtitle:
      'Parse `.xlsx` spreadsheets and `.csv` tables directly in browser memory and render clean, paginated PDF tables with headers and gridlines.',
    primaryKeyword: 'excel to pdf',
    secondaryKeywords: ['xlsx to pdf online free', 'csv to pdf converter', 'spreadsheet to pdf offline'],
    ctaLabel: 'Convert Spreadsheet to PDF & Download',
    acceptedFiles: '.xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv',
    acceptLabel: 'Excel (.xlsx) or CSV (.csv) spreadsheet',
    introParagraphs: [
      'Excel to PDF reads `.xlsx` OpenXML workbooks (`xl/sharedStrings.xml` and `xl/worksheets/sheet*.xml`) and standard `.csv` files directly inside your browser, transforming rows and columns into crisp, grid-lined PDF tables.',
      'Switch between Landscape (recommended for wide financial tables) and Portrait US Letter or A4 layouts, keeping sensitive payroll, budgets, and ledger exports completely private.',
    ],
    examples: [
      { label: 'Financial Ledger XLSX', codeSample: 'Q4_Ledger.xlsx -> Landscape Grid Table PDF', useCase: 'Share formatted financial spreadsheets without exposing formulas.' },
      { label: 'CSV Data Export', codeSample: 'Audit_Export.csv -> Paginated Header-Repeated PDF', useCase: 'Turn raw CSV exports into readable multi-page reports.' },
    ],
    relatedRoutes: ['/pdf-to-excel', '/word-to-pdf', '/powerpoint-to-pdf', '/html-to-pdf'],
    faqs: [
      { question: 'Does Excel to PDF support both .xlsx and .csv files?', answer: 'Yes. Drop either an `.xlsx` workbook or a comma-separated `.csv` file and LegalBates parses rows and columns locally.' },
      { question: 'Should I use Landscape or Portrait orientation for spreadsheets?', answer: 'Landscape (11 × 8.5 in) is selected by default so wider multi-column tables fit comfortably without cramped cells.' },
      { question: 'Do table headers repeat across multiple pages?', answer: 'Yes. The top header row is automatically repeated at the top of each continuation page for readability.' },
      { question: 'Are financial spreadsheets ever sent to an external server?', answer: 'Never. Parsing and PDF rendering happen 100% inside your local browser.' },
    ],
  },
  {
    route: '/html-to-pdf',
    label: 'HTML to PDF',
    shortLabel: 'HTML to PDF',
    category: 'Convert to PDF',
    title: 'HTML to PDF Converter Free — Local Browser | LegalBates',
    description:
      'Convert HTML files or pasted HTML markup into clean, paginated, searchable PDF documents locally in your browser with zero uploads or tracking.',
    h1: 'Convert HTML Code or Files to PDF Locally',
    heroBadge: 'Local HTML to PDF · Safe DOM Parser',
    subtitle:
      'Paste HTML markup or upload an `.html` file to extract headings, paragraphs, lists, and tables into a clean vector PDF directly in your browser.',
    primaryKeyword: 'html to pdf',
    secondaryKeywords: ['convert html file to pdf free', 'webpage html to pdf offline', 'html code to pdf browser'],
    ctaLabel: 'Convert HTML to PDF & Download',
    acceptedFiles: '.html,.htm,text/html',
    acceptLabel: 'HTML file (.html, .htm) or paste HTML below',
    introParagraphs: [
      'HTML to PDF parses uploaded `.html` files or pasted markup safely using the browser DOMParser (without executing scripts) and compiles semantic headings, paragraphs, bullet lists, and tables into a clean multi-page vector PDF.',
      'Ideal for archiving invoices, email receipts, compliance notices, and documentation snapshots completely offline.',
    ],
    examples: [
      { label: 'Invoice HTML to PDF', codeSample: 'invoice.html -> Clean US Letter Printable PDF', useCase: 'Archive HTML receipts and order confirmations into PDF.' },
      { label: 'Paste Markup Directly', codeSample: '<h1>Title</h1><p>Body...</p> -> Searchable PDF', useCase: 'Generate clean PDFs directly from HTML snippets.' },
    ],
    relatedRoutes: ['/word-to-pdf', '/pdf-to-markdown', '/excel-to-pdf', '/compress-pdf'],
    faqs: [
      { question: 'Can I paste HTML directly without uploading a file?', answer: 'Yes. Paste any HTML markup into the built-in HTML editor or load an `.html` file from disk.' },
      { question: 'Does HTML to PDF run untrusted JavaScript inside uploaded HTML?', answer: 'No. Markup is parsed safely with DOMParser (`text/html`) so `<script>` tags are stripped and never executed.' },
      { question: 'Is the output PDF searchable text?', answer: 'Yes. Text is embedded as native vector fonts via pdf-lib so every word stays selectable and Ctrl+F searchable.' },
      { question: 'Can I choose US Letter or A4 output size?', answer: 'Yes. Switch between US Letter and ISO A4 paper sizes before exporting.' },
    ],
  },

  // =========================================================================
  // CATEGORY 4: CONVERT FROM PDF (6 TOOLS)
  // =========================================================================
  {
    route: '/pdf-to-jpg',
    label: 'PDF to JPG',
    shortLabel: 'PDF to JPG',
    category: 'Convert from PDF',
    title: 'PDF to JPG Converter Free — High-DPI Local | LegalBates',
    description:
      'Convert every page of a PDF into crisp high-resolution JPG images or a single ZIP archive locally in your browser with zero uploads or watermarks.',
    h1: 'Convert PDF Pages to High-Quality JPG Images Locally',
    heroBadge: 'Local PDF to JPG · 150–300 DPI + ZIP',
    subtitle:
      'Render PDF pages via pdfjs-dist and HTML5 Canvas into sharp `.jpg` images at selectable resolution (150, 200, or 300 DPI), downloadable individually or as a ZIP.',
    primaryKeyword: 'pdf to jpg',
    secondaryKeywords: ['convert pdf to jpg online free', 'pdf to jpeg high resolution', 'extract pdf pages as images'],
    ctaLabel: 'Convert PDF to JPG Images',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'PDF to JPG renders every page of your PDF inside local browser memory using pdfjs-dist and HTML5 Canvas, outputting crisp `.jpg` images with live thumbnail previews. Download individual pages or bundle all pages into one `.zip` archive via JSZip.',
      'Select 150 DPI for fast web sharing, 200 DPI for presentations, or 300 DPI for print-grade clarity—all with zero cloud uploads.',
    ],
    examples: [
      { label: 'Presentation Slide Export', codeSample: 'Deck.pdf -> Page_001.jpg .. Page_012.jpg (ZIP)', useCase: 'Turn PDF pages into crisp images for decks or messaging.' },
      { label: '300-DPI Archival JPGs', codeSample: 'Quality 92% · 300 DPI -> High-Detail JPEGs', useCase: 'Export sharp visual snapshots of charts, maps, or flyers.' },
    ],
    relatedRoutes: ['/jpg-to-pdf', '/images-to-pdf', '/pdf-to-powerpoint', '/compress-pdf'],
    faqs: [
      { question: 'Can I download all converted JPG pages at once?', answer: 'Yes. Multi-page PDFs automatically offer a single-click "Download All as ZIP" package alongside individual per-page JPG download buttons.' },
      { question: 'What DPI resolution should I pick for PDF to JPG?', answer: '150 DPI is crisp and lightweight for screens and email, while 300 DPI delivers print-ready detail for small text and diagrams.' },
      { question: 'Can I convert only specific pages to JPG?', answer: 'Yes. Leave Page Range empty for all pages, or specify pages like 1-2, 5 to render only those pages.' },
      { question: 'Are converted images stored on any server?', answer: 'No. Every canvas render and JPEG encode happens locally in your browser and clears when you close the tab.' },
    ],
  },
  {
    route: '/pdf-to-word',
    label: 'PDF to Word',
    shortLabel: 'PDF to Word',
    category: 'Convert from PDF',
    title: 'PDF to Word Converter Free — DOCX Locally | LegalBates',
    description:
      'Convert PDF documents into editable Microsoft Word (.docx) files locally in your browser with zero uploads, clean paragraph flow, and fast download.',
    h1: 'Convert PDF to Editable Word (DOCX) Locally',
    heroBadge: 'Client-Side PDF to DOCX · Zero Uploads',
    subtitle:
      'Extract structured paragraphs and headings from PDFs via pdfjs-dist and package a genuine editable `.docx` Word document inside your browser.',
    primaryKeyword: 'pdf to word',
    secondaryKeywords: ['convert pdf to docx online free', 'pdf to editable word offline', 'pdf to word no upload'],
    ctaLabel: 'Convert PDF to Word (.docx)',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'PDF to Word extracts selectable text lines and paragraphs page-by-page using pdfjs-dist and assembles a standards-compliant Microsoft Word `.docx` OpenXML package locally via JSZip—ready to open in Microsoft Word, Google Docs, or LibreOffice.',
      'Your sensitive contracts, briefs, and reports never touch a remote conversion server.',
    ],
    examples: [
      { label: 'Editable Contract Draft', codeSample: 'Contract.pdf -> Contract.docx (Editable Paragraphs)', useCase: 'Recover clean editable text from a finalized PDF.' },
      { label: 'Page-Break Preservation', codeSample: 'Multi-Page PDF -> Page-Separated Word Document', useCase: 'Keep clear page boundaries when editing converted documents.' },
    ],
    relatedRoutes: ['/word-to-pdf', '/pdf-to-markdown', '/pdf-to-excel', '/ocr-pdf'],
    faqs: [
      { question: 'Will the exported .docx file open cleanly in Microsoft Word and Google Docs?', answer: 'Yes. LegalBates generates a valid Office OpenXML `.docx` archive containing proper `[Content_Types].xml`, relationships, and `word/document.xml`.' },
      { question: 'Does PDF to Word work on scanned image-only PDFs?', answer: 'Digital PDFs with embedded text convert directly with high accuracy. If a PDF is image-only, the tool notifies you which pages contain zero embedded text.' },
      { question: 'Are there any watermarks or page limits?', answer: 'No. Convert PDFs up to 50 MB locally in your browser completely free with zero watermarks.' },
      { question: 'Does PDF to Word upload my document to the cloud?', answer: 'Never. All text extraction and `.docx` packaging run strictly inside your browser.' },
    ],
  },
  {
    route: '/pdf-to-powerpoint',
    label: 'PDF to PowerPoint',
    shortLabel: 'PDF to PPTX',
    category: 'Convert from PDF',
    title: 'PDF to PowerPoint Free — PPTX Slides Locally | LegalBates',
    description:
      'Convert PDF pages into an editable PowerPoint (.pptx) presentation deck locally in your browser with crisp slide visuals and zero cloud uploads.',
    h1: 'Convert PDF Pages to PowerPoint (PPTX) Locally',
    heroBadge: 'Local PDF to PPTX · 16:9 Slide Deck',
    subtitle:
      'Render each PDF page cleanly onto widescreen slides and package a valid `.pptx` PowerPoint presentation locally in browser memory.',
    primaryKeyword: 'pdf to powerpoint',
    secondaryKeywords: ['convert pdf to pptx online free', 'pdf to slides offline', 'pdf to ppt no upload'],
    ctaLabel: 'Convert PDF to PowerPoint (.pptx)',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'PDF to PowerPoint converts every page of your PDF into a dedicated slide inside a genuine `.pptx` OpenXML presentation file. Each page is rendered cleanly via pdfjs-dist onto crisp slide graphics so layouts, charts, and typography stay visually faithful in PowerPoint, Keynote, and Google Slides.',
      'All slide rendering and `.pptx` archive assembly run 100% locally in your browser with zero uploads.',
    ],
    examples: [
      { label: 'Board Deck Recovery', codeSample: 'Presentation.pdf -> Presentation.pptx (1 Slide/Page)', useCase: 'Turn PDF slide handouts back into a presentable `.pptx` deck.' },
      { label: 'Exhibit Visual Slides', codeSample: 'Charts.pdf -> Widescreen 16:9 PowerPoint Deck', useCase: 'Drop multi-page PDF graphics straight into courtroom or client decks.' },
    ],
    relatedRoutes: ['/powerpoint-to-pdf', '/pdf-to-jpg', '/pdf-to-word', '/merge-pdf'],
    faqs: [
      { question: 'Does the exported .pptx open in Microsoft PowerPoint and Google Slides?', answer: 'Yes. LegalBates builds a standards-compliant OpenXML `.pptx` presentation package containing proper slide relationships, layout masters, and embedded slide visuals.' },
      { question: 'How many slides are created from my PDF?', answer: 'One widescreen slide is generated for every page in your PDF (or every page in your selected range).' },
      { question: 'Are charts and formatting preserved?', answer: 'Yes. Rendering each PDF page at high resolution onto its slide preserves exact charts, tables, fonts, and visual layout.' },
      { question: 'Are my presentations uploaded anywhere?', answer: 'No. Everything runs locally inside your browser with zero network upload.' },
    ],
  },
  {
    route: '/pdf-to-excel',
    label: 'PDF to Excel',
    shortLabel: 'PDF to Excel',
    category: 'Convert from PDF',
    title: 'PDF to Excel Converter Free — XLSX & CSV | LegalBates',
    description:
      'Extract tabular data from PDF statements and reports into Microsoft Excel (.xlsx) and CSV spreadsheets locally in your browser with zero uploads.',
    h1: 'Convert PDF Tables to Excel (XLSX) & CSV Locally',
    heroBadge: 'Local PDF to XLSX & CSV · Table Extractor',
    subtitle:
      'Detect row and column coordinates from PDF text streams via pdfjs-dist and export clean `.xlsx` workbooks or `.csv` files directly in your browser.',
    primaryKeyword: 'pdf to excel',
    secondaryKeywords: ['convert pdf to xlsx online free', 'extract pdf table to csv', 'pdf to spreadsheet offline'],
    ctaLabel: 'Extract Tables to Excel (.xlsx)',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file with tabular text',
    introParagraphs: [
      'PDF to Excel analyzes the exact X/Y coordinates of text items across every PDF page to reconstruct rows and columns into a structured spreadsheet preview. Export a genuine Microsoft Excel `.xlsx` workbook or clean `.csv` file locally in one click.',
      'Perfect for bank statements, invoices, financial schedules, and audit tables that must never be uploaded to third-party web converters.',
    ],
    examples: [
      { label: 'Invoice Line Items', codeSample: 'Invoice.pdf -> Structured .xlsx + .csv Rows', useCase: 'Pull line items and totals into Excel for accounting reconciliation.' },
      { label: 'Multi-Page Schedules', codeSample: 'PDF Coordinate Grouping -> Column-Aligned Sheet', useCase: 'Convert multi-page PDF data tables without manual re-typing.' },
    ],
    relatedRoutes: ['/excel-to-pdf', '/pdf-to-word', '/pdf-to-markdown', '/ocr-pdf'],
    faqs: [
      { question: 'How does PDF to Excel detect columns inside a PDF?', answer: 'It groups text items sharing the same baseline Y coordinate into rows, then splits columns whenever horizontal gaps exceed the spacing threshold.' },
      { question: 'Can I download both Excel (.xlsx) and CSV formats?', answer: 'Yes. Choose `.xlsx` (genuine OpenXML spreadsheet) or `.csv` (UTF-8 comma-separated values) right inside the export panel.' },
      { question: 'Can I preview extracted rows before downloading?', answer: 'Yes. The workspace displays a live table preview of extracted rows and columns immediately after loading your PDF.' },
      { question: 'Is it safe to convert bank statements or payroll PDFs here?', answer: 'Yes. Every coordinate parse and `.xlsx` build executes 100% locally in browser RAM with zero server upload.' },
    ],
  },
  {
    route: '/pdf-to-pdfa',
    label: 'PDF to PDF/A',
    shortLabel: 'PDF to PDF/A',
    category: 'Convert from PDF',
    title: 'PDF to PDF/A Converter Free — Archival ISO | LegalBates',
    description:
      'Convert standard PDFs into archival PDF/A-1b or PDF/A-2b format with embedded XMP identification metadata and flattened forms in your browser.',
    h1: 'Convert PDF to Archival PDF/A Format Locally',
    heroBadge: 'ISO 19005 Archival Prep · Local Browser',
    subtitle:
      'Prepare long-term archival PDFs by flattening interactive form fields, embedding PDF/A-1b XMP identification metadata, and saving a clean self-contained PDF.',
    primaryKeyword: 'pdf to pdfa',
    secondaryKeywords: ['convert pdf to pdf/a online free', 'pdfa archival converter offline', 'pdf/a-1b court filing'],
    ctaLabel: 'Convert to PDF/A & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'PDF to PDF/A prepares documents for long-term archiving and strict court or government filing systems that request PDF/A-1b or PDF/A-2b metadata conformance. LegalBates flattens AcroForm fields, removes external script actions, and embeds standard `pdfaid:part` and `pdfaid:conformance` XMP identification streams.',
      'You can also choose raster-flattened archival rendering when maximum visual immutability across decades is required—all locally in your browser.',
    ],
    examples: [
      { label: 'PDF/A-1b Vector Archive', codeSample: 'Flatten Forms + Inject XMP pdfaid:1B -> Archival PDF', useCase: 'Standardize filings and records for long-term repository ingestion.' },
      { label: 'PDF/A-2b Visual Lock', codeSample: '200-DPI Flattened Pages + XMP pdfaid:2B', useCase: 'Eliminate missing-font risks on mixed-font legacy scans.' },
    ],
    relatedRoutes: ['/repair-pdf', '/compress-pdf', '/sanitize-pdf-metadata', '/normalize-pdf-margins'],
    faqs: [
      { question: 'What is PDF/A used for?', answer: 'PDF/A (ISO 19005) is an archival subset of PDF designed so documents remain visually identical and self-contained for long-term legal, government, and records retention.' },
      { question: 'What changes when converting a PDF to PDF/A here?', answer: 'Interactive forms are flattened, external JavaScript actions are excluded, and a valid PDF/A XMP identification packet (`pdfaid:part` and `pdfaid:conformance`) is embedded.' },
      { question: 'Should I choose Vector PDF/A or Flattened Visual PDF/A?', answer: 'Choose Vector PDF/A to keep searchable text intact; choose Flattened Visual PDF/A if the source uses exotic unembedded fonts that must look identical everywhere.' },
      { question: 'Are archival records uploaded to any server?', answer: 'Never. Conversion executes 100% inside your local browser.' },
    ],
  },
  {
    route: '/pdf-to-markdown',
    label: 'PDF to Markdown',
    shortLabel: 'PDF to MD',
    category: 'Convert from PDF',
    title: 'PDF to Markdown Free — Clean .md Locally | LegalBates',
    description:
      'Export PDFs to clean Markdown preserving tables and headings for LLMs, RAG pipelines, and NotebookLM locally in your browser without cloud uploads.',
    h1: 'Convert PDF to Clean Markdown (.md) Locally',
    heroBadge: 'Local PDF to Markdown · LLMs, RAG & NotebookLM',
    subtitle:
      'Extract structured headings, tables, bullet lists, and paragraphs from any PDF into clean `.md` Markdown for LLMs, RAG pipelines, and NotebookLM—100% locally in your browser.',
    primaryKeyword: 'pdf to markdown',
    secondaryKeywords: ['convert pdf to md online free', 'pdf to markdown for llm rag notebooklm', 'extract markdown from pdf'],
    ctaLabel: 'Download Markdown (.md)',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'PDF to Markdown analyzes font sizes and line spacing from pdfjs-dist text items to automatically infer `#` / `##` headings, tables, bullet points, and clean paragraph breaks—producing ready-to-ingest `.md` output for LLMs, RAG pipelines, and NotebookLM.',
      'Preview and edit the generated Markdown right inside the browser, copy to clipboard in one click, or save a `.md` file locally without cloud leaks.',
    ],
    examples: [
      { label: 'LLM, RAG & NotebookLM Ingestion', codeSample: 'Brief.pdf -> Clean Headings & Tables (.md)', useCase: 'Preserve structure for LLMs, RAG vector pipelines, and NotebookLM with zero cloud uploads.' },
      { label: 'Clean Text for Pipelines', codeSample: 'Optional Page Dividers (---) + Clean UTF-8 Markdown', useCase: 'Prepare clean structured documents without server uploads.' },
    ],
    relatedRoutes: ['/pdf-to-word', '/ocr', '/html-to-pdf', '/pdf-to-excel'],
    faqs: [
      { question: 'How does PDF to Markdown detect headings?', answer: 'LegalBates compares each text line font height against the document median font size—automatically formatting larger titles as Markdown `#` and `##` headings.' },
      { question: 'Can I include or omit page-break markers in the Markdown?', answer: 'Yes. Toggle "Include Page Dividers" to insert clean `---` / `<!-- Page N -->` separators or continuous prose.' },
      { question: 'Can I copy the Markdown without downloading a file?', answer: 'Yes. Click Copy Markdown to copy the full formatted output straight to your clipboard.' },
      { question: 'Is my PDF uploaded anywhere during Markdown conversion?', answer: 'Never. All parsing runs locally in your browser via pdfjs-dist.' },
    ],
  },

  // =========================================================================
  // CATEGORY 5: EDIT, SIGN, STAMP & SECURITY (9 TOOLS)
  // =========================================================================
  {
    route: '/add-page-numbers-pdf',
    label: 'Add Page Numbers to PDF',
    shortLabel: 'Page Numbers',
    category: 'Edit, Sign & Security',
    title: 'Add Page Numbers to PDF Free — Local Browser | LegalBates',
    description:
      'Insert clean page numbers (1, Page 1 of N, or custom prefix) in any header or footer position of a PDF locally in your browser with zero uploads.',
    h1: 'Add Page Numbers to a PDF Locally in Your Browser',
    heroBadge: 'Local PDF Pagination · 6 Margin Zones',
    subtitle:
      'Stamp crisp vector page numbers in Top or Bottom Left, Center, or Right margins with customizable formats, starting number, and font styling.',
    primaryKeyword: 'add page numbers pdf',
    secondaryKeywords: ['number pdf pages online free', 'insert page numbers in pdf', 'paginate pdf offline'],
    ctaLabel: 'Add Page Numbers & Download PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Add Page Numbers to PDF stamps clean vector pagination (`1`, `Page 1 of 10`, `1 / 10`, or custom prefix) across every page of your PDF inside local browser memory. Optionally skip the cover page so page numbering begins cleanly on page 2.',
      'Need formal legal prefixes like `DEF-000001` across multiple files? Switch anytime to our dedicated Bates Numbering workspace at /bates-stamp-pdf.',
    ],
    examples: [
      { label: 'Standard Report Footer', codeSample: 'Page 1 of 12 · Bottom-Center · Helvetica 10pt', useCase: 'Paginate reports, proposals, and handouts cleanly.' },
      { label: 'Skip Cover Sheet', codeSample: 'Skip Page 1 -> Start "1" on Page 2', useCase: 'Keep title pages unnumbered while numbering body pages.' },
    ],
    relatedRoutes: ['/bates-stamp-pdf', '/watermark-pdf', '/merge-pdf', '/organize-pdf'],
    faqs: [
      { question: 'Can I skip the cover page when adding page numbers?', answer: 'Yes. Check "Skip first page (cover page)" so numbering starts on page 2 without marking your title sheet.' },
      { question: 'Which page number formats are available?', answer: 'Choose simple digits (`1`), `Page 1 of N`, `1 / N`, or `- 1 -`, plus customize the starting number, font family, size, and margin position.' },
      { question: 'Does adding page numbers keep PDF text searchable?', answer: 'Yes. Page numbers are stamped as native vector fonts via pdf-lib without rasterizing existing text.' },
      { question: 'What is the difference between Add Page Numbers and Bates Stamping?', answer: 'Page numbers label a single document (`Page 1 of 10`), whereas Bates stamping (/bates-stamp-pdf) adds zero-padded legal identifiers (`PROD-000001`) continuously across multi-file productions.' },
    ],
  },
  {
    route: '/watermark-pdf',
    label: 'Watermark PDF',
    shortLabel: 'Watermark PDF',
    category: 'Edit, Sign & Security',
    title: 'Watermark PDF Online Free — Custom Stamps | LegalBates',
    description:
      'Add custom diagonal text watermarks, DRAFT or CONFIDENTIAL banners, and opacity controls to any PDF locally in your browser with zero uploads.',
    h1: 'Add Custom Text Watermarks to a PDF Locally',
    heroBadge: 'Local PDF Watermarker · Zero Uploads',
    subtitle:
      'Stamp DRAFT, CONFIDENTIAL, DO NOT COPY, or any custom text across all pages with adjustable opacity, font size, color, and diagonal or margin placement.',
    primaryKeyword: 'watermark pdf',
    secondaryKeywords: ['add watermark to pdf free', 'stamp draft on pdf', 'confidential watermark pdf browser'],
    ctaLabel: 'Apply Watermark & Download PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Watermark PDF overlays crisp vector text watermarks across every page of your PDF inside your local browser. Customize the watermark wording, choose Diagonal Center, Top Header, or Bottom Footer placement, and tune opacity (10%–90%), color, and font size.',
      'For formal court protective-order designations paired with Bates numbering, you can also launch /privilege-watermark-pdf.',
    ],
    examples: [
      { label: 'Diagonal Draft Overlay', codeSample: 'DRAFT — INTERNAL REVIEW · 45° · 22% Opacity', useCase: 'Mark unfinished proposals and contracts clearly before circulation.' },
      { label: 'Confidential Copy Stamp', codeSample: 'CONFIDENTIAL — DO NOT DISTRIBUTE · Crimson', useCase: 'Deter unauthorized forwarding on sensitive PDFs.' },
    ],
    relatedRoutes: ['/privilege-watermark-pdf', '/add-page-numbers-pdf', '/sign-pdf', '/protect-pdf'],
    faqs: [
      { question: 'Can I adjust the transparency (opacity) of the PDF watermark?', answer: 'Yes. Slide watermark opacity from 10% subtle background tint up to 90% bold foreground stamp.' },
      { question: 'Does LegalBates add its own branding watermark to my PDF?', answer: 'Never. Only the custom watermark text you enter is stamped onto your document.' },
      { question: 'Can I place the watermark diagonally across the center of every page?', answer: 'Yes. Diagonal 45° Center is the default mode, alongside Top Header and Bottom Footer banner options.' },
      { question: 'Are watermarked PDFs uploaded anywhere?', answer: 'No. Stamping executes 100% locally in browser memory via pdf-lib.' },
    ],
  },
  {
    route: '/edit-pdf',
    label: 'Edit PDF',
    shortLabel: 'Edit PDF',
    category: 'Edit, Sign & Security',
    title: 'Edit PDF Online Free — Add Text & Highlights | LegalBates',
    description:
      'Add text notes, callout boxes, highlights, and whiteout patches directly onto PDF pages locally in your browser with live preview and zero uploads.',
    h1: 'Edit PDF — Add Text, Highlights & Annotations Locally',
    heroBadge: 'Local PDF Editor · Visual Preview',
    subtitle:
      'Place crisp text labels, colored highlight bars, bordered callouts, or whiteout cover patches onto any page of a PDF directly in your browser.',
    primaryKeyword: 'edit pdf',
    secondaryKeywords: ['edit pdf online free no watermark', 'add text to pdf locally', 'annotate pdf browser'],
    ctaLabel: 'Save Edited PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Edit PDF lets you add custom text notes, highlight key clauses, draw callout boxes, or cover typos with whiteout patches right inside your browser—with a live page canvas preview so you can click directly on the page to position each edit.',
      'Every edit is embedded cleanly into the PDF via pdf-lib with zero watermarks, zero sign-up prompts, and zero server uploads.',
    ],
    examples: [
      { label: 'Add Text Annotation', codeSample: 'Page 1 · Click Position -> Embed Helvetica/Times Text', useCase: 'Fill dates, names, or review notes onto non-fillable PDFs.' },
      { label: 'Highlight & Callout Box', codeSample: 'Yellow Highlight Bar + Bordered Review Note', useCase: 'Draw attention to clauses during document review.' },
    ],
    relatedRoutes: ['/sign-pdf', '/pdf-forms', '/redact-pdf', '/watermark-pdf'],
    faqs: [
      { question: 'How do I position text on a specific spot in the PDF?', answer: 'Click anywhere on the live PDF page preview to set the exact X/Y placement, type your text, click Add Annotation, and repeat for as many edits as needed.' },
      { question: 'Can I undo or remove an annotation before exporting?', answer: 'Yes. Every added text, highlight, or box edit appears in the active edits list with a one-click Delete button.' },
      { question: 'Does Edit PDF work on multi-page documents?', answer: 'Yes. Switch between pages using the Previous/Next page controls and add edits to any page before saving once.' },
      { question: 'Should I use Edit PDF whiteout for confidential redaction?', answer: 'No—whiteout patches only cover text visually. For permanent, irreversible removal of SSNs or secrets, always use /redact-pdf.' },
    ],
  },
  {
    route: '/pdf-forms',
    label: 'PDF Forms',
    shortLabel: 'PDF Forms',
    category: 'Edit, Sign & Security',
    title: 'Fill PDF Forms Online Free — AcroForm Local | LegalBates',
    description:
      'Inspect, fill out, and flatten interactive PDF AcroForm fields (text inputs, checkboxes, dropdowns) locally in your browser with zero uploads.',
    h1: 'Fill & Flatten Interactive PDF Forms Locally',
    heroBadge: 'Local AcroForm Filler · Flatten Ready',
    subtitle:
      'Automatically detect fillable PDF text inputs, checkboxes, radio groups, and dropdowns, complete them in a clean form list, and optionally flatten before saving.',
    primaryKeyword: 'pdf forms',
    secondaryKeywords: ['fill pdf form online free', 'flatten pdf form fields', 'edit acroform pdf browser'],
    ctaLabel: 'Save Filled PDF Form',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'Fillable PDF form',
    introParagraphs: [
      'PDF Forms reads embedded AcroForm fields from tax forms, court applications, HR onboarding packets, and government PDFs directly inside your browser—presenting every text box, checkbox, and dropdown in a clean, accessible editor.',
      'Check "Flatten form fields on export" to lock filled answers permanently into the page appearance so downstream recipients cannot accidentally modify your entries.',
    ],
    examples: [
      { label: 'Fill & Flatten Application', codeSample: 'AcroForm Inputs -> Filled + Flattened Read-Only PDF', useCase: 'Complete fillable PDFs cleanly and lock values before submission.' },
      { label: 'Keep Editable Form', codeSample: 'Fill Draft Fields -> Save Still-Editable PDF Form', useCase: 'Save partial form progress to finish or review later.' },
    ],
    relatedRoutes: ['/sign-pdf', '/edit-pdf', '/protect-pdf', '/unlock-pdf'],
    faqs: [
      { question: 'What types of PDF form fields are supported?', answer: 'Text inputs, checkboxes, dropdown select menus, and radio button groups defined in standard PDF AcroForms are detected and editable locally.' },
      { question: 'What does flattening a PDF form do?', answer: 'Flattening converts live interactive form inputs into permanent static page content so values display reliably in every viewer and cannot be altered accidentally.' },
      { question: 'What if my PDF form has no interactive AcroForm fields?', answer: 'If a PDF is a flat scan without form fields, click "Open in Edit PDF" to place text answers directly onto the page.' },
      { question: 'Can I test PDF Forms right away?', answer: 'Yes. Click Load Sample Fillable Form to inspect, fill, and export a realistic interactive PDF form locally.' },
    ],
  },
  {
    route: '/sign-pdf',
    label: 'Sign PDF',
    shortLabel: 'Sign PDF',
    category: 'Edit, Sign & Security',
    title: 'Sign PDF Online Free — Draw or Type Locally | LegalBates',
    description:
      'Draw, type, or upload your signature and place it cleanly onto any PDF page with optional date stamp locally in your browser with zero uploads.',
    h1: 'Sign PDF Documents Locally in Your Browser',
    heroBadge: 'Zero-Upload PDF Signer · Draw or Type',
    subtitle:
      'Draw a handwritten signature on the canvas pad, generate a styled typed signature, or upload a signature PNG, click the page to position it, and download immediately.',
    primaryKeyword: 'sign pdf',
    secondaryKeywords: ['sign pdf online free no signup', 'add signature to pdf locally', 'draw signature on pdf'],
    ctaLabel: 'Apply Signature & Download PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file to sign',
    introParagraphs: [
      'Sign PDF lets you sign agreements, waivers, consent forms, and approvals directly inside your browser without creating an account or uploading private contracts to e-signature clouds. Draw with your mouse or trackpad, type a clean ink signature, or upload a transparent PNG signature image.',
      'Click directly on the live PDF preview to place your signature and optional signing date stamp, adjust scale, and export a clean signed PDF instantly.',
    ],
    examples: [
      { label: 'Handwritten Canvas Pad', codeSample: 'Draw Signature + Auto Date Stamp -> Bottom-Right', useCase: 'Sign NDAs, lease forms, and authorizations in seconds.' },
      { label: 'Typed Ink Signature', codeSample: 'Blue or Black Ink Style + Scale Slider', useCase: 'Create a neat signature when signing from a laptop without a stylus.' },
    ],
    relatedRoutes: ['/pdf-forms', '/edit-pdf', '/protect-pdf', '/merge-pdf'],
    faqs: [
      { question: 'Can I draw my signature with a mouse, trackpad, or touchscreen?', answer: 'Yes. The built-in HTML5 signature pad supports smooth pointer drawing in Black, Navy, or Dark Blue ink, plus a Clear button to retry.' },
      { question: 'Can I automatically add today’s date beneath my signature?', answer: 'Yes. Toggle "Include signing date stamp" to print the date neatly right below your signature.' },
      { question: 'Can I choose which page and spot my signature appears on?', answer: 'Yes. Navigate to any page on the live PDF preview and click where you want the signature placed.' },
      { question: 'Is my signature image saved or uploaded anywhere?', answer: 'Never. Your signature exists only in local browser memory while you sign and is discarded when you close the page.' },
    ],
  },
  {
    route: '/unlock-pdf',
    label: 'Unlock PDF',
    shortLabel: 'Unlock PDF',
    category: 'Edit, Sign & Security',
    title: 'Unlock PDF Online Free — Remove Restrictions | LegalBates',
    description:
      'Remove owner printing and copying restrictions or decrypt authorized password-protected PDFs locally inside your browser with zero cloud uploads.',
    h1: 'Unlock PDF Restrictions & Decrypt Authorized PDFs Locally',
    heroBadge: 'Local PDF Unlocker · Owner & User Unlock',
    subtitle:
      'Remove print, copy, and edit restriction locks from authorized PDFs—or unlock password-protected PDFs using your known password—completely inside your browser.',
    primaryKeyword: 'unlock pdf',
    secondaryKeywords: ['remove pdf password restrictions free', 'unlock pdf printing copying', 'decrypt pdf offline'],
    ctaLabel: 'Unlock PDF & Download Clean Copy',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'Restricted or password-protected PDF',
    introParagraphs: [
      'Unlock PDF strips owner-level printing, copying, and editing restrictions from authorized PDFs directly inside your browser. If a document requires a user open password, enter your known password to decrypt it locally via pdfjs-dist and rebuild an unlocked, restriction-free PDF.',
      'All decryption happens strictly on your device—neither your PDF nor your password is ever transmitted over the network.',
    ],
    examples: [
      { label: 'Remove Owner Restrictions', codeSample: 'No-Print / No-Copy Lock -> Clean Unlocked PDF', useCase: 'Enable printing and commenting on authorized vendor documents.' },
      { label: 'Decrypt Password PDF', codeSample: 'Known Open Password -> Unrestricted Permanent Copy', useCase: 'Save an unlocked copy of your own bank or tax statement locally.' },
    ],
    relatedRoutes: ['/protect-pdf', '/repair-pdf', '/compress-pdf', '/sanitize-pdf-metadata'],
    faqs: [
      { question: 'Can Unlock PDF remove printing and copying locks without a password?', answer: 'Yes. Many PDFs carry owner-restriction flags without an open password; LegalBates reloads them cleanly and writes a fresh unrestricted PDF.' },
      { question: 'What if the PDF requires a password just to open it?', answer: 'Enter the authorized document password in the Password field. LegalBates decrypts the pages locally inside your browser and saves a clean unlocked copy.' },
      { question: 'Does LegalBates crack unknown encrypted passwords?', answer: 'No. Strong AES/RC4 user open passwords require the authorized password—LegalBates never performs brute-force cracking.' },
      { question: 'Is my password ever sent to a server?', answer: 'Never. Password handling and PDF rebuilding run 100% locally in browser memory.' },
    ],
  },
  {
    route: '/protect-pdf',
    label: 'Protect PDF',
    shortLabel: 'Protect PDF',
    category: 'Edit, Sign & Security',
    title: 'Protect PDF Online Free — Lock & Flatten PDF | LegalBates',
    description:
      'Lock PDFs against accidental editing by flattening text/forms into read-only pages, scrubbing metadata, and adding security banners locally.',
    h1: 'Protect & Lock PDFs Against Editing Locally',
    heroBadge: 'Local Read-Only PDF Lock · Zero Uploads',
    subtitle:
      'Harden PDFs for external distribution by flattening interactive forms and text layers into read-only pages, stripping hidden metadata, and stamping optional access notices.',
    primaryKeyword: 'protect pdf',
    secondaryKeywords: ['lock pdf against editing free', 'make pdf read only offline', 'secure pdf browser'],
    ctaLabel: 'Protect & Download Locked PDF',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file to protect',
    introParagraphs: [
      'Protect PDF secures documents prior to sharing by flattening editable form fields, stripping hidden author/revision metadata, optionally raster-locking pages so text cannot be trivially modified or copy-pasted, and stamping a customizable access restriction footer.',
      'Everything executes locally inside your browser so confidential files stay strictly under your control.',
    ],
    examples: [
      { label: 'Read-Only Raster Lock', codeSample: '200-DPI Read-Only Lock + Strip Metadata', useCase: 'Prevent recipients from easily copying text or editing contract wording.' },
      { label: 'Form & Metadata Hardening', codeSample: 'Flatten Forms + Purge XMP + Footer Notice', useCase: 'Lock finalized quotes, certificates, and disclosures cleanly.' },
    ],
    relatedRoutes: ['/unlock-pdf', '/watermark-pdf', '/redact-pdf', '/sanitize-pdf-metadata'],
    faqs: [
      { question: 'How does Protect PDF stop recipients from editing my document?', answer: 'Read-Only Lock mode flattens forms and converts pages into crisp 200-DPI locked images while stripping editable text streams, annotations, and hidden metadata.' },
      { question: 'Can I keep text selectable while locking forms and scrubbing metadata?', answer: 'Yes. Select "Flatten Forms & Strip Metadata (Keep Text)" mode if recipients need to search text while forms remain locked.' },
      { question: 'Can I also add a visible CONFIDENTIAL or READ-ONLY footer stamp?', answer: 'Yes. Enter an optional protection footer banner to stamp cleanly along the bottom margin of every page.' },
      { question: 'Are protected files ever uploaded to a cloud server?', answer: 'Never. All hardening and flattening run 100% inside local browser RAM.' },
    ],
  },
  {
    route: '/compare-pdf',
    label: 'Compare PDF',
    shortLabel: 'Compare PDF',
    category: 'Edit, Sign & Security',
    title: 'Compare PDF Files Free — Visual Text Diff | LegalBates',
    description:
      'Compare two PDF versions side-by-side locally in your browser, highlight added and removed lines per page, and export a clean PDF diff report.',
    h1: 'Compare Two PDF Documents Side-by-Side Locally',
    heroBadge: 'Local PDF Redline & Diff · Zero Uploads',
    subtitle:
      'Load an Original PDF and a Revised PDF to instantly inspect page-by-page line additions, deletions, and change counts completely inside your browser.',
    primaryKeyword: 'compare pdf',
    secondaryKeywords: ['compare two pdf files online free', 'pdf diff tool offline', 'redline pdf changes browser'],
    ctaLabel: 'Run PDF Comparison & Export Diff',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'Two PDF files (Original & Revised)',
    introParagraphs: [
      'Compare PDF extracts text lines from both your Original (Version A) and Revised (Version B) PDFs inside local browser memory and computes a clear line-by-line diff—highlighting removals in red and additions in green on every page.',
      'Export a portable Comparison Diff Report PDF documenting every changed line without uploading confidential contract redlines to cloud servers.',
    ],
    examples: [
      { label: 'Contract Redline Check', codeSample: 'Draft_v1.pdf vs Draft_v2.pdf -> Highlighted Changes', useCase: 'Spot subtle clause edits between contract drafts in seconds.' },
      { label: 'Diff Report Export', codeSample: 'Added/Removed Line Summary -> Downloadable PDF Report', useCase: 'Save an auditable record of document revisions.' },
    ],
    relatedRoutes: ['/edit-pdf', '/ocr', '/pdf-to-word', '/redact-pdf'],
    faqs: [
      { question: 'How does Compare PDF find changes between two PDFs?', answer: 'It extracts ordered text lines from every page of both PDFs via pdfjs-dist and computes a longest-common-subsequence (LCS) line diff highlighting every addition and removal.' },
      { question: 'Can I download the comparison results as a report?', answer: 'Yes. Click Export Diff Report PDF to save a clean summary of all changed pages, additions, and deletions.' },
      { question: 'Can I test Compare PDF without uploading two files?', answer: 'Yes. Click Load Sample v1 & v2 PDFs to run an instant live redline comparison right away.' },
      { question: 'Are my draft contracts uploaded anywhere during comparison?', answer: 'Never. Both PDFs stay strictly inside your local browser memory.' },
    ],
  },
  {
    route: '/translate-pdf',
    label: 'Translate PDF',
    shortLabel: 'Translate PDF',
    category: 'Edit, Sign & Security',
    title: 'Translate PDF Workspace Free — Local Builder | LegalBates',
    description:
      'Extract PDF text page-by-page, prepare side-by-side or target-language translations locally, and rebuild a clean translated PDF with zero uploads.',
    h1: 'Translate PDF — Local Bilingual & Translated PDF Builder',
    heroBadge: 'Local Translation Workbench · Zero Uploads',
    subtitle:
      'Extract every page of a PDF into a clean side-by-side translation editor, apply built-in common document phrase replacements or paste translated text, and export a clean PDF.',
    primaryKeyword: 'translate pdf',
    secondaryKeywords: ['translate pdf document locally', 'bilingual pdf builder free', 'rebuild translated pdf'],
    ctaLabel: 'Build Translated PDF & Download',
    acceptedFiles: 'application/pdf,.pdf',
    acceptLabel: 'PDF file',
    introParagraphs: [
      'Translate PDF extracts every page of your PDF into a structured side-by-side workbench inside your browser. Review source paragraphs on the left, enter or paste your translated text on the right (with quick copy-source helpers and target-language metadata), and compile a clean Target-Only or Side-by-Side Bilingual PDF.',
      'Ideal for privacy-sensitive legal, HR, and medical documents where automated third-party cloud translation servers are prohibited.',
    ],
    examples: [
      { label: 'Bilingual Side-by-Side PDF', codeSample: 'Source Column + Translated Column -> Clean PDF', useCase: 'Produce certified-ready bilingual review copies locally.' },
      { label: 'Clean Translated Export', codeSample: 'Page-Preserved Translated Text -> Paginated PDF', useCase: 'Rebuild translated page text into a polished PDF without formatting headaches.' },
    ],
    relatedRoutes: ['/pdf-to-word', '/pdf-to-markdown', '/ocr', '/word-to-pdf'],
    faqs: [
      { question: 'Why does Translate PDF keep processing local instead of uploading to a cloud translator?', answer: 'Many contracts, immigration packets, and client filings cannot be uploaded to remote machine-translation servers. LegalBates gives you a zero-upload extraction, editing, and bilingual PDF rebuilding workspace.' },
      { question: 'Can I export a side-by-side bilingual PDF with both original and translated text?', answer: 'Yes. Select Bilingual Side-by-Side Layout to render original source text and your translation cleanly together on every page.' },
      { question: 'Can I copy all extracted source text in one click for my approved CAT tool?', answer: 'Yes. Click Copy All Source Text to transfer pages to your internal translation tool, then paste the result back to rebuild the PDF.' },
      { question: 'Does it preserve page numbers and structure?', answer: 'Yes. Pages stay cleanly indexed (Page 1, Page 2...) throughout extraction and PDF rebuild.' },
    ],
  },
] as const;

export const GENERIC_PDF_TOOL_ROUTES: readonly GenericPdfToolRoute[] =
  GENERIC_PDF_TOOLS_CATALOG.map((item) => item.route);

export const GENERIC_PDF_TOOL_MAP: Record<string, GenericPdfToolDefinition> =
  Object.fromEntries(GENERIC_PDF_TOOLS_CATALOG.map((item) => [item.route, item]));

export function isGenericPdfToolRoute(route: string): route is GenericPdfToolRoute {
  const clean = (route || '/').replace(/\/+$/, '').toLowerCase() || '/';
  return clean in GENERIC_PDF_TOOL_MAP;
}

export function getGenericPdfToolByRoute(route: string): GenericPdfToolDefinition | undefined {
  const clean = (route || '/').replace(/\/+$/, '').toLowerCase() || '/';
  return GENERIC_PDF_TOOL_MAP[clean];
}

export const GENERIC_PDF_TOOL_CATEGORIES: readonly GenericPdfToolCategory[] = [
  'Organize & Pages',
  'Optimize & Repair',
  'Convert to PDF',
  'Convert from PDF',
  'Edit, Sign & Security',
];
