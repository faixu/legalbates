/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side processing engine for all 34 Generic PDF Tools on LegalBates.
 * Uses pdf-lib, pdfjs-dist, HTML5 Canvas, and JSZip strictly in browser RAM (zero server uploads).
 */

import JSZip from 'jszip';
import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFName,
  PDFRadioGroup,
  PDFTextField,
  StandardFonts,
  degrees,
  rgb,
  type PDFFont,
} from 'pdf-lib';

export type StandardPaperSize = 'us-letter' | 'iso-a4' | 'us-legal' | 'iso-a3' | 'fit-image';
export type PageOrientation = 'portrait' | 'landscape';

export interface PaperDimensions {
  width: number;
  height: number;
  label: string;
}

export function getStandardPaperDimensions(
  size: Exclude<StandardPaperSize, 'fit-image'>,
  orientation: PageOrientation = 'portrait'
): PaperDimensions {
  const base: Record<Exclude<StandardPaperSize, 'fit-image'>, PaperDimensions> = {
    'us-letter': { width: 612, height: 792, label: 'US Letter (8.5 × 11 in)' },
    'iso-a4': { width: 595.28, height: 841.89, label: 'ISO A4 (210 × 297 mm)' },
    'us-legal': { width: 612, height: 1008, label: 'US Legal (8.5 × 14 in)' },
    'iso-a3': { width: 841.89, height: 1190.55, label: 'ISO A3 (297 × 420 mm)' },
  };
  const dims = base[size];
  if (orientation === 'landscape') {
    return {
      width: dims.height,
      height: dims.width,
      label: `${dims.label} Landscape`,
    };
  }
  return dims;
}

/**
 * Sanitizes text to safe WinAnsi characters supported by pdf-lib StandardFonts
 * so curly quotes, em-dashes, bullets, or symbols never throw encoding errors.
 */
export function sanitizeWinAnsiText(input: string): string {
  return (input || '')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\t/g, '  ')
    .replace(/[^\x20-\x7E\xA0-\xFF\r\n]/g, ' ');
}

export function stripPdfMetadataSafe(pdfDoc: PDFDocument): void {
  pdfDoc.setTitle('');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('');
  pdfDoc.setKeywords([]);
  pdfDoc.setCreator('');
  pdfDoc.setProducer('');
  try {
    pdfDoc.catalog.delete(PDFName.of('Metadata'));
    pdfDoc.catalog.delete(PDFName.of('PieceInfo'));
  } catch {
    // Ignore when absent
  }
}

/**
 * Parses comma-separated 1-indexed page ranges like "1, 3-5, 8" into a sorted, deduplicated
 * array of valid 1-based page numbers within [1, totalPages].
 */
export function parsePageSelectionList(input: string, totalPages: number): number[] {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const raw = (input || '').trim();
  if (!raw) return [];
  const chosen = new Set<number>();
  for (const token of raw.split(',')) {
    const clean = token.trim();
    if (!clean) continue;
    const rangeMatch = clean.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const a = Math.max(1, Math.min(safeTotal, parseInt(rangeMatch[1], 10)));
      const b = Math.max(1, Math.min(safeTotal, parseInt(rangeMatch[2], 10)));
      const [start, end] = a <= b ? [a, b] : [b, a];
      for (let p = start; p <= end; p += 1) chosen.add(p);
    } else if (/^\d+$/.test(clean)) {
      const n = parseInt(clean, 10);
      if (n >= 1 && n <= safeTotal) chosen.add(n);
    }
  }
  return Array.from(chosen).sort((a, b) => a - b);
}

function wrapLineToWidth(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const clean = sanitizeWinAnsiText(text).replace(/\r\n/g, '\n');
  if (!clean.trim()) return [''];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break ultra-long single tokens safely
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, fontSize) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeXmlChars(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function decodeXmlEntities(str: string): string {
  return (str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)));
}

// ============================================================================
// 1. ORGANIZE & PAGES ENGINE
// ============================================================================

export async function mergePdfDocuments(
  files: Array<{ name: string; bytes: Uint8Array }>,
  sanitizeMetadata = true
): Promise<{ bytes: Uint8Array; totalPages: number }> {
  if (files.length === 0) {
    throw new Error('Add at least one PDF file to merge.');
  }
  const merged = await PDFDocument.create();
  for (const item of files) {
    const src = await PDFDocument.load(item.bytes, { ignoreEncryption: true });
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    for (const page of copied) {
      merged.addPage(page);
    }
  }
  if (sanitizeMetadata) stripPdfMetadataSafe(merged);
  const bytes = await merged.save({ useObjectStreams: true });
  return { bytes, totalPages: merged.getPageCount() };
}

export async function removePdfPages(
  pdfBytes: Uint8Array,
  pagesToRemove1Based: number[],
  sanitizeMetadata = false
): Promise<{ bytes: Uint8Array; remainingPages: number; removedCount: number }> {
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const removeSet = new Set(pagesToRemove1Based.filter((p) => p >= 1 && p <= total));
  const keepIndices: number[] = [];
  for (let i = 0; i < total; i += 1) {
    if (!removeSet.has(i + 1)) keepIndices.push(i);
  }
  if (keepIndices.length === 0) {
    throw new Error('Cannot remove every page. Keep at least 1 page in the output PDF.');
  }
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, keepIndices);
  for (const page of copied) out.addPage(page);
  if (sanitizeMetadata) stripPdfMetadataSafe(out);
  const bytes = await out.save({ useObjectStreams: true });
  return {
    bytes,
    remainingPages: keepIndices.length,
    removedCount: total - keepIndices.length,
  };
}

export async function extractPdfPages(
  pdfBytes: Uint8Array,
  pagesToExtract1Based: number[],
  separateFiles = false
): Promise<Array<{ fileName: string; bytes: Uint8Array; pageCount: number }>> {
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const validPages = Array.from(
    new Set(pagesToExtract1Based.filter((p) => p >= 1 && p <= total))
  ).sort((a, b) => a - b);

  if (validPages.length === 0) {
    throw new Error('Select at least one valid page number to extract.');
  }

  if (separateFiles) {
    const results: Array<{ fileName: string; bytes: Uint8Array; pageCount: number }> = [];
    for (const p of validPages) {
      const single = await PDFDocument.create();
      const [copied] = await single.copyPages(src, [p - 1]);
      single.addPage(copied);
      const bytes = await single.save({ useObjectStreams: true });
      results.push({
        fileName: `extracted_page_${String(p).padStart(3, '0')}.pdf`,
        bytes,
        pageCount: 1,
      });
    }
    return results;
  }

  const out = await PDFDocument.create();
  const copied = await out.copyPages(
    src,
    validPages.map((p) => p - 1)
  );
  for (const page of copied) out.addPage(page);
  const bytes = await out.save({ useObjectStreams: true });
  return [
    {
      fileName: `extracted_pages_${validPages[0]}-${validPages[validPages.length - 1]}.pdf`,
      bytes,
      pageCount: validPages.length,
    },
  ];
}

export interface OrganizePageInstruction {
  /** 1-based original page index */
  sourcePageNumber: number;
  /** Additional clockwise rotation degrees (0, 90, 180, 270) */
  rotationDelta: 0 | 90 | 180 | 270;
}

export async function organizePdfPages(
  pdfBytes: Uint8Array,
  instructions: OrganizePageInstruction[]
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (instructions.length === 0) {
    throw new Error('Keep at least one page before saving the organized PDF.');
  }
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const total = src.getPageCount();
  const out = await PDFDocument.create();

  for (const inst of instructions) {
    if (inst.sourcePageNumber < 1 || inst.sourcePageNumber > total) continue;
    const [copied] = await out.copyPages(src, [inst.sourcePageNumber - 1]);
    if (inst.rotationDelta) {
      const current = copied.getRotation().angle;
      copied.setRotation(degrees((current + inst.rotationDelta) % 360));
    }
    out.addPage(copied);
  }

  if (out.getPageCount() === 0) {
    throw new Error('No valid pages remained to save.');
  }
  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, pageCount: out.getPageCount() };
}

