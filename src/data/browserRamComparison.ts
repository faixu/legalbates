export interface BrowserRamValueCard {
  id: 'legal-privilege' | 'cpa-workpapers' | 'raster-flattening';
  audienceLabel: string;
  title: string;
  body: string;
  linkLabel: string;
  route: string;
}

export interface BrowserRamComparisonRow {
  criterion: string;
  legalBates: string;
  cloudTools: string;
  desktopSuites: string;
}

export interface BrowserRamBottomLink {
  label: string;
  route: string;
}

export const BROWSER_RAM_EYEBROW =
  'ZERO-UPLOAD ARCHITECTURE • CLIENT-SIDE BROWSER PROCESSING';

export const BROWSER_RAM_TITLE =
  'Why Litigation Teams & CPAs Choose Browser-RAM Processing';

export const BROWSER_RAM_SUBTITLE =
  "Many online PDF editors upload client tax returns, medical records, and discovery exhibits to third-party servers. LegalBates executes pdf-lib and HTML5 Canvas operations locally inside your browser tab's memory—with no accounts or paywalls.";

export const BROWSER_RAM_VALUE_CARDS: readonly BrowserRamValueCard[] = [
  {
    id: 'legal-privilege',
    audienceLabel: 'For Law Firms & Paralegals',
    title: 'Keep Client Files Off Third-Party Servers',
    body: 'Uploading unredacted discovery files or Protected Health Information (PHI) to public converters introduces third-party data-handling and BAA considerations. With local browser-RAM execution, files stay on your workstation.',
    linkLabel: 'Read how client-side redaction works →',
    route: '/guides/how-client-side-redaction-works',
  },
  {
    id: 'cpa-workpapers',
    audienceLabel: 'For CPAs & Accountants',
    title: 'Redact SSNs, EINs & Bank Records Without Cloud Storage',
    body: 'Prepare Form 1040s, K-1 schedules, payroll registers, and audit workpapers locally—without creating temporary server copies or adding per-seat subscriptions.',
    linkLabel: 'Open PDF Redaction for Accountants →',
    route: '/financial-redaction',
  },
  {
    id: 'raster-flattening',
    audienceLabel: '300-DPI Raster Flattening',
    title: 'Permanent Burn-In vs. Reversible Black Boxes',
    body: 'Basic PDF editors often draw vector rectangles over sensitive text—leaving SSNs and medical details selectable via Ctrl+A. LegalBates flattens redacted pages into raster images so underlying text layers are stripped.',
    linkLabel: 'See why black boxes fail redaction →',
    route: '/guides/why-black-boxes-fail-pdf-redaction',
  },
] as const;

export const BROWSER_RAM_COMPARISON_ROWS: readonly BrowserRamComparisonRow[] = [
  {
    criterion: 'File Transmission',
    legalBates: 'Processed locally in browser memory',
    cloudTools: 'Uploaded to remote servers',
    desktopSuites: 'Local desktop install',
  },
  {
    criterion: 'Redaction Method',
    legalBates: 'Flattened raster burn-in (text stripped)',
    cloudTools: 'Varies by vendor and tier',
    desktopSuites: 'True redaction (typically paid tier)',
  },
  {
    criterion: 'Metadata & XMP',
    legalBates: 'Info, XMP, and embedded layers purged',
    cloudTools: 'Often partial or tier-gated',
    desktopSuites: 'Built-in sanitization tools',
  },
  {
    criterion: 'Account & Pricing',
    legalBates: 'No account required; currently free',
    cloudTools: 'Daily caps or paid subscription',
    desktopSuites: 'Paid per-seat license (check vendor quote)',
  },
] as const;

export const BROWSER_RAM_BOTTOM_LINKS: readonly BrowserRamBottomLink[] = [
  {
    label: 'Redact Medical Records & SSNs',
    route: '/tools/redact-medical-records-pdf',
  },
  {
    label: 'Bates Numbering & Discovery Stamping',
    route: '/bates-numbering',
  },
  {
    label: 'Free Digital Exhibit Stickers',
    route: '/exhibit-sticker-pdf',
  },
] as const;
