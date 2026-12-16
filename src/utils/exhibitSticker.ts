export type ExhibitPartyType = 'PLAINTIFF' | 'DEFENDANT' | 'JOINT' | 'COURT';

export type ExhibitStickerPosition = 'bottom-right' | 'bottom-left' | 'top-right';

export type ExhibitStampStyle = 'classic-box' | 'clean-vector';

export interface ExhibitStickerCustomCoords {
  /** Normalized top-left X coordinate (0..1 across page width) */
  xNorm: number;
  /** Normalized top-left Y coordinate (0..1 across page height from top) */
  yNorm: number;
}

export interface ExhibitStickerConfig {
  party: ExhibitPartyType;
  exhibitId: string;
  docketNo: string;
  showDocketNo: boolean;
  position: ExhibitStickerPosition;
  stampStyle?: ExhibitStampStyle;
  applyToAllPages: boolean;
  customCoords: ExhibitStickerCustomCoords | null;
}

export interface ExhibitPartyStyle {
  id: ExhibitPartyType;
  dropdownLabel: string;
  headerText: string;
  headerHex: string;
  borderHex: string;
  bodyHex: string;
  rgbHeader: { r: number; g: number; b: number };
  rgbBody: { r: number; g: number; b: number };
}

export const EXHIBIT_PARTY_STYLES: Record<ExhibitPartyType, ExhibitPartyStyle> = {
  PLAINTIFF: {
    id: 'PLAINTIFF',
    dropdownLabel: "PLAINTIFF'S",
    headerText: 'PLAINTIFF',
    headerHex: '#D97706',
    borderHex: '#D97706',
    bodyHex: '#FFFBEB',
    rgbHeader: { r: 217 / 255, g: 119 / 255, b: 6 / 255 },
    rgbBody: { r: 1, g: 251 / 255, b: 235 / 255 },
  },
  DEFENDANT: {
    id: 'DEFENDANT',
    dropdownLabel: "DEFENDANT'S",
    headerText: 'DEFENDANT',
    headerHex: '#1E3A8A',
    borderHex: '#1E3A8A',
    bodyHex: '#EFF6FF',
    rgbHeader: { r: 30 / 255, g: 58 / 255, b: 138 / 255 },
    rgbBody: { r: 239 / 255, g: 246 / 255, b: 1 },
  },
  JOINT: {
    id: 'JOINT',
    dropdownLabel: 'JOINT',
    headerText: 'JOINT',
    headerHex: '#047857',
    borderHex: '#047857',
    bodyHex: '#ECFDF5',
    rgbHeader: { r: 4 / 255, g: 120 / 255, b: 87 / 255 },
    rgbBody: { r: 236 / 255, g: 253 / 255, b: 245 / 255 },
  },
  COURT: {
    id: 'COURT',
    dropdownLabel: 'COURT',
    headerText: 'COURT',
    headerHex: '#0F172A',
    borderHex: '#0F172A',
    bodyHex: '#F8FAFC',
    rgbHeader: { r: 15 / 255, g: 23 / 255, b: 42 / 255 },
    rgbBody: { r: 248 / 255, g: 250 / 255, b: 252 / 255 },
  },
};

export const EXHIBIT_PARTY_OPTIONS: ExhibitPartyStyle[] = [
  EXHIBIT_PARTY_STYLES.PLAINTIFF,
  EXHIBIT_PARTY_STYLES.DEFENDANT,
  EXHIBIT_PARTY_STYLES.JOINT,
  EXHIBIT_PARTY_STYLES.COURT,
];

export interface ExhibitPartyPreset {
  id: string;
  label: string;
  shortBadgeText: string;
  party: ExhibitPartyType;
  exhibitId: string;
  headerHex: string;
  bodyHex: string;
}

export const EXHIBIT_PARTY_PRESETS: readonly ExhibitPartyPreset[] = [
  {
    id: 'plaintiff-exhibit-sticker',
    label: "Plaintiff's Exhibit Sticker",
    shortBadgeText: "PLAINTIFF'S EXHIBIT A",
    party: 'PLAINTIFF',
    exhibitId: 'EXHIBIT A',
    headerHex: '#D97706',
    bodyHex: '#FFFBEB',
  },
  {
    id: 'defendant-exhibit-sticker',
    label: "Defendant's Exhibit Sticker",
    shortBadgeText: "DEFENDANT'S EXHIBIT 1",
    party: 'DEFENDANT',
    exhibitId: 'EXHIBIT 1',
    headerHex: '#1E3A8A',
    bodyHex: '#EFF6FF',
  },
  {
    id: 'joint-exhibit-sticker',
    label: 'Joint Exhibit Sticker',
    shortBadgeText: 'JOINT EXHIBIT A',
    party: 'JOINT',
    exhibitId: 'EXHIBIT A',
    headerHex: '#047857',
    bodyHex: '#ECFDF5',
  },
  {
    id: 'court-petitioner-stamp',
    label: 'Court / Petitioner Exhibit Stamp',
    shortBadgeText: 'COURT EXHIBIT A',
    party: 'COURT',
    exhibitId: 'EXHIBIT A',
    headerHex: '#0F172A',
    bodyHex: '#F8FAFC',
  },
];