export async function rotatePdfPages(
  pdfBytes: Uint8Array,
  angleClockwise: 90 | 180 | 270,
  targetPages1Based?: number[]
): Promise<{ bytes: Uint8Array; rotatedCount: number; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const targetSet =
    targetPages1Based && targetPages1Based.length > 0 ? new Set(targetPages1Based) : null;
  let rotatedCount = 0;

  pages.forEach((page, idx) => {
    if (!targetSet || targetSet.has(idx + 1)) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angleClockwise) % 360));
      rotatedCount += 1;
    }
  });

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, rotatedCount, pageCount: pages.length };
}

export interface CropPdfMargins {
  topPt: number;
  rightPt: number;
  bottomPt: number;
  leftPt: number;
  targetPages1Based?: number[];
}

export async function cropPdfPages(
  pdfBytes: Uint8Array,
  margins: CropPdfMargins
): Promise<{ bytes: Uint8Array; croppedCount: number; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const targetSet =
    margins.targetPages1Based && margins.targetPages1Based.length > 0
      ? new Set(margins.targetPages1Based)
      : null;

  let croppedCount = 0;
  pages.forEach((page, idx) => {
    if (targetSet && !targetSet.has(idx + 1)) return;
    const { x, y, width, height } = page.getMediaBox();
    const left = Math.max(0, margins.leftPt);
    const right = Math.max(0, margins.rightPt);
    const bottom = Math.max(0, margins.bottomPt);
    const top = Math.max(0, margins.topPt);

    const newW = Math.max(72, width - left - right);
    const newH = Math.max(72, height - top - bottom);
    const newX = x + Math.min(left, Math.max(0, width - newW));
    const newY = y + Math.min(bottom, Math.max(0, height - newH));

    page.setCropBox(newX, newY, newW, newH);
    page.setMediaBox(newX, newY, newW, newH);
    croppedCount += 1;
  });

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, croppedCount, pageCount: pages.length };
}

export async function resizePdfPages(
  pdfBytes: Uint8Array,
  paperSize: Exclude<StandardPaperSize, 'fit-image'>,
  orientation: PageOrientation = 'portrait',
  marginPt = 24
): Promise<{ bytes: Uint8Array; pageCount: number; targetDimensions: PaperDimensions }> {
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const dims = getStandardPaperDimensions(paperSize, orientation);
  const safeMargin = Math.max(0, Math.min(108, marginPt));
  const availW = Math.max(72, dims.width - safeMargin * 2);
  const availH = Math.max(72, dims.height - safeMargin * 2);

  for (let i = 0; i < src.getPageCount(); i += 1) {
    const srcPage = src.getPage(i);
    const { width: sw, height: sh } = srcPage.getSize();
    const embedded = await out.embedPage(srcPage);
    const newPage = out.addPage([dims.width, dims.height]);
    const scale = Math.min(availW / Math.max(1, sw), availH / Math.max(1, sh));
    const drawW = sw * scale;
    const drawH = sh * scale;
    newPage.drawPage(embedded, {
      x: (dims.width - drawW) / 2,
      y: (dims.height - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, pageCount: out.getPageCount(), targetDimensions: dims };
}

// ============================================================================
// 2. OPTIMIZE, REPAIR & OCR ENGINE
// ============================================================================

export type CompressionPreset = 'lossless' | 'balanced' | 'strong';

export async function compressPdfLossless(
  pdfBytes: Uint8Array,
  stripMeta = true
): Promise<{ bytes: Uint8Array; originalBytes: number; compressedBytes: number; pageCount: number }> {
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, src.getPageIndices());
  for (const page of copied) out.addPage(page);
  if (stripMeta) stripPdfMetadataSafe(out);
  const bytes = await out.save({ useObjectStreams: true, addDefaultPage: false });
  return {
    bytes,
    originalBytes: pdfBytes.byteLength,
    compressedBytes: bytes.byteLength,
    pageCount: out.getPageCount(),
  };
}

export interface RepairPdfDiagnostic {
  originalHeaderValid: boolean;
  hasEofMarker: boolean;
  recoveredPages: number;
  metadataCleaned: boolean;
  originalBytes: number;
  repairedBytes: number;
}

export async function repairPdfDocument(
  pdfBytes: Uint8Array,
  stripCorruptMetadata = true
): Promise<{ bytes: Uint8Array; report: RepairPdfDiagnostic }> {
  const headerSlice = new TextDecoder('latin1').decode(pdfBytes.slice(0, 16));
  const tailSlice = new TextDecoder('latin1').decode(
    pdfBytes.slice(Math.max(0, pdfBytes.byteLength - 128))
  );
  const originalHeaderValid = headerSlice.includes('%PDF-');
  const hasEofMarker = tailSlice.includes('%%EOF');

  const src = await PDFDocument.load(pdfBytes, {
    ignoreEncryption: true,
    throwOnInvalidObject: false,
    updateMetadata: false,
  });
  const total = src.getPageCount();
  if (total === 0) {
    throw new Error('No recoverable PDF pages were found inside this file.');
  }

  const rebuilt = await PDFDocument.create();
  let recovered = 0;
  for (let i = 0; i < total; i += 1) {
    try {
      const [copied] = await rebuilt.copyPages(src, [i]);
      rebuilt.addPage(copied);
      recovered += 1;
    } catch {
      // Skip irreparably corrupted page object
    }
  }
  if (recovered === 0) {
    throw new Error('Pages could not be copied from this severely corrupted PDF.');
  }
  if (stripCorruptMetadata) stripPdfMetadataSafe(rebuilt);
  const bytes = await rebuilt.save({ useObjectStreams: true });
  return {
    bytes,
    report: {
      originalHeaderValid,
      hasEofMarker,
      recoveredPages: recovered,
      metadataCleaned: stripCorruptMetadata,
      originalBytes: pdfBytes.byteLength,
      repairedBytes: bytes.byteLength,
    },
  };
}

// ============================================================================
// 3. CONVERT TO PDF ENGINE (DOCX, PPTX, XLSX/CSV, HTML, TEXT, IMAGES)
// ============================================================================

export interface TextToPdfOptions {
  paperSize?: Exclude<StandardPaperSize, 'fit-image'>;
  fontFamily?: 'Helvetica' | 'Times-Roman' | 'Courier';
  fontSize?: number;
  marginPt?: number;
  titleHeader?: string;
}

export interface StructuredParagraph {
  text: string;
  isHeading?: boolean;
  headingLevel?: 1 | 2 | 3;
}

export async function renderStructuredParagraphsToPdf(
  paragraphs: StructuredParagraph[],
  options: TextToPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const dims = getStandardPaperDimensions(options.paperSize || 'us-letter', 'portrait');
  const margin = Math.max(36, Math.min(96, options.marginPt ?? 54));
  const baseFontSize = Math.max(9, Math.min(16, options.fontSize ?? 11));
  const pdfDoc = await PDFDocument.create();

  const regularStd =
    options.fontFamily === 'Times-Roman'
      ? StandardFonts.TimesRoman
      : options.fontFamily === 'Courier'
      ? StandardFonts.Courier
      : StandardFonts.Helvetica;
  const boldStd =
    options.fontFamily === 'Times-Roman'
      ? StandardFonts.TimesRomanBold
      : options.fontFamily === 'Courier'
      ? StandardFonts.CourierBold
      : StandardFonts.HelveticaBold;

  const regularFont = await pdfDoc.embedFont(regularStd);
  const boldFont = await pdfDoc.embedFont(boldStd);

  const maxWidth = dims.width - margin * 2;
  let page = pdfDoc.addPage([dims.width, dims.height]);
  let cursorY = dims.height - margin;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < margin) {
      page = pdfDoc.addPage([dims.width, dims.height]);
      cursorY = dims.height - margin;
    }
  };

  if (options.titleHeader && options.titleHeader.trim()) {
    const hdr = sanitizeWinAnsiText(options.titleHeader.trim());
    page.drawText(hdr, {
      x: margin,
      y: cursorY,
      size: baseFontSize + 5,
      font: boldFont,
      color: rgb(0.06, 0.09, 0.16),
    });
    cursorY -= baseFontSize + 18;
  }

  const safeParagraphs =
    paragraphs.length > 0 ? paragraphs : [{ text: '(Empty document)', isHeading: false }];

  for (const para of safeParagraphs) {
    const isH = Boolean(para.isHeading);
    const size = isH
      ? para.headingLevel === 1
        ? baseFontSize + 5
        : para.headingLevel === 2
        ? baseFontSize + 3
        : baseFontSize + 1.5
      : baseFontSize;
    const font = isH ? boldFont : regularFont;
    const lineHeight = size * 1.42;

    const rawLines = sanitizeWinAnsiText(para.text).split(/\r?\n/);
    for (const rawLine of rawLines) {
      const wrapped = wrapLineToWidth(rawLine, font, size, maxWidth);
      for (const line of wrapped) {
        ensureSpace(lineHeight);
        if (line.trim()) {
          page.drawText(line, {
            x: margin,
            y: cursorY,
            size,
            font,
            color: isH ? rgb(0.06, 0.09, 0.16) : rgb(0.14, 0.17, 0.22),
          });
        }
        cursorY -= lineHeight;
      }
    }
    cursorY -= isH ? 6 : 8;
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, pageCount: pdfDoc.getPageCount() };
}

