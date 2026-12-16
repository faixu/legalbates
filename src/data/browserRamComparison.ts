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
  'ZERO-UPLOAD ARCHITECTURE • HIPAA, ABA & IRS PUB. 4557 ALIGNED';

export const BROWSER_RAM_TITLE =
  'Why Litigation Teams & CPAs Choose Browser-RAM Processing';

export const BROWSER_RAM_SUBTITLE =
  "Traditional online PDF editors upload client tax returns, medical records, and discovery exhibits to third-party cloud servers. LegalBates executes free pdf-lib and HTML5 Canvas operations locally inside your browser tab's isolated memory—with no accounts or paywalls.";

export const BROWSER_RAM_VALUE_CARDS: readonly BrowserRamValueCard[] = [
  {
    id: 'legal-privilege',
    audienceLabel: 'For Law Firms & Paralegals',
    title: 'Preserve Attorney-Client Privilege & HIPAA Safe Harbor',
    body: 'Uploading unredacted discovery files or Protected Health Information (PHI) to public cloud converters risks third-party data exposure and BAAs. With free local browser-RAM execution, 0 bytes of client files leave your workstation.',
    linkLabel: 'Read how client-side redaction works →',
    route: '/guides/how-client-side-redaction-works',
  },
  {
    id: 'cpa-workpapers',
    audienceLabel: 'For CPAs & Accountants',
    title: 'Redact SSNs, EINs & Bank Records Without Cloud Storage',
    body: 'Safely prepare Form 1040s, K-1 schedules, payroll registers, and audit workpapers under IRS Publication 4557 security standards—without creating temporary server copies or per-seat SaaS subscriptions.',
    linkLabel: 'Open PDF Redaction for Accountants →',
    route: '/financial-redaction',
  },
  {
    id: 'raster-flattening',
    audienceLabel: '300-DPI Raster Flattening',
    title: 'Permanent Burn-In vs. Reversible Black Boxes',
    body: 'Standard PDF editors draw black vector rectangles over sensitive text—leaving SSNs and medical diagnoses selectable via Ctrl+A. LegalBates flattens redacted pages into 300-DPI raster images so underlying text layers are stripped.',
    linkLabel: 'See why black boxes fail redaction →',
    route: '/guides/why-black-boxes-fail-pdf-redaction',
  },
] as const;

export const BROWSER_RAM_COMPARISON_ROWS: readonly BrowserRamComparisonRow[] = [
  {
    criterion: 'File Transmission',
    legalBates: '0 Bytes Sent (Stays in Local RAM)',
    cloudTools: 'Uploaded to Remote Cloud Servers',
    desktopSuites: 'Local Install Required',
  },
  {
    criterion: 'Redaction Integrity',
    legalBates: '300-DPI Flattened Burn-In (Text Stripped)',
    cloudTools: 'Often Vector Overlay / Tier-Gated',
    desktopSuites: 'True Redaction (Pro Tier Only)',
  },
  {
    criterion: 'Metadata & XMP',
    legalBates: 'Deep Purge (Info, XMP, Attachments)',
    cloudTools: 'Partial or Retained',
    desktopSuites: 'Manual Sanitization Wizard',
  },
  {
    criterion: 'Account & Cost',
    legalBates: 'No Account • Free & Unlimited',
    cloudTools: 'Daily File Caps / Subscription',
    desktopSuites: '~$240/yr per Seat',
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
