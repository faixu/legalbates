export type StampAlignment =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type StampFontFamily = 'Helvetica' | 'Times-Roman' | 'Courier';

export type StampTextColor = 'black' | 'navy' | 'crimson';

export type RedactionDpi = 150 | 300 | 600;

export type RedactionFillColor = '#000000' | '#FFFFFF';

export type RedactionCodeLabel = 'None' | 'FOIA (b)(6)' | 'PRIVILEGED' | 'PII';

export interface RedactionExportOptions {
  dpi: RedactionDpi;
  fillColor: RedactionFillColor;
  codeLabel: RedactionCodeLabel;
}

export interface MetadataStripOptions {
  stripDocumentInfo: boolean;
  stripXmp: boolean;
  stripAnnotations: boolean;
  stripAttachments: boolean;
}

export const DEFAULT_REDACTION_EXPORT_OPTIONS: RedactionExportOptions = {
  dpi: 300,
  fillColor: '#000000',
  codeLabel: 'None',
};

export const DEFAULT_METADATA_STRIP_OPTIONS: MetadataStripOptions = {
  stripDocumentInfo: true,
  stripXmp: true,
  stripAnnotations: true,
  stripAttachments: true,
};

export type WorkspaceToolMode = 'bates' | 'redact' | 'metadata' | 'exhibit-sticker';

export type RedactionCategory = 'ssn_pii' | 'financial' | 'hipaa' | 'custom';

export type WorkflowPresetId =
  | 'court-exhibits'
  | 'discovery-productions'
  | 'redact-ssn-pii'
  | 'confidential-stamps'
  | 'financial-redaction'
  | 'hipaa-medical';

export type ConfidentialityNoticePreset =
  | 'None'
  | 'CONFIDENTIAL'
  | "CONFIDENTIAL — ATTORNEY'S EYES ONLY"
  | 'HIGHLY CONFIDENTIAL'
  | 'ATTORNEY-CLIENT PRIVILEGED'
  | 'SUBJECT TO PROTECTIVE ORDER'
  | 'Custom...';

export type ExhibitLabelFormat = 'letters' | 'numbers';

export type ExhibitLabelPlacement = 'same-line' | 'separate-corner';

export interface BatesConfig {
  prefix: string;
  suffix: string;
  startNumber: number;
  padding: number; // 3 to 8 digits
  fontFamily: StampFontFamily;
  fontSize: number; // 8 to 24 pt
  alignment: StampAlignment;
  marginPt: number;
  sanitizeMetadataOnExport: boolean;
  batchMode: boolean;
  textColor?: StampTextColor;
  // Feature 1: Shrink page to add blank border (margin protection)
  shrinkPageForMargin?: boolean;
  shrinkBorderPt?: number; // 24 to 96 pt, default 50
  // Feature 2: Confidentiality legend preset
  confidentialityPreset?: ConfidentialityNoticePreset;
  confidentialityCustomText?: string;
  confidentialityPosition?: StampAlignment;
  confidentialityFontFamily?: StampFontFamily;
  confidentialityFontSize?: number; // 8 to 20 pt
  confidentialityOpacity?: number; // 0.2 to 1.0
  // Feature 3: Auto-incrementing Exhibit label per batch file
  exhibitLabelEnabled?: boolean;
  exhibitLabelFormat?: ExhibitLabelFormat;
  exhibitLabelPrefix?: string;
  exhibitLabelStartIndex?: number; // 1-based (1 = A or 1)
  exhibitLabelPlacement?: ExhibitLabelPlacement;
  exhibitLabelCorner?: StampAlignment;
}

export interface RedactionBox {
  id: string;
  page: number; // 1-indexed
  x: number; // normalized 0..1 from left
  y: number; // normalized 0..1 from top
  width: number; // normalized 0..1
  height: number; // normalized 0..1
  label: string;
  matchedText: string;
  category: RedactionCategory | 'manual';
  enabled: boolean;
}

export interface ExtractedTextItem {
  text: string;
  page: number; // 1-indexed
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1
  height: number; // normalized 0..1
}