/**
 * Parses a Word `.docx` OpenXML archive (or plain text buffer) into structured paragraphs
 * and compiles a clean searchable vector PDF locally.
 */
export async function convertDocxOrTextToPdf(
  fileBytes: Uint8Array,
  fileName: string,
  options: TextToPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number; paragraphCount: number }> {
  const lower = fileName.toLowerCase();
  const paragraphs: StructuredParagraph[] = [];

  if (lower.endsWith('.docx')) {
    const zip = await JSZip.loadAsync(fileBytes);
    const docXmlFile = zip.file('word/document.xml');
    if (!docXmlFile) {
      throw new Error('Invalid .docx archive: missing word/document.xml.');
    }
    const xml = await docXmlFile.async('string');
    const pMatches = xml.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [];
    for (const pBlock of pMatches) {
      const isHeading = /<w:pStyle\b[^>]*w:val="Heading([1-3])"/i.exec(pBlock);
      const textParts = Array.from(pBlock.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)).map((m) =>
        decodeXmlEntities(m[1])
      );
      const joined = textParts.join('').trim();
      if (joined) {
        paragraphs.push({
          text: joined,
          isHeading: Boolean(isHeading),
          headingLevel: isHeading
            ? (Math.min(3, Math.max(1, parseInt(isHeading[1], 10))) as 1 | 2 | 3)
            : undefined,
        });
      }
    }
  } else {
    const rawText = new TextDecoder('utf-8', { fatal: false }).decode(fileBytes);
    // Basic RTF stripping if .rtf
    const cleaned = lower.endsWith('.rtf')
      ? rawText
          .replace(/\\par[d]?/g, '\n')
          .replace(/\\'[0-9a-fA-F]{2}/g, ' ')
          .replace(/\\[a-z]+-?\d* ?/g, '')
          .replace(/[{}]/g, '')
      : rawText;
    for (const block of cleaned.split(/\r?\n\s*\r?\n/)) {
      const trimmed = block.trim();
      if (trimmed) paragraphs.push({ text: trimmed });
    }
  }

  const res = await renderStructuredParagraphsToPdf(paragraphs, options);
  return { ...res, paragraphCount: paragraphs.length };
}

/**
 * Parses a PowerPoint `.pptx` OpenXML archive and renders clean 16:9 widescreen PDF slides.
 */
export async function convertPptxToPdf(
  pptxBytes: Uint8Array,
  includeSlideNumbers = true
): Promise<{ bytes: Uint8Array; slideCount: number }> {
  const zip = await JSZip.loadAsync(pptxBytes);
  const slideEntries = Object.keys(zip.files)
    .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      const nb = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      return na - nb;
    });

  if (slideEntries.length === 0) {
    throw new Error('No slides found in this .pptx archive (expected ppt/slides/slide1.xml).');
  }

  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Standard 16:9 widescreen slide dimensions (960 × 540 pt)
  const slideW = 960;
  const slideH = 540;
  const margin = 56;

  for (let idx = 0; idx < slideEntries.length; idx += 1) {
    const xml = await zip.file(slideEntries[idx])!.async('string');
    const paraBlocks = xml.match(/<a:p\b[\s\S]*?<\/a:p>/g) || [];
    const lines: string[] = [];
    for (const block of paraBlocks) {
      const runs = Array.from(block.matchAll(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g)).map((m) =>
        decodeXmlEntities(m[1])
      );
      const joined = runs.join('').trim();
      if (joined) lines.push(joined);
    }

    const page = pdfDoc.addPage([slideW, slideH]);
    // Subtle slide header accent bar
    page.drawRectangle({
      x: 0,
      y: slideH - 8,
      width: slideW,
      height: 8,
      color: rgb(0.145, 0.388, 0.922),
    });

    let y = slideH - 64;
    const title = lines[0] || `Slide ${idx + 1}`;
    const titleLines = wrapLineToWidth(title, boldFont, 26, slideW - margin * 2);
    for (const tl of titleLines) {
      page.drawText(tl, {
        x: margin,
        y,
        size: 26,
        font: boldFont,
        color: rgb(0.06, 0.09, 0.16),
      });
      y -= 34;
    }

    y -= 10;
    const bodyLines = lines.slice(1);
    for (const bl of bodyLines) {
      const wrapped = wrapLineToWidth(`- ${bl}`, regularFont, 15, slideW - margin * 2 - 12);
      for (const wl of wrapped) {
        if (y < 52) break;
        page.drawText(wl, {
          x: margin + 8,
          y,
          size: 15,
          font: regularFont,
          color: rgb(0.2, 0.25, 0.33),
        });
        y -= 22;
      }
      y -= 6;
    }

    if (includeSlideNumbers) {
      const footer = `Slide ${idx + 1} of ${slideEntries.length}`;
      const fw = regularFont.widthOfTextAtSize(footer, 10);
      page.drawText(footer, {
        x: slideW - margin - fw,
        y: 22,
        size: 10,
        font: regularFont,
        color: rgb(0.45, 0.5, 0.58),
      });
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, slideCount: slideEntries.length };
}

