/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Central zero-dependency lookup of human-readable descriptive `title` attributes
 * for every internal route, fragment, external reference, and social/badge link.
 */

export const ROUTE_LINK_TITLES: Record<string, string> = {
  '/': 'LegalBates Home',
  '/bates-stamp-pdf': 'Bates Stamp PDF Tool',
  '/bates-numbering': 'Free Bates Numbering Tool',
  '/bates-stamp-court-exhibits': 'Bates Stamp Court Exhibits',
  '/redact-pdf': 'Redact PDF Client-Side',
  '/redact-text-in-pdf': 'Redact Text in PDF',
  '/redact-ssn-pii-pdf': 'Redact SSN and PII PDF Tool',
  '/hipaa-compliant-pdf-redaction': 'HIPAA Compliant PDF Redaction',
  '/tools/redact-medical-records-pdf': 'HIPAA Medical Records Redaction',
  '/strip-pdf-metadata': 'Strip PDF Metadata',
  '/sanitize-pdf-metadata': 'Sanitize PDF Metadata',
  '/remove-pdf-metadata-before-filing': 'Remove PDF Metadata Before Filing',
  '/privilege-watermark-pdf': 'Privilege Watermark PDF',
  '/exhibit-sticker-pdf': 'Exhibit Sticker PDF Tool',
  '/merge-court-exhibits': 'Merge Court Exhibits',
  '/split-discovery-pdf': 'Split Discovery PDF',
  '/normalize-pdf-margins': 'Normalize PDF Margins',
  '/evidence-photo-prep': 'Evidence Photo Prep Tool',
  '/court-exhibits': 'Court Exhibits Preparation',
  '/discovery-productions': 'Discovery Productions',
  '/redact-ssn-pii': 'Redact SSN and PII Workflow',
  '/confidential-stamps': 'Confidential Stamps Preset',
  '/financial-redaction': 'Financial Redaction Workflow',
  '/hipaa-medical-records': 'HIPAA Medical Records Redaction',
  '/guides': 'Legal PDF Guides',
  '/guides/bates-numbering-best-practices': 'Bates Numbering Guide',
  '/guides/bates-number-examples': 'Bates Number Examples',
  '/guides/bates-numbering-machine-history': 'History of Bates Numbering Machine',
  '/guides/adobe-acrobat-redaction-bates-alternative': 'Adobe Acrobat Bates Alternative Guide',
  '/guides/how-to-check-if-pdf-is-properly-redacted': 'How to Verify PDF Redaction',
  '/guides/how-to-add-bates-numbers-to-pdf': 'How to Add Bates Numbers to PDF',
  '/guides/bates-numbering-without-adobe-acrobat': 'Bates Numbering Without Acrobat',
  '/guides/why-black-boxes-fail-pdf-redaction': 'Why Black Boxes Fail PDF Redaction',
  '/guides/client-side-bates-stamping-vs-cloud-ediscovery': 'Client-Side Bates vs Cloud eDiscovery',
  '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits': 'How to Bates Stamp Court Exhibits',
  '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf': 'How to Permanently Redact SSNs and PHI',
  '/guides/pdf-metadata-removal-before-discovery-production': 'PDF Metadata Removal Before Discovery',
  '/guides/malformed-pdf-structure': 'Malformed PDF Structure Repair Guide',
  '/guides/how-client-side-redaction-works': 'How Client-Side Redaction Works',
  '/guides/legal-pdf-how-to-questions': '36 Legal PDF How-To Questions Guide',
  '/guides/how-to-redact-bank-statements-pdf': 'How to Redact Bank Statements PDF Guide',
  '/guides/can-you-remove-bates-numbers-from-pdf': 'Can You Remove Bates Numbers from a PDF Guide',
  '/guides/remove-comments-and-tracked-changes-from-pdf': 'Remove Comments and Tracked Changes from PDF Guide',
  '/guides/redacting-pdfs-for-government-contracts-foia': 'Redacting PDFs for Government Contracts and FOIA Guide',
  '/guides/how-to-redact-a-pdf-on-mac-or-windows': 'How to Redact a PDF on Mac or Windows Guide',
  '/guides/batch-redact-pdfs-and-reduce-file-size': 'Batch Redact PDFs and Reduce File Size Guide',
  '/guides/what-information-should-be-redacted-from-documents': 'What Information Should Be Redacted from Documents Guide',
  '/guides/what-happens-if-pdf-is-not-redacted-properly': 'Improper PDF Redaction Risks and Protection Guide',
  '/guides/free-vs-paid-pdf-redaction-software': 'Free vs Paid PDF Redaction Software Guide',
  '/guides/bates-numbering-requirements-for-legal-discovery': 'Bates Numbering Requirements for Legal Discovery Guide',
  '/guides/how-to-add-exhibit-stickers-to-pdf': 'How to Add Exhibit Stickers to PDFs Without Adobe Guide',
  '/guides/pdf-metadata-sanitization-legal-guide': 'Legal Document Metadata Sanitization and AI Tags Guide',
  '/guides/confidentiality-watermarks-for-legal-pdfs': 'Confidentiality and Privilege Watermarks for Legal PDFs Guide',
  '/bates-numbering-guide': 'Bates Numbering Pillar Hub',
  '/pdf-redaction-guide': 'PDF Redaction Pillar Hub',
  '/research/state-of-client-side-pdf-security-2026':
    'State of Client-Side PDF Security 2026 Research Report',
  '/compare/legalbates-vs-smallpdf-sejda': 'LegalBates vs Smallpdf and Sejda',
  '/compare/adobe-acrobat-bates-stamping-alternative': 'Adobe Acrobat Bates Alternative Comparison',
  '/compare/legalbates-vs-xodo-pdf-redaction': 'LegalBates vs Xodo PDF Redaction',
  '/compare/legalbates-vs-adobe-acrobat': 'LegalBates vs Adobe Acrobat Comparison',
  '/compare/legalbates-vs-foxit-pdf-editor': 'LegalBates vs Foxit PDF Editor Comparison',
  '/compare/legalbates-vs-ilovepdf': 'LegalBates vs iLovePDF Cloud Upload Risks',
  '/compare/legalbates-vs-logikcull-everlaw': 'LegalBates vs Logikcull and Everlaw Comparison',
  '/compare/all-tools': 'Compare All PDF Competitors Matrix',
  '/free-pdf-redaction-tool': 'Free PDF Redaction Tool Comparison & Guide',
  '/bates-numbering-software': 'Free Bates Numbering Software Comparison & Guide',
  '/merge-pdf': 'Merge PDF Files Online Free',
  '/split-pdf': 'Split PDF Pages Online Free',
  '/remove-pdf-pages': 'Remove Pages from PDF Locally',
  '/extract-pdf-pages': 'Extract Pages from PDF Locally',
  '/organize-pdf': 'Organize and Reorder PDF Pages',
  '/rotate-pdf': 'Rotate PDF Pages Locally',
  '/crop-pdf': 'Crop PDF Margins Locally',
  '/resize-pdf': 'Resize PDF Page Dimensions',
  '/compress-pdf': 'Compress PDF File Size Locally',
  '/repair-pdf': 'Repair Corrupted PDF Locally',
  '/ocr': 'OCR PDF to Searchable Text',
  '/ocr-pdf': 'Make Scanned PDF Searchable',
  '/scan-to-pdf': 'Scan Documents to PDF Locally',
  '/jpg-to-pdf': 'Convert JPG Images to PDF',
  '/images-to-pdf': 'Convert Multiple Images to PDF',
  '/word-to-pdf': 'Convert Word DOCX to PDF',
  '/powerpoint-to-pdf': 'Convert PowerPoint PPTX to PDF',
  '/excel-to-pdf': 'Convert Excel XLSX to PDF',
  '/html-to-pdf': 'Convert HTML to PDF Locally',
  '/pdf-to-jpg': 'Convert PDF Pages to JPG',
  '/pdf-to-word': 'Convert PDF to Editable Word',
  '/pdf-to-powerpoint': 'Convert PDF to PowerPoint Slides',
  '/pdf-to-excel': 'Convert PDF Tables to Excel',
  '/pdf-to-pdfa': 'Convert PDF to Archival PDF/A',
  '/pdf-to-markdown': 'Convert PDF to Clean Markdown',
  '/add-page-numbers-pdf': 'Add Page Numbers to PDF',
  '/watermark-pdf': 'Add Text Watermark to PDF',
  '/edit-pdf': 'Edit and Annotate PDF Locally',
  '/pdf-forms': 'Fill and Flatten PDF Forms',
  '/sign-pdf': 'Sign PDF Electronically Locally',
  '/unlock-pdf': 'Unlock PDF Locally in Browser',
  '/protect-pdf': 'Protect and Flatten PDF Locally',
  '/compare-pdf': 'Compare Two PDFs Side-by-Side',
  '/translate-pdf': 'Translate PDF Side-by-Side Locally',
  '/tools': 'All Legal PDF Tools',
  '/about': 'About LegalBates',
  '/author/faisal-hassan-dar': 'Faisal Hassan Dar — LegalBates Author Profile',
  '/contact': 'Contact LegalBates',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/sitemap': 'HTML Sitemap',
  '/llms.txt': 'LegalBates LLMs Summary',
  '/llms-full.txt': 'LegalBates Full Documentation for LLMs',
  '/sitemap.xml': 'LegalBates XML Sitemap',
  '/.well-known/ard.json': 'Agentic Resource Discovery Manifest',
  '#workspace': 'LegalBates PDF Processing Workspace',
  '#interactive-bates-layout': 'Interactive Bates Stamp Layout Preview',
  'mailto:contact@legalbates.com': 'Email LegalBates Support',
  'https://github.com/faixu': 'Faisal Hassan Dar on GitHub',
  'https://github.com/faixu/legal-pdf-tools': 'LegalBates Source Repository on GitHub',
  'https://www.instagram.com/legalpdftools/': 'LegalBates on Instagram',
  'https://www.linkedin.com/company/legal-pdf-tools': 'LegalBates on LinkedIn',
  'https://www.facebook.com/profile.php?id=61597376314108': 'LegalBates on Facebook',
  'https://youtube.com/shorts/How2JmGHaRA?feature=share': 'LegalBates on YouTube',
  'https://x.com/legalbates': 'LegalBates on X',
  'https://postyourstartup.com/startup/legalbates?ref=badge': 'LegalBates Featured on PostYourStartup',
  'https://www.uscourts.gov/rules-policies/current-rules-practice-procedure/federal-rules-civil-procedure':
    'U.S. Courts Federal Rules of Civil Procedure (FRCP)',
  'https://www.uscourts.gov/rules-policies/current-rules-practice-procedure/federal-rules-evidence':
    'U.S. Courts Federal Rules of Evidence (FRE)',
  'https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html':
    'HHS HIPAA Safe Harbor De-Identification Guidance',
  'https://www.americanbar.org/groups/professional_responsibility/publications/model_rules_of_professional_conduct/rule_1_6_confidentiality_of_information/':
    'ABA Model Rule 1.6 Confidentiality Reference',
  'https://thesedonaconference.org/publication/The_Sedona_Principles':
    'The Sedona Principles Electronic Production Guide',
  'https://pacer.uscourts.gov/file-case': 'PACER CM/ECF Electronic Filing Guidelines',
  'https://opensource.adobe.com/dc-acrobat-sdk-docs/pdfstandards/PDF32000_2008.pdf':
    'ISO 32000-1 PDF 1.7 Technical Specification',
};

export function normalizeRouteKey(target: string): string {
  const trimmed = (target || '').trim();
  if (!trimmed) return '/';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  const withoutHash = trimmed.split('#')[0] || '/';
  const cleaned = withoutHash.replace(/\/+$/, '').toLowerCase();
  return cleaned || '/';
}

export function getDescriptiveLinkTitle(target: string, fallback?: string): string {
  const trimmed = (target || '').trim();
  if (ROUTE_LINK_TITLES[trimmed]) {
    return ROUTE_LINK_TITLES[trimmed];
  }
  const normalized = normalizeRouteKey(trimmed);
  if (ROUTE_LINK_TITLES[normalized]) {
    return ROUTE_LINK_TITLES[normalized];
  }
  const cleanFallback = (fallback || '').trim();
  if (cleanFallback && cleanFallback !== '/' && !cleanFallback.startsWith('/')) {
    return cleanFallback;
  }
  if (normalized === '/') {
    return 'LegalBates Home';
  }
  const human = normalized
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/^[#/]+/, '')
    .replace(/[/_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
  return human || 'LegalBates Resource';
}