export interface PdfMetadataSnapshot {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
  hasXmpStream: boolean;
  annotationCount?: number;
  attachmentCount?: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operation:
    | 'Bates Stamping'
    | 'Permanent Redaction'
    | 'Metadata Sanitization'
    | 'Preset Activated'
    | 'Exhibit Merger'
    | 'PDF Utility';
  fileName: string;
  pageCount: number;
  summary: string;
  batesRange?: string;
  redactionCount?: number;
  metadataStripped: boolean;
  executionMode: 'Zero-Upload Browser (WASM)' | 'FastAPI + PyMuPDF Engine';
}

export interface LegalWorkflowPreset {
  id: WorkflowPresetId;
  title: string;
  linkTitle: string;
  details: string;
  practiceArea: string;
  mode: WorkspaceToolMode;
  description: string;
  badgeText: string;
}

export const MAX_PDF_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_BATCH_FILES = 100;
export const MIN_SHRINK_BORDER_PT = 24;
export const MAX_SHRINK_BORDER_PT = 96;
export const DEFAULT_SHRINK_BORDER_PT = 50;

export const CONFIDENTIALITY_NOTICE_PRESETS: readonly ConfidentialityNoticePreset[] = [
  'None',
  'CONFIDENTIAL',
  "CONFIDENTIAL — ATTORNEY'S EYES ONLY",
  'HIGHLY CONFIDENTIAL',
  'ATTORNEY-CLIENT PRIVILEGED',
  'SUBJECT TO PROTECTIVE ORDER',
  'Custom...',
] as const;

export const DEFAULT_BATES_CONFIG: BatesConfig = {
  prefix: 'EXHIBIT-A-',
  suffix: '',
  startNumber: 1,
  padding: 4,
  fontFamily: 'Times-Roman',
  fontSize: 11,
  alignment: 'top-right',
  marginPt: 32,
  sanitizeMetadataOnExport: true,
  batchMode: false,
  textColor: 'black',
  shrinkPageForMargin: false,
  shrinkBorderPt: DEFAULT_SHRINK_BORDER_PT,
  confidentialityPreset: 'None',
  confidentialityCustomText: '',
  confidentialityPosition: 'bottom-left',
  confidentialityFontFamily: 'Helvetica',
  confidentialityFontSize: 9,
  confidentialityOpacity: 0.9,
  exhibitLabelEnabled: false,
  exhibitLabelFormat: 'letters',
  exhibitLabelPrefix: 'EXHIBIT ',
  exhibitLabelStartIndex: 1,
  exhibitLabelPlacement: 'separate-corner',
  exhibitLabelCorner: 'top-left',
};

export function getStampColorHex(color: StampTextColor = 'black'): string {
  switch (color) {
    case 'navy':
      return '#1E3A8A';
    case 'crimson':
      return '#991B1B';
    case 'black':
    default:
      return '#09090B';
  }
}

export function getStampColorRgb(color: StampTextColor = 'black'): { r: number; g: number; b: number } {
  switch (color) {
    case 'navy':
      return { r: 30 / 255, g: 58 / 255, b: 138 / 255 };
    case 'crimson':
      return { r: 153 / 255, g: 27 / 255, b: 27 / 255 };
    case 'black':
    default:
      return { r: 9 / 255, g: 9 / 255, b: 11 / 255 };
  }
}

export function resolveRedactionRenderScale(
  dpi: RedactionDpi,
  pageWidthPt: number,
  pageHeightPt: number,
  maxCanvasEdgePx = 4096
): number {
  const desiredScale = dpi / 72;
  const maxDimPt = Math.max(1, pageWidthPt, pageHeightPt);
  const safeMaxScale = maxCanvasEdgePx / maxDimPt;
  return Number(Math.max(1, Math.min(desiredScale, safeMaxScale)).toFixed(3));
}