export function parseCsvText(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csv.length; i += 1) {
    const ch = csv[i];
    const next = csv[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

function columnLettersToIndex(letters: string): number {
  let idx = 0;
  for (const ch of letters.toUpperCase()) {
    idx = idx * 26 + (ch.charCodeAt(0) - 64);
  }
  return Math.max(0, idx - 1);
}

export async function parseXlsxRows(xlsxBytes: Uint8Array): Promise<string[][]> {
  const zip = await JSZip.loadAsync(xlsxBytes);
  const sharedStrings: string[] = [];
  const ssFile = zip.file('xl/sharedStrings.xml');
  if (ssFile) {
    const ssXml = await ssFile.async('string');
    const siBlocks = ssXml.match(/<si\b[\s\S]*?<\/si>/g) || [];
    for (const si of siBlocks) {
      const parts = Array.from(si.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)).map((m) =>
        decodeXmlEntities(m[1])
      );
      sharedStrings.push(parts.join(''));
    }
  }

  const sheetPath =
    Object.keys(zip.files)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort()[0] || null;
  if (!sheetPath) {
    throw new Error('Invalid .xlsx workbook: no worksheet XML found.');
  }

  const sheetXml = await zip.file(sheetPath)!.async('string');
  const rowMatches = sheetXml.match(/<row\b[\s\S]*?<\/row>/g) || [];
  const table: string[][] = [];

  for (const rowXml of rowMatches) {
    const cells = rowXml.match(/<c\b[\s\S]*?<\/c>/g) || [];
    const rowArr: string[] = [];
    for (const cXml of cells) {
      const refMatch = cXml.match(/\br="([A-Z]+)\d+"/i);
      const colIdx = refMatch ? columnLettersToIndex(refMatch[1]) : rowArr.length;
      const typeMatch = cXml.match(/\bt="([^"]+)"/i);
      const cellType = typeMatch ? typeMatch[1] : '';
      let value = '';
      if (cellType === 's') {
        const vMatch = cXml.match(/<v>(\d+)<\/v>/);
        const sIdx = vMatch ? parseInt(vMatch[1], 10) : -1;
        value = sharedStrings[sIdx] ?? '';
      } else if (cellType === 'inlineStr') {
        const tParts = Array.from(cXml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)).map((m) =>
          decodeXmlEntities(m[1])
        );
        value = tParts.join('');
      } else {
        const vMatch = cXml.match(/<v>([\s\S]*?)<\/v>/);
        value = vMatch ? decodeXmlEntities(vMatch[1]) : '';
      }
      while (rowArr.length <= colIdx) rowArr.push('');
      rowArr[colIdx] = value;
    }
    if (rowArr.some((v) => v.trim().length > 0)) {
      table.push(rowArr);
    }
  }
  return table;
}

export async function renderTableRowsToPdf(
  rows: string[][],
  paperSize: Exclude<StandardPaperSize, 'fit-image'> = 'us-letter',
  orientation: PageOrientation = 'landscape',
  sheetTitle = 'Spreadsheet Export'
): Promise<{ bytes: Uint8Array; pageCount: number; rowCount: number }> {
  const dims = getStandardPaperDimensions(paperSize, orientation);
  const margin = 36;
  const pdfDoc = await PDFDocument.create();
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const safeRows = rows.length > 0 ? rows : [['(Empty spreadsheet)']];
  const colCount = Math.max(1, Math.min(12, Math.max(...safeRows.map((r) => r.length))));
  const tableWidth = dims.width - margin * 2;
  const colWidth = tableWidth / colCount;
  const rowHeight = 20;

  let page = pdfDoc.addPage([dims.width, dims.height]);
  let cursorY = dims.height - margin;

  const drawHeader = () => {
    page.drawText(sanitizeWinAnsiText(sheetTitle), {
      x: margin,
      y: cursorY,
      size: 13,
      font: boldFont,
      color: rgb(0.06, 0.09, 0.16),
    });
    cursorY -= 22;

    const headerRow = safeRows[0] || [];
    page.drawRectangle({
      x: margin,
      y: cursorY - rowHeight + 4,
      width: tableWidth,
      height: rowHeight,
      color: rgb(0.93, 0.95, 0.99),
      borderColor: rgb(0.75, 0.8, 0.88),
      borderWidth: 0.6,
    });
    for (let c = 0; c < colCount; c += 1) {
      const raw = sanitizeWinAnsiText(headerRow[c] || `Col ${c + 1}`);
      const clipped = clipTextToWidth(raw, boldFont, 9, colWidth - 8);
      page.drawText(clipped, {
        x: margin + c * colWidth + 4,
        y: cursorY - 10,
        size: 9,
        font: boldFont,
        color: rgb(0.06, 0.09, 0.16),
      });
    }
    cursorY -= rowHeight;
  };

  drawHeader();

  for (let r = 1; r < safeRows.length; r += 1) {
    if (cursorY - rowHeight < margin) {
      page = pdfDoc.addPage([dims.width, dims.height]);
      cursorY = dims.height - margin;
      drawHeader();
    }
    const row = safeRows[r];
    page.drawRectangle({
      x: margin,
      y: cursorY - rowHeight + 4,
      width: tableWidth,
      height: rowHeight,
      color: r % 2 === 0 ? rgb(0.985, 0.988, 0.994) : rgb(1, 1, 1),
      borderColor: rgb(0.86, 0.89, 0.93),
      borderWidth: 0.4,
    });
    for (let c = 0; c < colCount; c += 1) {
      const raw = sanitizeWinAnsiText(row[c] || '');
      const clipped = clipTextToWidth(raw, regularFont, 8.5, colWidth - 8);
      page.drawText(clipped, {
        x: margin + c * colWidth + 4,
        y: cursorY - 10,
        size: 8.5,
        font: regularFont,
        color: rgb(0.15, 0.19, 0.25),
      });
    }
    cursorY -= rowHeight;
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, pageCount: pdfDoc.getPageCount(), rowCount: safeRows.length };
}

function clipTextToWidth(text: string, font: PDFFont, size: number, maxWidth: number): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && font.widthOfTextAtSize(`${out}...`, size) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

export async function convertSpreadsheetToPdf(
  fileBytes: Uint8Array,
  fileName: string,
  paperSize: Exclude<StandardPaperSize, 'fit-image'> = 'us-letter',
  orientation: PageOrientation = 'landscape'
): Promise<{ bytes: Uint8Array; pageCount: number; rowCount: number }> {
  const lower = fileName.toLowerCase();
  const rows = lower.endsWith('.xlsx')
    ? await parseXlsxRows(fileBytes)
    : parseCsvText(new TextDecoder('utf-8', { fatal: false }).decode(fileBytes));
  return renderTableRowsToPdf(rows, paperSize, orientation, fileName);
}

/**
 * Safely converts raw HTML markup to structured paragraphs without executing scripts
 * (works in both browser and Node unit tests).
 */
export function parseHtmlToStructuredParagraphs(html: string): StructuredParagraph[] {
  const withoutScripts = (html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  const paragraphs: StructuredParagraph[] = [];
  const blockRegex = /<(h[1-3]|p|li|tr|div)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(withoutScripts)) !== null) {
    const tag = match[1].toLowerCase();
    const inner = decodeXmlEntities(
      match[2]
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ' | ')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/[ \t]+/g, ' ')
      .trim();
    if (!inner) continue;
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      paragraphs.push({
        text: inner,
        isHeading: true,
        headingLevel: parseInt(tag[1], 10) as 1 | 2 | 3,
      });
    } else if (tag === 'li') {
      paragraphs.push({ text: `- ${inner}` });
    } else {
      paragraphs.push({ text: inner });
    }
  }

  if (paragraphs.length === 0) {
    const fallback = decodeXmlEntities(withoutScripts.replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (fallback) paragraphs.push({ text: fallback });
  }
  return paragraphs;
}

export async function convertHtmlToPdf(
  htmlString: string,
  options: TextToPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const paragraphs = parseHtmlToStructuredParagraphs(htmlString);
  return renderStructuredParagraphsToPdf(paragraphs, options);
}

