/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure vector geometry and pdf-lib generator for Numbered-Line Pleading Paper.
 * Zero external assets, zero uploads, 100% client-side execution.
 */

export type PleadingPaperPresetId = 'ca-28' | 'fed-28' | 'fed-26';

export interface PleadingPaperPreset {
  id: PleadingPaperPresetId;
  label: string;
  shortLabel: string;
  lineCount: 26 | 28;
  doubleLeftRule: boolean;
  description: string;
  defaultCourtName: string;
}

export const PLEADING_PAPER_PRESETS: readonly PleadingPaperPreset[] = [
  {
    id: 'ca-28',
    label: 'California 28-Line Pleading Paper',
    shortLabel: 'CA 28-Line',
    lineCount: 28,
    doubleLeftRule: true,
    description: 'US Letter, double vertical rule left, single right, lines 1–28.',
    defaultCourtName: 'SUPERIOR COURT OF THE STATE OF CALIFORNIA',
  },
  {
    id: 'fed-28',
    label: 'Federal / General 28-Line',
    shortLabel: 'Federal 28-Line',
    lineCount: 28,
    doubleLeftRule: false,
    description: 'US Letter, single left & right rules, lines 1–28.',
    defaultCourtName: 'UNITED STATES DISTRICT COURT',
  },
  {
    id: 'fed-26',
    label: 'Federal / General 26-Line',
    shortLabel: 'Federal 26-Line',
    lineCount: 26,
    doubleLeftRule: false,
    description: 'US Letter, single left & right rules, lines 1–26.',
    defaultCourtName: 'UNITED STATES DISTRICT COURT',
  },
] as const;

export interface PleadingPaperConfig {
  presetId: PleadingPaperPresetId;
  attorneyName: string;
  barNumber: string;
  address: string;
  phone: string;
  email: string;
  courtName: string;
  countyOrDistrict: string;
  plaintiff: string;
  defendant: string;
  caseNumber: string;
  documentTitle: string;
  footerTitle: string;
  pageCount: number;
}

export const DEFAULT_PLEADING_PAPER_CONFIG: PleadingPaperConfig = {
  presetId: 'ca-28',
  attorneyName: '',
  barNumber: '',
  address: '',
  phone: '',
  email: '',
  courtName: 'SUPERIOR COURT OF THE STATE OF CALIFORNIA',
  countyOrDistrict: 'COUNTY OF ',
  plaintiff: '',
  defendant: '',
  caseNumber: '',
  documentTitle: '',
  footerTitle: '',
  pageCount: 2,
};

export interface PleadingPaperLayout {
  pageWidthPt: number;
  pageHeightPt: number;
  lineCount: 26 | 28;
  lineSpacingPt: number;
  firstBaselineFromTopPt: number;
  leftRuleOuterX: number;
  leftRuleInnerX: number | null;
  rightRuleX: number;
  lineNumberRightX: number;
  contentLeftX: number;
  contentRightX: number;
  captionDividerX: number;
  ruleTopFromTopPt: number;
  ruleBottomFromTopPt: number;
  footerRuleFromTopPt: number;
  lineBaselinesFromTopPt: number[];
}

export function getPleadingPaperPreset(id: PleadingPaperPresetId): PleadingPaperPreset {
  return PLEADING_PAPER_PRESETS.find((p) => p.id === id) || PLEADING_PAPER_PRESETS[0];
}

export function clampPleadingPageCount(count: number): number {
  if (!Number.isFinite(count)) return 1;
  return Math.max(1, Math.min(25, Math.round(count)));
}

/**
 * Shared layout math used identically by both the live preview SVG and pdf-lib vector renderer.
 */
export function computePleadingPaperLayout(config: Pick<PleadingPaperConfig, 'presetId'>): PleadingPaperLayout {
  const preset = getPleadingPaperPreset(config.presetId);
  const pageWidthPt = 612; // 8.5 in
  const pageHeightPt = 792; // 11 in
  const lineCount = preset.lineCount;
  const lineSpacingPt = lineCount === 28 ? 24 : 25.5;
  const firstBaselineFromTopPt = lineCount === 28 ? 72 : 76;
  const leftRuleOuterX = 63;
  const leftRuleInnerX = preset.doubleLeftRule ? 67 : null;
  const rightRuleX = 562;
  const lineNumberRightX = 54;
  const contentLeftX = 76;
  const contentRightX = 552;
  const captionDividerX = 336;
  const ruleTopFromTopPt = 36;
  const ruleBottomFromTopPt = 736;
  const footerRuleFromTopPt = 744;

  const lineBaselinesFromTopPt: number[] = [];
  for (let i = 0; i < lineCount; i += 1) {
    lineBaselinesFromTopPt.push(firstBaselineFromTopPt + i * lineSpacingPt);
  }

  return {
    pageWidthPt,
    pageHeightPt,
    lineCount,
    lineSpacingPt,
    firstBaselineFromTopPt,
    leftRuleOuterX,
    leftRuleInnerX,
    rightRuleX,
    lineNumberRightX,
    contentLeftX,
    contentRightX,
    captionDividerX,
    ruleTopFromTopPt,
    ruleBottomFromTopPt,
    footerRuleFromTopPt,
    lineBaselinesFromTopPt,
  };
}