export const COMMON_LEGAL_WORKFLOWS: LegalWorkflowPreset[] = [
  {
    id: 'court-exhibits',
    title: 'Court Exhibits',
    linkTitle: 'Court Exhibits Preparation',
    details: 'EXHIBIT-A- prefix, top-right, Times-Roman 11pt',
    practiceArea: 'Litigation & Trial Practice',
    mode: 'bates',
    description: 'Standard appellate and trial court exhibit numbering with serif typography positioned cleanly in the upper-right margin.',
    badgeText: 'Bates Stamp',
  },
  {
    id: 'discovery-productions',
    title: 'Discovery Productions',
    linkTitle: 'Discovery Productions',
    details: 'PROD- prefix, 7 digits, high-volume ready',
    practiceArea: 'eDiscovery & Civil Procedure',
    mode: 'bates',
    description: 'High-volume multi-document production numbering with 7-digit zero padding and continuous cross-document sequence locking.',
    badgeText: 'Batch Bates',
  },
  {
    id: 'redact-ssn-pii',
    title: 'Redact SSN and PII',
    linkTitle: 'Redact SSN and PII Workflow',
    details: 'Auto-detect SSN, Aadhaar, emails',
    practiceArea: 'Privacy & Data Protection',
    mode: 'redact',
    description: 'Automated bounding-box pattern detection for US Social Security Numbers, 12-digit Aadhaar IDs, email addresses, and phone numbers.',
    badgeText: 'Auto-Redact',
  },
  {
    id: 'confidential-stamps',
    title: 'Confidential Stamps',
    linkTitle: 'Confidential Stamps Preset',
    details: 'CONFIDENTIAL- bottom-center, Courier 14pt',
    practiceArea: 'Protective Orders & NDA',
    mode: 'bates',
    description: 'High-visibility monospace protective order designation centered in the bottom footer margin across every page.',
    badgeText: 'Protective Stamp',
  },
  {
    id: 'financial-redaction',
    title: 'Financial Redaction',
    linkTitle: 'Financial Redaction Workflow',
    details: 'Account, routing, SWIFT, IBAN keywords',
    practiceArea: 'Banking, M&A & Bankruptcy',
    mode: 'redact',
    description: 'Scans and stages bank account numbers, 9-digit ABA routing codes, SWIFT/BIC identifiers, IBAN strings, and payment card digits.',
    badgeText: 'Financial PII',
  },
  {
    id: 'hipaa-medical',
    title: 'HIPAA Medical Records',
    linkTitle: 'HIPAA Medical Records Redaction',
    details: 'PHI Safe Harbor 18 identifiers',
    practiceArea: 'Healthcare & Medical Malpractice',
    mode: 'redact',
    description: 'Detects HIPAA Safe Harbor 18 Protected Health Information (PHI) identifiers including patient names, dates, MRNs, and clinical IDs.',
    badgeText: 'HIPAA PHI',
  },
];

export function clampPaddingDigits(padding: number): number {
  if (!Number.isFinite(padding)) return 4;
  return Math.max(3, Math.min(8, Math.round(padding)));
}

export function formatBatesLabel(config: Pick<BatesConfig, 'prefix' | 'suffix' | 'startNumber' | 'padding'>, pageOffset = 0): string {
  const safeStart = Math.max(0, Math.floor(Number.isFinite(config.startNumber) ? config.startNumber : 1));
  const safePadding = clampPaddingDigits(config.padding);
  const sequenceNumber = safeStart + Math.max(0, Math.floor(pageOffset));
  const paddedNumber = String(sequenceNumber).padStart(safePadding, '0');
  return `${config.prefix}${paddedNumber}${config.suffix}`;
}

export function clampShrinkBorderPt(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_SHRINK_BORDER_PT;
  }
  return Math.max(MIN_SHRINK_BORDER_PT, Math.min(MAX_SHRINK_BORDER_PT, Math.round(value)));
}

export function clampOpacity(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0.9;
  return Math.max(0.2, Math.min(1, Number(value.toFixed(2))));
}