export async function imagesToPdfDocument(
  images: Array<{ name: string; bytes: Uint8Array; mime: 'image/jpeg' | 'image/png' }>,
  paperSize: StandardPaperSize = 'us-letter',
  orientation: PageOrientation = 'portrait',
  marginPt = 24
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  if (images.length === 0) {
    throw new Error('Add at least one image to build a PDF.');
  }
  const pdfDoc = await PDFDocument.create();
  for (const img of images) {
    const embedded =
      img.mime === 'image/png'
        ? await pdfDoc.embedPng(img.bytes)
        : await pdfDoc.embedJpg(img.bytes);
    const { width: iw, height: ih } = embedded.scale(1);

    if (paperSize === 'fit-image') {
      const page = pdfDoc.addPage([iw + marginPt * 2, ih + marginPt * 2]);
      page.drawImage(embedded, { x: marginPt, y: marginPt, width: iw, height: ih });
    } else {
      const dims = getStandardPaperDimensions(paperSize, orientation);
      const page = pdfDoc.addPage([dims.width, dims.height]);
      const availW = Math.max(48, dims.width - marginPt * 2);
      const availH = Math.max(48, dims.height - marginPt * 2);
      const scale = Math.min(availW / iw, availH / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      page.drawImage(embedded, {
        x: (dims.width - drawW) / 2,
        y: (dims.height - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }
  stripPdfMetadataSafe(pdfDoc);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, pageCount: pdfDoc.getPageCount() };
}

// ============================================================================
// 4. CONVERT FROM PDF ENGINE (DOCX, PPTX, XLSX, CSV, MARKDOWN, PDF/A)
// ============================================================================

/**
 * Generates a valid Microsoft Word `.docx` OpenXML archive from extracted page texts.
 */
export async function buildDocxFromPages(
  pages: Array<{ pageNumber: number; lines: string[] }>,
  docTitle = 'Converted Document'
): Promise<Uint8Array> {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  const bodyXmlParts: string[] = [
    `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">${escapeXmlChars(docTitle)}</w:t></w:r></w:p>`,
  ];

  pages.forEach((pg, idx) => {
    if (idx > 0) {
      bodyXmlParts.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    }
    const safeLines = pg.lines.length > 0 ? pg.lines : [`(Page ${pg.pageNumber}: no selectable text found)`];
    for (const line of safeLines) {
      bodyXmlParts.push(
        `<w:p><w:r><w:t xml:space="preserve">${escapeXmlChars(line)}</w:t></w:r></w:p>`
      );
    }
  });

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyXmlParts.join('\n    ')}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`
  );

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

/**
 * Generates a valid Microsoft Excel `.xlsx` OpenXML archive from rows.
 */
export async function buildXlsxFromRows(rows: string[][], sheetName = 'ExtractedData'): Promise<Uint8Array> {
  const zip = new JSZip();
  const safeRows = rows.length > 0 ? rows : [['No tabular data found']];

  const colName = (idx: number): string => {
    let n = idx + 1;
    let name = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      name = String.fromCharCode(65 + rem) + name;
      n = Math.floor((n - 1) / 26);
    }
    return name;
  };

  const rowsXml = safeRows
    .map((row, rIdx) => {
      const cellsXml = row
        .map((val, cIdx) => {
          const ref = `${colName(cIdx)}${rIdx + 1}`;
          return `<c r="${ref}" t="inlineStr"><is><t>${escapeXmlChars(val)}</t></is></c>`;
        })
        .join('');
      return `<row r="${rIdx + 1}">${cellsXml}</row>`;
    })
    .join('\n    ');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
  );

  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${escapeXmlChars(sheetName.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`
  );

  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`
  );

  zip.file(
    'xl/worksheets/sheet1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    ${rowsXml}
  </sheetData>
</worksheet>`
  );

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export function rowsToCsvString(rows: string[][]): string {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const clean = cell ?? '';
          return /[",\r\n]/.test(clean) ? `"${clean.replace(/"/g, '""')}"` : clean;
        })
        .join(',')
    )
    .join('\n');
}

/**
 * Generates a valid Microsoft PowerPoint `.pptx` OpenXML archive containing one slide per PNG/text item.
 */
export async function buildPptxFromSlides(
  slides: Array<{ title: string; bodyLines: string[]; pngBytes?: Uint8Array }>
): Promise<Uint8Array> {
  const zip = new JSZip();
  const safeSlides =
    slides.length > 0 ? slides : [{ title: 'Slide 1', bodyLines: ['Converted from PDF'] }];

  const slideContentTypes = safeSlides
    .map(
      (_s, i) =>
        `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
    )
    .join('\n  ');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  ${slideContentTypes}
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`
  );

  const sldIdLst = safeSlides
    .map((_s, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 1}"/>`)
    .join('');

  zip.file(
    'ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst>${sldIdLst}</p:sldIdLst>
  <p:sldSz cx="9144000" cy="5143500" type="screen16x9"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`
  );

  const presRels = safeSlides
    .map(
      (_s, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`
    )
    .join('\n  ');

  zip.file(
    'ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${presRels}
</Relationships>`
  );

  safeSlides.forEach((slide, i) => {
    const idx = i + 1;
    let picXml = '';
    if (slide.pngBytes) {
      zip.file(`ppt/media/image${idx}.png`, slide.pngBytes);
      zip.file(
        `ppt/slides/_rels/slide${idx}.xml.rels`,
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdImg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${idx}.png"/>
</Relationships>`
      );
      picXml = `<p:pic>
        <p:nvPicPr><p:cNvPr id="3" name="Slide Image ${idx}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
        <p:blipFill><a:blip r:embed="rIdImg"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
        <p:spPr><a:xfrm><a:off x="457200" y="228600"/><a:ext cx="8229600" cy="4686300"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      </p:pic>`;
    }

    const paragraphsXml = [slide.title, ...slide.bodyLines]
      .filter((t) => t.trim())
      .map(
        (line) =>
          `<a:p><a:r><a:t>${escapeXmlChars(line)}</a:t></a:r></a:p>`
      )
      .join('');

    zip.file(
      `ppt/slides/slide${idx}.xml`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      ${picXml || `<p:sp><p:nvSpPr><p:cNvPr id="2" name="TextBox"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="457200" y="342900"/><a:ext cx="8229600" cy="4457700"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/>${paragraphsXml}</p:txBody></p:sp>`}
    </p:spTree>
  </p:cSld>
</p:sld>`
    );
  });

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export function formatPagesAsMarkdown(
  pages: Array<{ pageNumber: number; items: Array<{ text: string; fontSize: number }> }>,
  includePageDividers = true
): string {
  const charCountBySize = new Map<number, number>();
  for (const page of pages) {
    for (const item of page.items) {
      if (item.fontSize > 0 && item.text.trim()) {
        const rounded = Math.round(item.fontSize * 2) / 2;
        charCountBySize.set(rounded, (charCountBySize.get(rounded) || 0) + item.text.trim().length);
      }
    }
  }
  let medianSize = 11;
  let maxChars = -1;
  for (const [size, count] of charCountBySize.entries()) {
    if (count > maxChars || (count === maxChars && size < medianSize)) {
      maxChars = count;
      medianSize = size;
    }
  }

  const chunks: string[] = [];
  for (const page of pages) {
    if (includePageDividers && page.pageNumber > 1) {
      chunks.push(`---\n\n<!-- Page ${page.pageNumber} -->`);
    }
    const pageLines: string[] = [];
    for (const item of page.items) {
      const text = item.text.trim();
      if (!text) continue;
      if (item.fontSize >= medianSize * 1.45 && text.length < 120) {
        pageLines.push(`# ${text}`);
      } else if (item.fontSize >= medianSize * 1.18 && text.length < 140) {
        pageLines.push(`## ${text}`);
      } else {
        pageLines.push(text);
      }
    }
    chunks.push(
      pageLines.length > 0
        ? pageLines.join('\n\n')
        : `*(Page ${page.pageNumber}: image-only scan — no embedded text)*`
    );
  }
  return chunks.join('\n\n') + '\n';
}