export function buildPleadingPaperFileName(config: PleadingPaperConfig): string {
  const slug = (config.documentTitle || config.caseNumber || config.presetId)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${slug || 'pleading-paper'}-${config.presetId}.pdf`;
}

export function splitAttorneyBlockLines(config: PleadingPaperConfig): string[] {
  const lines: string[] = [];
  const namePart = config.attorneyName.trim();
  const barPart = config.barNumber.trim();
  if (namePart && barPart) {
    lines.push(`${namePart} (SBN ${barPart})`);
  } else if (namePart) {
    lines.push(namePart);
  } else if (barPart) {
    lines.push(`State Bar No. ${barPart}`);
  }

  if (config.address.trim()) {
    for (const row of config.address.split(/\r?\n/)) {
      const trimmed = row.trim();
      if (trimmed) lines.push(trimmed);
    }
  }
  if (config.phone.trim()) {
    lines.push(`Tel: ${config.phone.trim()}`);
  }
  if (config.email.trim()) {
    lines.push(`Email: ${config.email.trim()}`);
  }
  return lines.slice(0, 6);
}

/**
 * Generates a pure vector court pleading paper PDF entirely in browser RAM using pdf-lib.
 */
export async function generatePleadingPaperPdf(config: PleadingPaperConfig): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const layout = computePleadingPaperLayout(config);
  const pageCount = clampPleadingPageCount(config.pageCount);

  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const ink = rgb(0.08, 0.09, 0.11);
  const ruleColor = rgb(0.2, 0.23, 0.28);
  const numColor = rgb(0.32, 0.35, 0.4);

  const toPdfY = (fromTop: number) => layout.pageHeightPt - fromTop;
  const lineY = (lineIndex: number) => toPdfY(layout.lineBaselinesFromTopPt[lineIndex]);

  const attorneyLines = splitAttorneyBlockLines(config);
  const hasCaptionContent =
    Boolean(config.plaintiff.trim()) ||
    Boolean(config.defendant.trim()) ||
    Boolean(config.caseNumber.trim()) ||
    Boolean(config.documentTitle.trim());

  const drawSafeTruncated = (
    page: ReturnType<typeof doc.addPage>,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    size: number,
    font = regular,
    color = ink
  ) => {
    let output = text;
    while (output.length > 1 && font.widthOfTextAtSize(output, size) > maxWidth) {
      output = `${output.slice(0, -2)}…`;
    }
    page.drawText(output, { x, y, size, font, color });
  };

  for (let p = 1; p <= pageCount; p += 1) {
    const page = doc.addPage([layout.pageWidthPt, layout.pageHeightPt]);

    // Vertical left rule(s)
    page.drawLine({
      start: { x: layout.leftRuleOuterX, y: toPdfY(layout.ruleTopFromTopPt) },
      end: { x: layout.leftRuleOuterX, y: toPdfY(layout.ruleBottomFromTopPt) },
      thickness: 0.75,
      color: ruleColor,
    });
    if (layout.leftRuleInnerX !== null) {
      page.drawLine({
        start: { x: layout.leftRuleInnerX, y: toPdfY(layout.ruleTopFromTopPt) },
        end: { x: layout.leftRuleInnerX, y: toPdfY(layout.ruleBottomFromTopPt) },
        thickness: 0.75,
        color: ruleColor,
      });
    }

    // Vertical right rule
    page.drawLine({
      start: { x: layout.rightRuleX, y: toPdfY(layout.ruleTopFromTopPt) },
      end: { x: layout.rightRuleX, y: toPdfY(layout.ruleBottomFromTopPt) },
      thickness: 0.75,
      color: ruleColor,
    });

    // Numbered lines 1..28 (or 1..26)
    for (let i = 0; i < layout.lineCount; i += 1) {
      const label = String(i + 1);
      const labelWidth = regular.widthOfTextAtSize(label, 10);
      page.drawText(label, {
        x: layout.lineNumberRightX - labelWidth,
        y: lineY(i),
        size: 10,
        font: regular,
        color: numColor,
      });
    }

    // Footer horizontal rule & text
    page.drawLine({
      start: { x: layout.leftRuleOuterX, y: toPdfY(layout.footerRuleFromTopPt) },
      end: { x: layout.rightRuleX, y: toPdfY(layout.footerRuleFromTopPt) },
      thickness: 0.6,
      color: ruleColor,
    });

    const footerTitle = (config.footerTitle || config.documentTitle || '').trim();
    if (footerTitle) {
      drawSafeTruncated(
        page,
        footerTitle.toUpperCase(),
        layout.contentLeftX,
        toPdfY(layout.footerRuleFromTopPt + 15),
        layout.contentRightX - layout.contentLeftX - 70,
        8.5,
        regular,
        numColor
      );
    }

    const pageNumText = `Page ${p} of ${pageCount}`;
    const pageNumW = regular.widthOfTextAtSize(pageNumText, 8.5);
    page.drawText(pageNumText, {
      x: layout.contentRightX - pageNumW,
      y: toPdfY(layout.footerRuleFromTopPt + 15),
      size: 8.5,
      font: regular,
      color: numColor,
    });

    // Page 1 header & caption block
    if (p === 1) {
      const attorneyMaxW = layout.captionDividerX - layout.contentLeftX - 10;
      attorneyLines.forEach((line, idx) => {
        if (idx < layout.lineCount) {
          drawSafeTruncated(page, line, layout.contentLeftX, lineY(idx), attorneyMaxW, 10.5);
        }
      });

      const courtName = config.courtName.trim();
      const county = config.countyOrDistrict.trim();
      if (courtName) {
        const w = bold.widthOfTextAtSize(courtName, 11);
        const centerX = layout.contentLeftX + (layout.contentRightX - layout.contentLeftX) / 2;
        page.drawText(courtName, {
          x: Math.max(layout.contentLeftX, centerX - w / 2),
          y: lineY(7),
          size: 11,
          font: bold,
          color: ink,
        });
      }
      if (county) {
        const w = bold.widthOfTextAtSize(county, 10.5);
        const centerX = layout.contentLeftX + (layout.contentRightX - layout.contentLeftX) / 2;
        page.drawText(county, {
          x: Math.max(layout.contentLeftX, centerX - w / 2),
          y: lineY(8),
          size: 10.5,
          font: bold,
          color: ink,
        });
      }

      if (hasCaptionContent) {
        const captionTopY = lineY(10) + 14;
        const captionBottomY = lineY(17) - 8;

        // Closing parenthesis style caption bracket & bottom rule
        page.drawLine({
          start: { x: layout.captionDividerX, y: captionTopY },
          end: { x: layout.captionDividerX, y: captionBottomY },
          thickness: 0.75,
          color: ruleColor,
        });
        page.drawLine({
          start: { x: layout.contentLeftX, y: captionBottomY },
          end: { x: layout.captionDividerX, y: captionBottomY },
          thickness: 0.75,
          color: ruleColor,
        });

        const leftCapW = layout.captionDividerX - layout.contentLeftX - 12;
        const rightCapX = layout.captionDividerX + 12;
        const rightCapW = layout.contentRightX - rightCapX;

        if (config.plaintiff.trim()) {
          drawSafeTruncated(page, config.plaintiff.trim().toUpperCase(), layout.contentLeftX, lineY(10), leftCapW, 10.5, bold);
          page.drawText('Plaintiff,', { x: layout.contentLeftX + 18, y: lineY(11), size: 10.5, font: regular, color: ink });
        }

        page.drawText('vs.', { x: layout.contentLeftX + 18, y: lineY(13), size: 10.5, font: regular, color: ink });

        if (config.defendant.trim()) {
          drawSafeTruncated(page, config.defendant.trim().toUpperCase(), layout.contentLeftX, lineY(15), leftCapW, 10.5, bold);
          page.drawText('Defendant.', { x: layout.contentLeftX + 18, y: lineY(16), size: 10.5, font: regular, color: ink });
        }

        if (config.caseNumber.trim()) {
          drawSafeTruncated(
            page,
            `Case No.: ${config.caseNumber.trim()}`,
            rightCapX,
            lineY(10),
            rightCapW,
            10.5,
            bold
          );
        }
        if (config.documentTitle.trim()) {
          drawSafeTruncated(
            page,
            config.documentTitle.trim().toUpperCase(),
            rightCapX,
            lineY(12),
            rightCapW,
            10.5,
            bold
          );
        }
      }
    }
  }

  doc.setTitle('');
  doc.setAuthor('');
  doc.setCreator('');
  doc.setProducer('');

  return await doc.save({ useObjectStreams: true });
}