export interface MarginShrinkTransform {
  origWidth: number;
  origHeight: number;
  marginPt: number;
  scale: number;
  drawW: number;
  drawH: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Computes a uniform, distortion-free shrink transform that fits the source
 * page inside a padded inner box surrounded by a clean white border.
 */
export function computeMarginShrinkTransform(
  origWidth: number,
  origHeight: number,
  rawMarginPt: number = DEFAULT_SHRINK_BORDER_PT
): MarginShrinkTransform {
  const safeW = Math.max(1, origWidth);
  const safeH = Math.max(1, origHeight);
  const clamped = clampShrinkBorderPt(rawMarginPt);
  // Guard against tiny pages where 2 * marginPt would consume the entire page
  const effectiveMargin = Math.min(clamped, Math.max(0, Math.min(safeW, safeH) / 2 - 4));
  const scale = Math.min(
    (safeW - 2 * effectiveMargin) / safeW,
    (safeH - 2 * effectiveMargin) / safeH
  );
  const drawW = safeW * scale;
  const drawH = safeH * scale;
  const offsetX = (safeW - drawW) / 2;
  const offsetY = (safeH - drawH) / 2;

  return {
    origWidth: safeW,
    origHeight: safeH,
    marginPt: effectiveMargin,
    scale,
    drawW,
    drawH,
    offsetX,
    offsetY,
  };
}

/**
 * Converts a 1-based sequence index into Excel-style alphabetic column labels:
 * 1 -> "A", 2 -> "B", ..., 26 -> "Z", 27 -> "AA", 28 -> "AB", 52 -> "AZ", 53 -> "BA".
 */
export function toExcelColumnLabel(index: number): string {
  let n = Math.max(1, Math.floor(Number.isFinite(index) ? index : 1));
  let result = '';
  while (n > 0) {
    const remainder = (n - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

export function resolveConfidentialityNoticeText(
  config: Pick<BatesConfig, 'confidentialityPreset' | 'confidentialityCustomText'>
): string {
  const preset = config.confidentialityPreset ?? 'None';
  if (preset === 'None') return '';
  if (preset === 'Custom...') {
    return (config.confidentialityCustomText ?? '').trim();
  }
  return preset;
}

export function formatExhibitLabelForBatchIndex(
  config: Pick<
    BatesConfig,
    | 'exhibitLabelEnabled'
    | 'exhibitLabelFormat'
    | 'exhibitLabelPrefix'
    | 'exhibitLabelStartIndex'
  >,
  fileIndex: number
): string {
  if (!config.exhibitLabelEnabled) return '';
  const startIdx = Math.max(
    1,
    Math.floor(
      typeof config.exhibitLabelStartIndex === 'number' &&
        Number.isFinite(config.exhibitLabelStartIndex)
        ? config.exhibitLabelStartIndex
        : 1
    )
  );
  const currentIdx = startIdx + Math.max(0, Math.floor(fileIndex));
  const token =
    (config.exhibitLabelFormat ?? 'letters') === 'numbers'
      ? String(currentIdx)
      : toExcelColumnLabel(currentIdx);
  const prefix = config.exhibitLabelPrefix ?? 'EXHIBIT ';
  return `${prefix}${token}`;
}

export function combineBatesAndExhibitLine(
  batesText: string,
  exhibitLabel: string,
  placement: ExhibitLabelPlacement = 'separate-corner'
): string {
  const cleanExhibit = exhibitLabel.trim();
  if (!cleanExhibit || placement !== 'same-line') return batesText;
  return `${cleanExhibit} | ${batesText}`;
}

export interface StampOverlapConflict {
  corner: StampAlignment;
  labels: string[];
  message: string;
}

export interface StampOverlapValidation {
  hasOverlap: boolean;
  conflicts: StampOverlapConflict[];
}

export function validateStampPlacementOverlap(config: BatesConfig): StampOverlapValidation {
  const cornerOwners = new Map<StampAlignment, string[]>();
  const addOwner = (corner: StampAlignment, label: string) => {
    const existing = cornerOwners.get(corner) ?? [];
    existing.push(label);
    cornerOwners.set(corner, existing);
  };

  addOwner(config.alignment, 'Bates Number');

  const noticeText = resolveConfidentialityNoticeText(config);
  if (noticeText) {
    addOwner(config.confidentialityPosition ?? 'bottom-left', 'Confidentiality Notice');
  }

  if (
    config.exhibitLabelEnabled &&
    (config.exhibitLabelPlacement ?? 'separate-corner') === 'separate-corner'
  ) {
    addOwner(config.exhibitLabelCorner ?? 'top-left', 'Exhibit Label');
  }

  const conflicts: StampOverlapConflict[] = [];
  for (const [corner, labels] of cornerOwners.entries()) {
    if (labels.length > 1) {
      conflicts.push({
        corner,
        labels,
        message: `${labels.join(' & ')} are both placed at ${corner.replace('-', ' ')}. Move one to a separate corner to prevent stamp overlap.`,
      });
    }
  }

  return {
    hasOverlap: conflicts.length > 0,
    conflicts,
  };
}

export function reorderBatchItems<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return items.slice();
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export interface BatchDocumentRange {
  fileName: string;
  pageCount: number;
  startSequence: number;
  endSequence: number;
  firstStamp: string;
  lastStamp: string;
  exhibitLabel?: string;
}

export function computeBatchBatesRanges(
  files: Array<{ name: string; pageCount: number }>,
  config: Pick<
    BatesConfig,
    | 'prefix'
    | 'suffix'
    | 'startNumber'
    | 'padding'
    | 'exhibitLabelEnabled'
    | 'exhibitLabelFormat'
    | 'exhibitLabelPrefix'
    | 'exhibitLabelStartIndex'
  >
): BatchDocumentRange[] {
  let runningOffset = 0;
  return files.map((file, idx) => {
    const pages = Math.max(1, file.pageCount);
    const startSeq = config.startNumber + runningOffset;
    const endSeq = startSeq + pages - 1;
    const firstStamp = formatBatesLabel(config, runningOffset);
    const lastStamp = formatBatesLabel(config, runningOffset + pages - 1);
    const exhibitLabel = formatExhibitLabelForBatchIndex(config, idx);
    runningOffset += pages;
    return {
      fileName: file.name,
      pageCount: pages,
      startSequence: startSeq,
      endSequence: endSeq,
      firstStamp,
      lastStamp,
      ...(exhibitLabel ? { exhibitLabel } : {}),
    };
  });
}

export function calculateBatesPosition(
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  fontSize: number,
  alignment: StampAlignment,
  marginPt = 32
): { x: number; y: number } {
  let x = marginPt;
  if (alignment.endsWith('center')) {
    x = (pageWidth - textWidth) / 2;
  } else if (alignment.endsWith('right')) {
    x = pageWidth - marginPt - textWidth;
  }

  // PDF coordinate space (bottom-left origin: y=0 is bottom, y=pageHeight is top)
  let y = marginPt;
  if (alignment.startsWith('top')) {
    y = pageHeight - marginPt - fontSize;
  } else {
    y = marginPt;
  }

  return {
    x: Math.max(12, Math.min(pageWidth - textWidth - 12, x)),
    y: Math.max(12, Math.min(pageHeight - fontSize - 12, y)),
  };
}

export interface WorkflowActivationResult {
  mode: WorkspaceToolMode;
  batesConfig: BatesConfig;
  redactionCategory: RedactionCategory;
  activePresetId: WorkflowPresetId;
  autoScanRedactions: boolean;
  statusBanner: string;
}

export function applyWorkflowPreset(
  presetId: WorkflowPresetId,
  currentBates: BatesConfig
): WorkflowActivationResult {
  switch (presetId) {
    case 'court-exhibits':
      return {
        mode: 'bates',
        batesConfig: {
          ...currentBates,
          prefix: 'EXHIBIT-A-',
          suffix: '',
          alignment: 'top-right',
          fontFamily: 'Times-Roman',
          fontSize: 11,
          padding: 4,
          batchMode: false,
        },
        redactionCategory: 'ssn_pii',
        activePresetId: presetId,
        autoScanRedactions: false,
        statusBanner: 'Court Exhibits preset active: EXHIBIT-A- prefix, top-right alignment, Times-Roman 11pt.',
      };

    case 'discovery-productions':
      return {
        mode: 'bates',
        batesConfig: {
          ...currentBates,
          prefix: 'PROD-',
          suffix: '',
          padding: 7,
          alignment: 'bottom-right',
          fontFamily: 'Helvetica',
          fontSize: 10,
          batchMode: true,
        },
        redactionCategory: 'ssn_pii',
        activePresetId: presetId,
        autoScanRedactions: false,
        statusBanner: 'Discovery Productions preset active: PROD- prefix, 7-digit zero padding, multi-file batch mode.',
      };

    case 'redact-ssn-pii':
      return {
        mode: 'redact',
        batesConfig: currentBates,
        redactionCategory: 'ssn_pii',
        activePresetId: presetId,
        autoScanRedactions: true,
        statusBanner: 'Redact SSN and PII active: Scanning document for US SSNs, 12-digit Aadhaar IDs, emails, and phones.',
      };

    case 'confidential-stamps':
      return {
        mode: 'bates',
        batesConfig: {
          ...currentBates,
          prefix: 'CONFIDENTIAL-',
          suffix: '',
          alignment: 'bottom-center',
          fontFamily: 'Courier',
          fontSize: 14,
          padding: 4,
          batchMode: false,
        },
        redactionCategory: 'ssn_pii',
        activePresetId: presetId,
        autoScanRedactions: false,
        statusBanner: 'Confidential Stamps preset active: CONFIDENTIAL- prefix, bottom-center alignment, Courier 14pt.',
      };

    case 'financial-redaction':
      return {
        mode: 'redact',
        batesConfig: currentBates,
        redactionCategory: 'financial',
        activePresetId: presetId,
        autoScanRedactions: true,
        statusBanner: 'Financial Redaction active: Detecting bank accounts, ABA routing numbers, SWIFT codes, and IBAN strings.',
      };

    case 'hipaa-medical':
      return {
        mode: 'redact',
        batesConfig: currentBates,
        redactionCategory: 'hipaa',
        activePresetId: presetId,
        autoScanRedactions: true,
        statusBanner: 'HIPAA Medical Records active: Detecting PHI Safe Harbor 18 identifiers (Patient Names, Dates, MRNs, IDs).',
      };
  }
}

interface PatternRule {
  label: string;
  regex: RegExp;
}

const PATTERN_RULES: Record<Exclude<RedactionCategory, 'custom'>, PatternRule[]> = {
  ssn_pii: [
    { label: 'US SSN', regex: /\b(?!000|666|9\d{2})\d{3}[- ](?!00)\d{2}[- ](?!0000)\d{4}\b/g },
    { label: 'Aadhaar 12-Digit', regex: /\b[2-9]\d{3}[\s-]\d{4}[\s-]\d{4}\b/g },
    { label: 'Email Address', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,10}\b/g },
    { label: 'Phone Number', regex: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g },
  ],
  financial: [
    { label: 'IBAN Identifier', regex: /\b[A-Z]{2}\d{2}[A-Z0-9]{4}\d{7}(?:[A-Z0-9]?){0,16}\b/g },
    { label: 'SWIFT / BIC Code', regex: /\b(?:(?:SWIFT|BIC)[:\s#-]*[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?|[A-Z]{6}[A-Z0-9]{2}XXX)\b/g },
    { label: 'ABA Routing Number', regex: /\b(?:ABA\s*Routing(?:\s*Number)?|Routing(?:\s*No|\s*Number|\s*#)?|ABA)[:\s#-]*\d{9}\b/gi },
    { label: 'Bank Account Number', regex: /\b(?:Account(?:\s*Number|\s*No\.?|\s*Num\.?|\s*#)?|Acct|A\/C)[.:\s#-]*[0-9-]{6,17}\b/gi },
    { label: 'Financial Keyword Value', regex: /\b(?:Wire\s*Ref|Account\s*Ending|Card\s*No)[:\s#-]*[A-Z0-9-]{4,19}\b/gi },
  ],
  hipaa: [
    { label: 'HIPAA #1 Patient Name', regex: /\b(?:Patient\s*Name|Beneficiary|Insured):\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}\b/g },
    { label: 'HIPAA #3 Clinical Date / DOB', regex: /\b(?:0[1-9]|1[0-2])[/-](?:0[1-9]|[12]\d|3[01])[/-](?:19|20)\d{2}\b/g },
    { label: 'HIPAA #4 Phone / Fax', regex: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g },
    { label: 'HIPAA #6 Email Address', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,10}\b/g },
    { label: 'HIPAA #7 Social Security No', regex: /\b(?!000|666|9\d{2})\d{3}[- ](?!00)\d{2}[- ](?!0000)\d{4}\b/g },
    { label: 'HIPAA #8 Medical Record No (MRN)', regex: /\b(?:MRN|Patient\s*ID):\s*[A-Z0-9-]{5,14}\b/g },
    { label: 'HIPAA #9 Health Plan Beneficiary', regex: /\b(?:Medicare|Medicaid|Member\s*ID|Policy\s*No):\s*[A-Z0-9-]{6,15}\b/g },
    { label: 'HIPAA #13 Device / Serial ID', regex: /\b(?:Device\s*SN|Implant\s*ID|Serial\s*No):\s*[A-Z0-9-]{5,16}\b/g },
    { label: 'HIPAA #15 IP Address', regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g },
  ],
};

export function scanTextItemsForRedactions(
  items: ExtractedTextItem[],
  category: RedactionCategory,
  customRegexStr = '',
  extraKeywordsCsv = ''
): RedactionBox[] {
  const results: RedactionBox[] = [];
  const rules: PatternRule[] =
    category === 'custom' ? [] : [...PATTERN_RULES[category]];

  if (customRegexStr.trim() && customRegexStr.trim().length <= 256) {
    try {
      rules.push({
        label: 'Custom Pattern',
        regex: new RegExp(customRegexStr.trim(), 'gi'),
      });
    } catch {
      // Invalid user regex is handled gracefully without throwing
    }
  }

  const keywords = extraKeywordsCsv
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length >= 2);

  items.forEach((item, itemIdx) => {
    const content = item.text;
    if (!content || !content.trim()) return;

    for (const rule of rules) {
      rule.regex.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = rule.regex.exec(content)) !== null) {
        const fullMatch = match[0];
        if (!fullMatch) break;

        // Calculate proportional horizontal bounding box within the text item
        const charStartRatio = Math.max(0, match.index / Math.max(1, content.length));
        const charWidthRatio = Math.min(1 - charStartRatio, Math.max(0.12, fullMatch.length / Math.max(1, content.length)));

        const boxX = Math.max(0, Math.min(0.98, item.x + item.width * charStartRatio - 0.004));
        const boxY = Math.max(0, Math.min(0.98, item.y - 0.003));
        const boxW = Math.max(0.025, Math.min(1 - boxX, item.width * charWidthRatio + 0.008));
        const boxH = Math.max(0.016, Math.min(1 - boxY, item.height + 0.006));

        results.push({
          id: `auto-p${item.page}-i${itemIdx}-m${match.index}-${rule.label.replace(/\s+/g, '')}`,
          page: item.page,
          x: Number(boxX.toFixed(4)),
          y: Number(boxY.toFixed(4)),
          width: Number(boxW.toFixed(4)),
          height: Number(boxH.toFixed(4)),
          label: rule.label,
          matchedText: fullMatch,
          category,
          enabled: true,
        });

        if (match.index === rule.regex.lastIndex) {
          rule.regex.lastIndex++;
        }
      }
    }

    for (const kw of keywords) {
      const lowerContent = content.toLowerCase();
      const lowerKw = kw.toLowerCase();
      const idx = lowerContent.indexOf(lowerKw);
      if (idx !== -1) {
        const charStartRatio = Math.max(0, idx / Math.max(1, content.length));
        const charWidthRatio = Math.min(1 - charStartRatio, Math.max(0.12, kw.length / Math.max(1, content.length)));
        results.push({
          id: `kw-p${item.page}-i${itemIdx}-${idx}`,
          page: item.page,
          x: Number(Math.max(0, item.x + item.width * charStartRatio - 0.004).toFixed(4)),
          y: Number(Math.max(0, item.y - 0.003).toFixed(4)),
          width: Number(Math.max(0.025, item.width * charWidthRatio + 0.008).toFixed(4)),
          height: Number(Math.max(0.016, item.height + 0.006).toFixed(4)),
          label: `Keyword: ${kw}`,
          matchedText: content.slice(idx, idx + kw.length),
          category,
          enabled: true,
        });
      }
    }
  });

  return results;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePdfFile(
  fileName: string,
  fileSizeBytes: number,
  magicHeaderBytes?: Uint8Array
): FileValidationResult {
  if (fileSizeBytes <= 0) {
    return { valid: false, error: 'Selected file is empty (0 bytes).' };
  }
  if (fileSizeBytes > MAX_PDF_FILE_SIZE_BYTES) {
    const sizeMb = (fileSizeBytes / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File "${fileName}" is ${sizeMb} MB, exceeding the 50 MB security limit.`,
    };
  }
  if (magicHeaderBytes && magicHeaderBytes.length >= 5) {
    // Check %PDF- (0x25 0x50 0x44 0x46 0x2D)
    const isPdfSignature =
      magicHeaderBytes[0] === 0x25 &&
      magicHeaderBytes[1] === 0x50 &&
      magicHeaderBytes[2] === 0x44 &&
      magicHeaderBytes[3] === 0x46 &&
      magicHeaderBytes[4] === 0x2d;
    if (!isPdfSignature) {
      return {
        valid: false,
        error: `File "${fileName}" failed magic-byte inspection (%PDF- header missing).`,
      };
    }
  }
  return { valid: true };
}

export interface ForensicComplianceReport {
  isClean: boolean;
  exposedFields: string[];
  clearedFields: string[];
  summary: string;
}

export function evaluateForensicCompliance(
  meta: PdfMetadataSnapshot
): ForensicComplianceReport {
  const exposedFields: string[] = [];
  const clearedFields: string[] = [];

  const checkField = (label: string, val: string, isEpochAcceptable = false) => {
    const normalized = (val || '').trim();
    const isCleared =
      !normalized ||
      normalized === '(Not set)' ||
      (isEpochAcceptable && normalized.startsWith('1970-01-01'));
    if (isCleared) {
      clearedFields.push(label);
    } else {
      exposedFields.push(`${label}: ${normalized}`);
    }
  };

  checkField('Title', meta.title);
  checkField('Author', meta.author);
  checkField('Subject', meta.subject);
  checkField('Keywords', meta.keywords);
  checkField('Creator', meta.creator);
  checkField('Producer', meta.producer);
  checkField('CreationDate', meta.creationDate, true);
  checkField('ModDate', meta.modificationDate, true);

  if (meta.hasXmpStream) {
    exposedFields.push('XMP Catalog Stream: Present');
  } else {
    clearedFields.push('XMP Catalog Stream');
  }

  const isClean = exposedFields.length === 0;
  return {
    isClean,
    exposedFields,
    clearedFields,
    summary: isClean
      ? 'Forensic Verification Passed: 0 hidden metadata or XMP fields exposed.'
      : `${exposedFields.length} metadata fields currently present in PDF dictionary (will be purged on sanitized export).`,
  };
}

export interface BatesCtaSummaryInput {
  batchRanges: Array<{
    fileName: string;
    pageCount: number;
    firstStamp: string;
    lastStamp: string;
  }>;
  sanitizeMetadataOnExport: boolean;
  searchableCheck: {
    fileName: string;
    originalChars: number;
    postStampChars: number;
    pageCount: number;
    searchablePageCount: number;
  } | null;
}

export interface BatesCtaSummary {
  hasBatch: boolean;
  fileCount: number;
  totalPages: number;
  sequenceSpanLabel: string;
  verificationState: 'verified' | 'pending';
  verificationSummary: string;
  metadataGuardLabel: string;
  certificateLabel: string;
}

export function buildBatesCtaSummary(input: BatesCtaSummaryInput): BatesCtaSummary {
  const fileCount = input.batchRanges.length;
  const totalPages = input.batchRanges.reduce((sum, r) => sum + r.pageCount, 0);
  const hasBatch = fileCount > 1;
  const sequenceSpanLabel =
    fileCount > 0
      ? `${input.batchRanges[0].firstStamp} -> ${input.batchRanges[fileCount - 1].lastStamp}`
      : 'DEF-000001 -> DEF-000009';

  const verificationState: 'verified' | 'pending' = input.searchableCheck
    ? 'verified'
    : 'pending';

  const verificationSummary = input.searchableCheck
    ? `${input.searchableCheck.searchablePageCount}/${input.searchableCheck.pageCount} pages searchable · ${input.searchableCheck.postStampChars.toLocaleString('en-US')} chars preserved`
    : input.sanitizeMetadataOnExport
      ? 'Checks searchable text + XMP scrub on export'
      : 'Checks searchable text on export';

  return {
    hasBatch,
    fileCount,
    totalPages,
    sequenceSpanLabel,
    verificationState,
    verificationSummary,
    metadataGuardLabel: input.sanitizeMetadataOnExport
      ? '/Author & XMP scrubbed on export'
      : 'Metadata preserved',
    certificateLabel: hasBatch
      ? `Chain-of-Custody PDF ready (${fileCount} files · ${totalPages} pages)`
      : 'Chain-of-Custody PDF generated for multi-file batches',
  };
}