export async function convertPdfToPdfA(
  pdfBytes: Uint8Array,
  conformance: '1B' | '2B' = '1B'
): Promise<{ bytes: Uint8Array; pageCount: number; pdfaLabel: string }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  try {
    const form = pdfDoc.getForm();
    if (form.getFields().length > 0) {
      form.flatten();
    }
  } catch {
    // Ignore when no AcroForm present
  }

  const part = conformance === '2B' ? '2' : '1';
  const nowIso = new Date().toISOString();
  const xmpXml = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/">
      <pdfaid:part>${part}</pdfaid:part>
      <pdfaid:conformance>B</pdfaid:conformance>
      <xmp:ModifyDate>${nowIso}</xmp:ModifyDate>
      <xmp:CreatorTool>LegalBates Client-Side PDF/A Archiver</xmp:CreatorTool>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

  const xmpBytes = new TextEncoder().encode(xmpXml);
  const metadataStream = pdfDoc.context.stream(xmpBytes, {
    Type: 'Metadata',
    Subtype: 'XML',
    Length: xmpBytes.length,
  });
  const metadataRef = pdfDoc.context.register(metadataStream);
  pdfDoc.catalog.set(PDFName.of('Metadata'), metadataRef);
  pdfDoc.setProducer(`LegalBates PDF/A-${part}b Archival Export`);

  const bytes = await pdfDoc.save({ useObjectStreams: false });
  return {
    bytes,
    pageCount: pdfDoc.getPageCount(),
    pdfaLabel: `PDF/A-${part}b`,
  };
}

// ============================================================================
// 5. EDIT, SIGN, STAMP, FORMS, SECURITY & COMPARE ENGINE
// ============================================================================

export type PageNumberFormat = 'digits' | 'page-of-total' | 'slash-total' | 'dashes';
export type PageNumberPosition =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right'
  | 'top-left';

export interface AddPageNumbersOptions {
  format: PageNumberFormat;
  position: PageNumberPosition;
  startNumber: number;
  fontSize: number;
  marginPt: number;
  skipFirstPage: boolean;
  prefix?: string;
}

export async function addPageNumbersToPdf(
  pdfBytes: Uint8Array,
  options: AddPageNumbersOptions
): Promise<{ bytes: Uint8Array; numberedCount: number; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const total = pages.length;
  const safeSize = Math.max(8, Math.min(24, options.fontSize || 10));
  const safeMargin = Math.max(16, Math.min(72, options.marginPt || 28));
  let numberedCount = 0;

  pages.forEach((page, idx) => {
    if (options.skipFirstPage && idx === 0) return;
    const num = (options.startNumber || 1) + (options.skipFirstPage ? idx - 1 : idx);
    const effectiveTotal = options.skipFirstPage ? Math.max(1, total - 1) : total;
    const prefix = sanitizeWinAnsiText(options.prefix || '');
    const text =
      options.format === 'page-of-total'
        ? `${prefix}Page ${num} of ${effectiveTotal}`
        : options.format === 'slash-total'
        ? `${prefix}${num} / ${effectiveTotal}`
        : options.format === 'dashes'
        ? `${prefix}- ${num} -`
        : `${prefix}${num}`;

    const { width, height } = page.getSize();
    const tw = font.widthOfTextAtSize(text, safeSize);
    const isTop = options.position.startsWith('top-');
    const y = isTop ? height - safeMargin - safeSize : safeMargin;
    const x = options.position.endsWith('-left')
      ? safeMargin
      : options.position.endsWith('-right')
      ? Math.max(safeMargin, width - safeMargin - tw)
      : Math.max(safeMargin, (width - tw) / 2);

    page.drawText(text, {
      x,
      y,
      size: safeSize,
      font,
      color: rgb(0.12, 0.16, 0.23),
    });
    numberedCount += 1;
  });

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, numberedCount, pageCount: total };
}

export interface GenericWatermarkOptions {
  text: string;
  placement: 'diagonal' | 'top-header' | 'bottom-footer';
  opacity: number;
  fontSize: number;
  color: 'slate' | 'crimson' | 'blue';
}

export async function watermarkPdfDocument(
  pdfBytes: Uint8Array,
  options: GenericWatermarkOptions
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const text = sanitizeWinAnsiText(options.text.trim() || 'CONFIDENTIAL');
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const colorRgb =
    options.color === 'crimson'
      ? rgb(0.75, 0.12, 0.16)
      : options.color === 'blue'
      ? rgb(0.145, 0.388, 0.922)
      : rgb(0.25, 0.29, 0.36);
  const safeOpacity = Math.max(0.08, Math.min(0.95, options.opacity));
  const safeSize = Math.max(10, Math.min(72, options.fontSize));

  for (const page of pdfDoc.getPages()) {
    const { width, height } = page.getSize();
    if (options.placement === 'diagonal') {
      const tw = font.widthOfTextAtSize(text, safeSize);
      const rad = Math.PI / 4;
      const cx = width / 2;
      const cy = height / 2;
      page.drawText(text, {
        x: cx - (tw / 2) * Math.cos(rad),
        y: cy - (tw / 2) * Math.sin(rad),
        size: safeSize,
        font,
        color: colorRgb,
        opacity: safeOpacity,
        rotate: degrees(45),
      });
    } else {
      const bannerSize = Math.min(safeSize, 18);
      const tw = font.widthOfTextAtSize(text, bannerSize);
      page.drawText(text, {
        x: Math.max(24, (width - tw) / 2),
        y: options.placement === 'top-header' ? height - 28 - bannerSize : 24,
        size: bannerSize,
        font,
        color: colorRgb,
        opacity: safeOpacity,
      });
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, pageCount: pdfDoc.getPageCount() };
}

export interface PdfEditAnnotation {
  id: string;
  pageNumber: number;
  kind: 'text' | 'highlight' | 'whiteout';
  /** Normalized 0..1 coordinates from top-left */
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
  text?: string;
  fontSize?: number;
  colorHex?: string;
}

function hexToPdfRgb(hex = '#0f172a') {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2) || '0f', 16) / 255;
  const g = parseInt(clean.slice(2, 4) || '17', 16) / 255;
  const b = parseInt(clean.slice(4, 6) || '2a', 16) / 255;
  return rgb(r, g, b);
}

export async function applyEditAnnotationsToPdf(
  pdfBytes: Uint8Array,
  annotations: PdfEditAnnotation[]
): Promise<{ bytes: Uint8Array; appliedCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  let appliedCount = 0;

  for (const ann of annotations) {
    const page = pages[ann.pageNumber - 1];
    if (!page) continue;
    const { width, height } = page.getSize();
    const x = Math.max(0, Math.min(width - 10, ann.xRatio * width));
    const boxW = Math.max(24, ann.widthRatio * width);
    const boxH = Math.max(14, ann.heightRatio * height);
    const pdfYTop = height - ann.yRatio * height;

    if (ann.kind === 'highlight') {
      page.drawRectangle({
        x,
        y: Math.max(0, pdfYTop - boxH),
        width: boxW,
        height: boxH,
        color: rgb(0.99, 0.9, 0.28),
        opacity: 0.42,
      });
      appliedCount += 1;
    } else if (ann.kind === 'whiteout') {
      page.drawRectangle({
        x,
        y: Math.max(0, pdfYTop - boxH),
        width: boxW,
        height: boxH,
        color: rgb(1, 1, 1),
      });
      appliedCount += 1;
    } else if (ann.text && ann.text.trim()) {
      const fSize = Math.max(8, Math.min(36, ann.fontSize || 12));
      page.drawText(sanitizeWinAnsiText(ann.text.trim()), {
        x,
        y: Math.max(12, pdfYTop - fSize),
        size: fSize,
        font,
        color: hexToPdfRgb(ann.colorHex || '#0f172a'),
      });
      appliedCount += 1;
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, appliedCount };
}

export interface InspectedFormField {
  name: string;
  type: 'text' | 'checkbox' | 'dropdown' | 'radio';
  value: string | boolean;
  options?: string[];
}

export async function inspectPdfFormFields(pdfBytes: Uint8Array): Promise<InspectedFormField[]> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const result: InspectedFormField[] = [];

  for (const field of fields) {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      result.push({ name, type: 'text', value: field.getText() || '' });
    } else if (field instanceof PDFCheckBox) {
      result.push({ name, type: 'checkbox', value: field.isChecked() });
    } else if (field instanceof PDFDropdown) {
      result.push({
        name,
        type: 'dropdown',
        value: field.getSelected()[0] || '',
        options: field.getOptions(),
      });
    } else if (field instanceof PDFRadioGroup) {
      result.push({
        name,
        type: 'radio',
        value: field.getSelected() || '',
        options: field.getOptions(),
      });
    }
  }
  return result;
}