export const EXHIBIT_STAMP_STYLE_OPTIONS: ReadonlyArray<{
  id: ExhibitStampStyle;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'classic-box',
    label: 'Classic Bordered Sticker (Amber/Blue Box)',
    shortLabel: 'Classic Bordered Sticker',
    description: 'Solid party header bar with tinted sticker background box.',
  },
  {
    id: 'clean-vector',
    label: 'Clean Vector Exhibit Stamp (Transparent Background)',
    shortLabel: 'Clean Vector Exhibit Stamp',
    description: 'Double-rule vector court stamp with transparent background.',
  },
];

export const EXHIBIT_ID_PRESETS = [
  'EXHIBIT A',
  'EXHIBIT B',
  'EXHIBIT C',
  'EXHIBIT 1',
  'EXHIBIT 2',
] as const;

export const EXHIBIT_STICKER_POSITIONS: Array<{
  id: ExhibitStickerPosition;
  label: string;
}> = [
  { id: 'bottom-right', label: 'Bottom Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'top-right', label: 'Top Right' },
];

export const DEFAULT_EXHIBIT_STICKER_CONFIG: ExhibitStickerConfig = {
  party: 'PLAINTIFF',
  exhibitId: 'EXHIBIT A',
  docketNo: 'Case No. 2:26-cv-01489',
  showDocketNo: true,
  position: 'bottom-right',
  stampStyle: 'classic-box',
  applyToAllPages: true,
  customCoords: null,
};

export const EXHIBIT_STICKER_PDF_WIDTH_PT = 152;
export const EXHIBIT_STICKER_PDF_HEIGHT_WITH_DOCKET_PT = 68;
export const EXHIBIT_STICKER_PDF_HEIGHT_COMPACT_PT = 54;

export function getExhibitPartyStyle(party: ExhibitPartyType): ExhibitPartyStyle {
  return EXHIBIT_PARTY_STYLES[party] || EXHIBIT_PARTY_STYLES.PLAINTIFF;
}

export function resolveExhibitStampStyle(config: ExhibitStickerConfig): ExhibitStampStyle {
  return config.stampStyle === 'clean-vector' ? 'clean-vector' : 'classic-box';
}

export function resolveExhibitStickerDimensionsPt(config: ExhibitStickerConfig): {
  width: number;
  height: number;
} {
  const hasDocket = config.showDocketNo && config.docketNo.trim().length > 0;
  const normalizedTitle = (config.exhibitId || 'EXHIBIT A').trim();
  const extraWidth = Math.max(0, normalizedTitle.length - 12) * 5.5;
  const width = Math.min(240, Math.max(EXHIBIT_STICKER_PDF_WIDTH_PT, EXHIBIT_STICKER_PDF_WIDTH_PT + extraWidth));
  const height = hasDocket
    ? EXHIBIT_STICKER_PDF_HEIGHT_WITH_DOCKET_PT
    : EXHIBIT_STICKER_PDF_HEIGHT_COMPACT_PT;
  return { width, height };
}

/**
 * Computes PDF bottom-left coordinates (pdf-lib coordinate space, origin at bottom-left)
 * for the Exhibit Sticker box, clamped safely within page bounds.
 */
export function calculateExhibitStickerPdfRect(
  pageWidth: number,
  pageHeight: number,
  stickerWidth: number,
  stickerHeight: number,
  position: ExhibitStickerPosition,
  marginPt = 28,
  customCoords: ExhibitStickerCustomCoords | null = null
): { x: number; y: number } {
  const maxX = Math.max(8, pageWidth - stickerWidth - 8);
  const maxY = Math.max(8, pageHeight - stickerHeight - 8);

  if (customCoords) {
    const rawX = customCoords.xNorm * pageWidth;
    const topY = customCoords.yNorm * pageHeight;
    const rawPdfY = pageHeight - topY - stickerHeight;
    return {
      x: Number(Math.max(8, Math.min(maxX, rawX)).toFixed(2)),
      y: Number(Math.max(8, Math.min(maxY, rawPdfY)).toFixed(2)),
    };
  }

  const safeLeft = Math.min(marginPt, maxX);
  const safeRight = Math.max(8, pageWidth - stickerWidth - marginPt);
  const safeBottom = Math.min(marginPt, maxY);
  const safeTop = Math.max(8, pageHeight - stickerHeight - marginPt);

  switch (position) {
    case 'bottom-left':
      return { x: Number(safeLeft.toFixed(2)), y: Number(safeBottom.toFixed(2)) };
    case 'top-right':
      return { x: Number(safeRight.toFixed(2)), y: Number(safeTop.toFixed(2)) };
    case 'bottom-right':
    default:
      return { x: Number(safeRight.toFixed(2)), y: Number(safeBottom.toFixed(2)) };
  }
}

export function formatExhibitStickerSummary(config: ExhibitStickerConfig): string {
  const party = getExhibitPartyStyle(config.party).headerText;
  const exhibitTitle = (config.exhibitId || 'EXHIBIT A').trim();
  const docket = config.showDocketNo && config.docketNo.trim() ? ` · ${config.docketNo.trim()}` : '';
  return `${party} ${exhibitTitle}${docket}`;
}
