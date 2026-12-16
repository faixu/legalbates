import {
  PDFDocument,
  PDFName,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';

export interface SlipSheetSpec {
  exhibitId: string;
  description?: string;
  caseCaption?: string;
  docketNo?: string;
}

export const US_LETTER_WIDTH_PT = 612; // 8.5"
export const US_LETTER_HEIGHT_PT = 792; // 11"

function toWinAnsiSafe(text: string): string {
  return (text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\xFF]/g, '');
}

function wrapTextLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
  maxLines = 3
): string[] {
  const clean = toWinAnsiSafe(text).trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(word);
        current = '';
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function sanitizeSlipSheetMetadata(pdfDoc: PDFDocument): void {
  pdfDoc.setTitle('');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('');
  pdfDoc.setKeywords([]);
  pdfDoc.setCreator('');
  pdfDoc.setProducer('');
  pdfDoc.setCreationDate(new Date(0));
  pdfDoc.setModificationDate(new Date(0));
  try {
    pdfDoc.catalog.delete(PDFName.of('Metadata'));
    pdfDoc.catalog.delete(PDFName.of('PieceInfo'));
  } catch {
    // Ignore if absent
  }
}

export function drawCenteredCourtSlipSheetPage(
  pdfDoc: PDFDocument,
  spec: SlipSheetSpec,
  fonts: {
    helvetica: PDFFont;
    helveticaBold: PDFFont;
    monoFont?: PDFFont;
  }
): PDFPage {
  const page = pdfDoc.addPage([US_LETTER_WIDTH_PT, US_LETTER_HEIGHT_PT]);
  const width = US_LETTER_WIDTH_PT;

  // Crisp pure white background rectangle for explicit white canvas in all viewers
  page.drawRectangle({
    x: 0,
    y: 0,
    width: US_LETTER_WIDTH_PT,
    height: US_LETTER_HEIGHT_PT,
    color: rgb(1, 1, 1),
  });

  const cleanCaption = toWinAnsiSafe(spec.caseCaption || '').trim();
  const cleanDocket = toWinAnsiSafe(spec.docketNo || '').trim();
  const cleanExhibitId = toWinAnsiSafe(spec.exhibitId || 'EXHIBIT A').trim().toUpperCase() || 'EXHIBIT A';
  const cleanDescription = toWinAnsiSafe(spec.description || '').trim();

  if (cleanCaption) {
    const captionLines = wrapTextLines(cleanCaption.toUpperCase(), fonts.helveticaBold, 11, 480, 2);
    let capY = 696;
    for (const line of captionLines) {
      const capW = fonts.helveticaBold.widthOfTextAtSize(line, 11);
      page.drawText(line, {
        x: (width - capW) / 2,
        y: capY,
        size: 11,
        font: fonts.helveticaBold,
        color: rgb(51 / 255, 65 / 255, 85 / 255),
      });
      capY -= 16;
    }
  }

  if (cleanDocket) {
    const docketFont = fonts.monoFont || fonts.helvetica;
    const docketLines = wrapTextLines(cleanDocket, docketFont, 10, 480, 1);
    if (docketLines[0]) {
      const docketW = docketFont.widthOfTextAtSize(docketLines[0], 10);
      page.drawText(docketLines[0], {
        x: (width - docketW) / 2,
        y: cleanCaption ? 658 : 696,
        size: 10,
        font: docketFont,
        color: rgb(71 / 255, 85 / 255, 105 / 255),
      });
    }
  }

  // Subtle eyebrow
  const eyebrow = 'COURT EXHIBIT SLIP SHEET';
  const eyebrowW = fonts.helveticaBold.widthOfTextAtSize(eyebrow, 9.5);
  page.drawText(eyebrow, {
    x: (width - eyebrowW) / 2,
    y: 486,
    size: 9.5,
    font: fonts.helveticaBold,
    color: rgb(30 / 255, 58 / 255, 138 / 255),
  });

  // Main Centered Exhibit ID (e.g., EXHIBIT A)
  let idFontSize = 36;
  while (idFontSize > 18 && fonts.helveticaBold.widthOfTextAtSize(cleanExhibitId, idFontSize) > 480) {
    idFontSize -= 2;
  }
  const idW = fonts.helveticaBold.widthOfTextAtSize(cleanExhibitId, idFontSize);
  page.drawText(cleanExhibitId, {
    x: (width - idW) / 2,
    y: 432,
    size: idFontSize,
    font: fonts.helveticaBold,
    color: rgb(15 / 255, 23 / 255, 42 / 255),
  });

  // Clean horizontal divider rule
  page.drawLine({
    start: { x: 186, y: 404 },
    end: { x: 426, y: 404 },
    thickness: 1.5,
    color: rgb(30 / 255, 58 / 255, 138 / 255),
  });

  // Optional Centered Exhibit Description
  if (cleanDescription) {
    const descLines = wrapTextLines(cleanDescription, fonts.helvetica, 14, 460, 3);
    let descY = 372;
    for (const line of descLines) {
      const lineW = fonts.helvetica.widthOfTextAtSize(line, 14);
      page.drawText(line, {
        x: (width - lineW) / 2,
        y: descY,
        size: 14,
        font: fonts.helvetica,
        color: rgb(51 / 255, 65 / 255, 85 / 255),
      });
      descY -= 20;
    }
  }

  return page;
}

/**
 * Generates a standalone 8.5" x 11" (612x792 pt) Court Exhibit Slip Sheets PDF packet
 * for printing, digital insertion, or court binder dividers.
 */
export async function generateStandaloneSlipSheetsPdf(
  specs: SlipSheetSpec[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const safeSpecs = specs.length > 0 ? specs : [{ exhibitId: 'EXHIBIT A' }];
  const pdfDoc = await PDFDocument.create();
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);

  for (const spec of safeSpecs) {
    drawCenteredCourtSlipSheetPage(pdfDoc, spec, {
      helvetica,
      helveticaBold,
      monoFont,
    });
  }

  sanitizeSlipSheetMetadata(pdfDoc);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: safeSpecs.length,
  };
}

/**
 * Inserts a full-page 8.5" x 11" Court Exhibit Slip Sheet directly before an uploaded PDF.
 */
export async function insertSlipSheetBeforeExhibitPdf(
  sourceBytes: Uint8Array,
  spec: SlipSheetSpec
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const outDoc = await PDFDocument.create();
  const helvetica = await outDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await outDoc.embedFont(StandardFonts.HelveticaBold);
  const monoFont = await outDoc.embedFont(StandardFonts.Courier);

  drawCenteredCourtSlipSheetPage(outDoc, spec, {
    helvetica,
    helveticaBold,
    monoFont,
  });

  const srcDoc = await PDFDocument.load(sourceBytes);
  const copiedPages = await outDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  for (const copied of copiedPages) {
    outDoc.addPage(copied);
  }

  sanitizeSlipSheetMetadata(outDoc);
  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    pageCount: 1 + copiedPages.length,
  };
}