export async function fillAndExportPdfForm(
  pdfBytes: Uint8Array,
  values: Record<string, string | boolean>,
  flatten = true
): Promise<{ bytes: Uint8Array; updatedCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  let updatedCount = 0;

  for (const field of form.getFields()) {
    const name = field.getName();
    if (!(name in values)) continue;
    const val = values[name];
    if (field instanceof PDFTextField && typeof val === 'string') {
      field.setText(sanitizeWinAnsiText(val));
      updatedCount += 1;
    } else if (field instanceof PDFCheckBox && typeof val === 'boolean') {
      if (val) field.check();
      else field.uncheck();
      updatedCount += 1;
    } else if (field instanceof PDFDropdown && typeof val === 'string' && val) {
      field.select(val);
      updatedCount += 1;
    } else if (field instanceof PDFRadioGroup && typeof val === 'string' && val) {
      field.select(val);
      updatedCount += 1;
    }
  }

  if (flatten) {
    form.flatten();
  }
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, updatedCount };
}

export interface PdfSignaturePlacement {
  pageNumber: number;
  xRatio: number;
  yRatio: number;
  widthPt: number;
  signaturePngBytes?: Uint8Array;
  typedName?: string;
  inkColorHex?: string;
  includeDateStamp?: boolean;
}

export async function applySignatureToPdf(
  pdfBytes: Uint8Array,
  placement: PdfSignaturePlacement
): Promise<{ bytes: Uint8Array }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const page = pages[Math.max(0, Math.min(pages.length - 1, placement.pageNumber - 1))];
  const { width, height } = page.getSize();
  const x = Math.max(24, Math.min(width - placement.widthPt - 12, placement.xRatio * width));
  const baseTopY = height - placement.yRatio * height;
  const sigColor = hexToPdfRgb(placement.inkColorHex || '#1e3a8a');

  if (placement.signaturePngBytes) {
    const png = await pdfDoc.embedPng(placement.signaturePngBytes);
    const scale = placement.widthPt / Math.max(1, png.width);
    const drawH = png.height * scale;
    const drawY = Math.max(28, baseTopY - drawH);
    page.drawImage(png, { x, y: drawY, width: placement.widthPt, height: drawH });
    if (placement.includeDateStamp) {
      const dateFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const dateText = `Signed: ${new Date().toISOString().slice(0, 10)}`;
      page.drawText(dateText, {
        x,
        y: Math.max(12, drawY - 12),
        size: 8.5,
        font: dateFont,
        color: rgb(0.3, 0.35, 0.42),
      });
    }
  } else {
    const sigFont = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
    const name = sanitizeWinAnsiText((placement.typedName || 'Authorized Signature').trim());
    const fontSize = Math.max(16, Math.min(34, Math.round(placement.widthPt / 8)));
    const drawY = Math.max(32, baseTopY - fontSize);
    page.drawText(name, {
      x,
      y: drawY,
      size: fontSize,
      font: sigFont,
      color: sigColor,
    });
    page.drawLine({
      start: { x, y: drawY - 4 },
      end: { x: x + placement.widthPt, y: drawY - 4 },
      thickness: 0.8,
      color: rgb(0.45, 0.5, 0.58),
    });
    if (placement.includeDateStamp) {
      const dateFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      page.drawText(`Signed: ${new Date().toISOString().slice(0, 10)}`, {
        x,
        y: Math.max(12, drawY - 16),
        size: 8.5,
        font: dateFont,
        color: rgb(0.3, 0.35, 0.42),
      });
    }
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes };
}

export async function unlockPdfDocument(
  pdfBytes: Uint8Array
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const src = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, src.getPageIndices());
  for (const p of copied) out.addPage(p);
  const bytes = await out.save({ useObjectStreams: true });
  return { bytes, pageCount: out.getPageCount() };
}

export async function protectPdfVectorHardening(
  pdfBytes: Uint8Array,
  footerNotice?: string,
  stripMeta = true
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  try {
    const form = pdfDoc.getForm();
    if (form.getFields().length > 0) form.flatten();
  } catch {
    // Ignore when no form exists
  }
  if (footerNotice && footerNotice.trim()) {
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const clean = sanitizeWinAnsiText(footerNotice.trim());
    for (const page of pdfDoc.getPages()) {
      const { width } = page.getSize();
      const tw = font.widthOfTextAtSize(clean, 8.5);
      page.drawText(clean, {
        x: Math.max(24, (width - tw) / 2),
        y: 16,
        size: 8.5,
        font,
        color: rgb(0.65, 0.12, 0.16),
      });
    }
  }
  if (stripMeta) stripPdfMetadataSafe(pdfDoc);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return { bytes, pageCount: pdfDoc.getPageCount() };
}

export interface DiffLineEntry {
  kind: 'same' | 'added' | 'removed';
  text: string;
}

export interface PageDiffResult {
  pageNumber: number;
  addedCount: number;
  removedCount: number;
  lines: DiffLineEntry[];
}

/**
 * Pure LCS line-by-line diff comparator for Compare PDF.
 */
export function diffTextLines(originalLines: string[], revisedLines: string[]): DiffLineEntry[] {
  const a = originalLines.map((l) => l.trim()).filter(Boolean);
  const b = revisedLines.map((l) => l.trim()).filter(Boolean);
  const m = a.length;
  const n = b.length;

  // Guard huge pages gracefully
  if (m * n > 90_000) {
    const bSet = new Set(b);
    const aSet = new Set(a);
    const out: DiffLineEntry[] = [];
    for (const line of a) {
      out.push({ kind: bSet.has(line) ? 'same' : 'removed', text: line });
    }
    for (const line of b) {
      if (!aSet.has(line)) out.push({ kind: 'added', text: line });
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLineEntry[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      result.push({ kind: 'same', text: a[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ kind: 'removed', text: a[i] });
      i += 1;
    } else {
      result.push({ kind: 'added', text: b[j] });
      j += 1;
    }
  }
  while (i < m) {
    result.push({ kind: 'removed', text: a[i] });
    i += 1;
  }
  while (j < n) {
    result.push({ kind: 'added', text: b[j] });
    j += 1;
  }
  return result;
}

export function compareDocumentPageTexts(
  originalPages: string[][],
  revisedPages: string[][]
): PageDiffResult[] {
  const maxPages = Math.max(originalPages.length, revisedPages.length);
  const results: PageDiffResult[] = [];
  for (let p = 0; p < maxPages; p += 1) {
    const lines = diffTextLines(originalPages[p] || [], revisedPages[p] || []);
    results.push({
      pageNumber: p + 1,
      addedCount: lines.filter((l) => l.kind === 'added').length,
      removedCount: lines.filter((l) => l.kind === 'removed').length,
      lines,
    });
  }
  return results;
}

export async function buildComparisonDiffReportPdf(
  fileAName: string,
  fileBName: string,
  diffs: PageDiffResult[]
): Promise<Uint8Array> {
  const paragraphs: StructuredParagraph[] = [
    { text: `PDF Comparison Report: ${fileAName} vs. ${fileBName}`, isHeading: true, headingLevel: 1 },
    {
      text: `Total Pages Compared: ${diffs.length} | Total Additions: ${diffs.reduce(
        (acc, d) => acc + d.addedCount,
        0
      )} | Total Deletions: ${diffs.reduce((acc, d) => acc + d.removedCount, 0)}`,
    },
  ];
  for (const d of diffs) {
    paragraphs.push({
      text: `Page ${d.pageNumber} (+${d.addedCount} added, -${d.removedCount} removed)`,
      isHeading: true,
      headingLevel: 2,
    });
    const changes = d.lines.filter((l) => l.kind !== 'same');
    if (changes.length === 0) {
      paragraphs.push({ text: 'No text differences detected on this page.' });
    } else {
      for (const ch of changes) {
        paragraphs.push({ text: `${ch.kind === 'added' ? '[+ ADDED]' : '[- REMOVED]'} ${ch.text}` });
      }
    }
  }
  const { bytes } = await renderStructuredParagraphsToPdf(paragraphs, {
    paperSize: 'us-letter',
    fontFamily: 'Helvetica',
    fontSize: 10.5,
  });
  return bytes;
}

export async function buildTranslatedPdf(
  pages: Array<{ pageNumber: number; sourceText: string; translatedText: string }>,
  layout: 'target-only' | 'bilingual',
  targetLanguageLabel: string
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const paragraphs: StructuredParagraph[] = [
    {
      text:
        layout === 'bilingual'
          ? `Bilingual Document Export (Source & ${targetLanguageLabel})`
          : `Translated Document (${targetLanguageLabel})`,
      isHeading: true,
      headingLevel: 1,
    },
  ];
  for (const pg of pages) {
    paragraphs.push({ text: `Page ${pg.pageNumber}`, isHeading: true, headingLevel: 2 });
    if (layout === 'bilingual') {
      paragraphs.push({ text: '[Original Source]', isHeading: true, headingLevel: 3 });
      paragraphs.push({ text: pg.sourceText || '(No text)' });
      paragraphs.push({ text: `[Translation — ${targetLanguageLabel}]`, isHeading: true, headingLevel: 3 });
      paragraphs.push({ text: pg.translatedText || pg.sourceText || '(No translation entered)' });
    } else {
      paragraphs.push({ text: pg.translatedText || pg.sourceText || '(No text)' });
    }
  }
  return renderStructuredParagraphsToPdf(paragraphs, {
    paperSize: 'us-letter',
    fontFamily: 'Helvetica',
    fontSize: 11,
  });
}

// ============================================================================
// 6. DETERMINISTIC SAMPLE DOCUMENT GENERATORS FOR ALL FORMATS
// ============================================================================

export async function generateSampleDocxBytes(): Promise<Uint8Array> {
  return buildDocxFromPages(
    [
      {
        pageNumber: 1,
        lines: [
          'MUTUAL NON-DISCLOSURE AGREEMENT (SAMPLE DOCX)',
          'Effective Date: December 13, 2026',
          '1. Purpose: The parties wish to explore a business relationship under which each party may disclose Confidential Information to the other.',
          '2. Confidentiality Obligations: Receiving Party shall protect all disclosed materials locally and never upload client documents to unauthorized third-party cloud servers.',
          '3. Term: This Agreement remains in effect for three (3) years from the Effective Date.',
        ],
      },
    ],
    'Mutual Non-Disclosure Agreement'
  );
}

export async function generateSamplePptxBytes(): Promise<Uint8Array> {
  return buildPptxFromSlides([
    {
      title: 'Q4 Security & Document Architecture Review',
      bodyLines: [
        'Prepared by LegalBates Engineering Team',
        'Zero-upload local browser PDF execution across 34+ utilities',
      ],
    },
    {
      title: 'Key Performance Benchmarks',
      bodyLines: [
        '0 bytes transmitted to third-party servers',
        'Sub-second pdf-lib vector stamping and page operations',
        'Full Windows, macOS, Linux, and Chromebook support',
      ],
    },
    {
      title: 'Next Steps & Rollout',
      bodyLines: [
        'Standardize client-side PDF workflows across departments',
        'Archive finalized packets as ISO PDF/A-1b',
      ],
    },
  ]);
}

export async function generateSampleXlsxBytes(): Promise<Uint8Array> {
  return buildXlsxFromRows(
    [
      ['Item ID', 'Description', 'Department', 'Quantity', 'Unit Cost', 'Total'],
      ['INV-101', 'Annual PDF Toolkit Seat', 'Operations', '12', '$0.00', '$0.00'],
      ['INV-102', 'Local Archive Storage', 'Compliance', '4', '$120.00', '$480.00'],
      ['INV-103', 'Security Audit Review', 'Engineering', '1', '$950.00', '$950.00'],
      ['INV-104', 'Document Scanner Rollout', 'Records', '3', '$310.00', '$930.00'],
    ],
    'Q4_Budget'
  );
}

export function generateSampleHtmlMarkup(): string {
  return `<!doctype html>
<html>
<body>
  <h1>Client Invoice #2026-0418</h1>
  <p>Issued: December 13, 2026 — Prepared locally inside your browser with zero server uploads.</p>
  <h2>Summary of Deliverables</h2>
  <ul>
    <li>Phase 1: Document audit and local PDF architecture review — Complete</li>
    <li>Phase 2: Automated Bates numbering and metadata cleanup — Complete</li>
    <li>Phase 3: Archival PDF/A packaging and team handoff — Complete</li>
  </ul>
  <p>Thank you for choosing zero-upload document processing.</p>
</body>
</html>`;
}

export async function generateSampleFillableFormPdf(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const form = pdfDoc.getForm();

  page.drawText('DOCUMENT AUTHORIZATION & RELEASE FORM (SAMPLE)', {
    x: 54,
    y: 720,
    size: 15,
    font: bold,
    color: rgb(0.06, 0.09, 0.16),
  });

  page.drawText('Full Name:', { x: 54, y: 670, size: 11, font: regular });
  const nameField = form.createTextField('Full_Name');
  nameField.setText('Jordan Patel');
  nameField.addToPage(page, { x: 180, y: 662, width: 280, height: 22 });

  page.drawText('Organization:', { x: 54, y: 626, size: 11, font: regular });
  const orgField = form.createTextField('Organization');
  orgField.setText('Apex Litigation Support LLC');
  orgField.addToPage(page, { x: 180, y: 618, width: 280, height: 22 });

  page.drawText('Document Category:', { x: 54, y: 582, size: 11, font: regular });
  const catField = form.createDropdown('Document_Category');
  catField.addOptions(['Confidential Filing', 'General Contract', 'Internal Memo']);
  catField.select('Confidential Filing');
  catField.addToPage(page, { x: 180, y: 574, width: 220, height: 22 });

  page.drawText('Approve Zero-Upload Local Archival:', { x: 54, y: 536, size: 11, font: regular });
  const check = form.createCheckBox('Approve_Local_Archival');
  check.check();
  check.addToPage(page, { x: 260, y: 532, width: 16, height: 16 });

  return pdfDoc.save();
}

export async function generateSampleComparisonPdfPair(): Promise<{
  originalBytes: Uint8Array;
  revisedBytes: Uint8Array;
}> {
  const original = await renderStructuredParagraphsToPdf([
    { text: 'MASTER SERVICES AGREEMENT — DRAFT v1', isHeading: true, headingLevel: 1 },
    { text: '1. Payment Terms: Invoices are payable within thirty (30) calendar days of receipt.' },
    { text: '2. Data Security: Vendor may store client PDFs in third-party cloud buckets for 90 days.' },
    { text: '3. Governing Law: This Agreement is governed by the laws of the State of Delaware.' },
  ]);
  const revised = await renderStructuredParagraphsToPdf([
    { text: 'MASTER SERVICES AGREEMENT — DRAFT v2 (REVISED)', isHeading: true, headingLevel: 1 },
    { text: '1. Payment Terms: Invoices are payable within forty-five (45) calendar days of receipt.' },
    { text: '2. Data Security: All PDF processing must run 100% locally in browser RAM with zero server retention.' },
    { text: '3. Governing Law: This Agreement is governed by the laws of the State of Delaware.' },
    { text: '4. Audit Rights: Client may inspect local compliance logs upon 5 business days written notice.' },
  ]);
  return { originalBytes: original.bytes, revisedBytes: revised.bytes };
}
