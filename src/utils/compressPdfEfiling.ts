/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side PDF compressor for court e-filing size caps (10 MB, 25 MB, 50 MB).
 * Renders each page via pdfjs-dist onto an offscreen HTML5 <canvas> at the chosen
 * DPI, optionally converts pixels to grayscale, encodes JPEG, and rebuilds a clean
 * PDF in browser RAM via pdf-lib while preserving original page dimensions.
 */

import { MAX_PDF_FILE_SIZE_BYTES, validatePdfFile } from './legalWorkflows';
import { loadPdfJsDocument } from './pdfEngine';

export type EfilingCompressionPresetId = 'balanced' | 'max' | 'archive';

export type CourtUploadCapMb = 10 | 25 | 50;

export interface EfilingCompressionPreset {
  id: EfilingCompressionPresetId;
  label: string;
  shortLabel: string;
  dpi: number;
  jpegQuality: number;
  description: string;
}

export const EFILING_COMPRESSION_PRESETS: readonly EfilingCompressionPreset[] = [
  {
    id: 'balanced',
    label: 'Balanced Court Filing',
    shortLabel: 'Balanced',
    dpi: 150,
    jpegQuality: 0.72,
    description: '150 DPI · JPEG 0.72 — Crisp text for CM/ECF & PACER motions',
  },
  {
    id: 'max',
    label: 'Max Compression',
    shortLabel: 'Max',
    dpi: 100,
    jpegQuality: 0.55,
    description: '100 DPI · JPEG 0.55 — Smallest size for strict 10 MB caps',
  },
  {
    id: 'archive',
    label: 'Archive / Exhibit Quality',
    shortLabel: 'Archive',
    dpi: 200,
    jpegQuality: 0.85,
    description: '200 DPI · JPEG 0.85 — High legibility for fine scans & exhibits',
  },
] as const;

export const COURT_UPLOAD_CAPS_MB: readonly CourtUploadCapMb[] = [10, 25, 50] as const;

// Guard against browser canvas memory limits on unusually large blueprint/poster pages
const MAX_CANVAS_SIDE_PX = 4096;
const MAX_CANVAS_PIXELS = 12_000_000;

export interface CompressPdfOptions {
  presetId: EfilingCompressionPresetId;
  grayscale: boolean;
}

export interface CompressPdfProgress {
  currentPage: number;
  totalPages: number;
  percent: number;
  statusLabel: string;
}

export interface CompressPdfResult {
  bytes: Uint8Array;
  originalBytes: number;
  compressedBytes: number;
  pageCount: number;
  preset: EfilingCompressionPreset;
  grayscale: boolean;
  outputFileName: string;
}

export interface CompressionSavingsSummary {
  originalBytes: number;
  compressedBytes: number;
  savedBytes: number;
  percentSaved: number;
  grewInSize: boolean;
}

export interface CourtUploadCapEvaluation {
  capMb: CourtUploadCapMb;
  capBytes: number;
  outputBytes: number;
  passes: boolean;
  deltaBytes: number;
  utilizationPercent: number;
  message: string;
}

export function getCompressionPreset(
  presetId: EfilingCompressionPresetId
): EfilingCompressionPreset {
  return (
    EFILING_COMPRESSION_PRESETS.find((preset) => preset.id === presetId) ||
    EFILING_COMPRESSION_PRESETS[0]
  );
}

export function validateCompressPdfInput(
  fileName: string,
  sizeBytes: number,
  headerBytes?: Uint8Array
): { valid: boolean; error?: string } {
  if (sizeBytes > MAX_PDF_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Input PDF exceeds the 50 MB client-side RAM limit. Split it first or choose a smaller file.',
    };
  }
  return validatePdfFile(fileName, sizeBytes, headerBytes);
}

export function formatFileSizeMb(bytes: number): string {
  const safeBytes = Math.max(0, bytes);
  const mb = safeBytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  const kb = safeBytes / 1024;
  return `${Math.max(0.1, kb).toFixed(1)} KB`;
}

export function computeSafeRenderScale(
  baseWidthPt: number,
  baseHeightPt: number,
  targetDpi: number
): number {
  const safeW = Math.max(1, baseWidthPt);
  const safeH = Math.max(1, baseHeightPt);
  const requestedScale = Math.max(0.5, targetDpi / 72);
  const sideLimitedScale = Math.min(
    requestedScale,
    MAX_CANVAS_SIDE_PX / safeW,
    MAX_CANVAS_SIDE_PX / safeH
  );
  const pixelArea = safeW * sideLimitedScale * safeH * sideLimitedScale;
  if (pixelArea > MAX_CANVAS_PIXELS) {
    return Math.sqrt(MAX_CANVAS_PIXELS / (safeW * safeH));
  }
  return sideLimitedScale;
}

export function computeCompressionSavings(
  originalBytes: number,
  compressedBytes: number
): CompressionSavingsSummary {
  const safeOrig = Math.max(1, originalBytes);
  const safeComp = Math.max(0, compressedBytes);
  const savedBytes = safeOrig - safeComp;
  const rawPct = (savedBytes / safeOrig) * 100;
  return {
    originalBytes: safeOrig,
    compressedBytes: safeComp,
    savedBytes,
    percentSaved: Number(rawPct.toFixed(1)),
    grewInSize: safeComp > safeOrig,
  };
}

export function evaluateCourtUploadCap(
  outputBytes: number,
  capMb: CourtUploadCapMb
): CourtUploadCapEvaluation {
  const capBytes = capMb * 1024 * 1024;
  const safeOut = Math.max(0, outputBytes);
  const passes = safeOut <= capBytes;
  const deltaBytes = capBytes - safeOut;
  const utilizationPercent = Number(((safeOut / capBytes) * 100).toFixed(1));
  const outLabel = formatFileSizeMb(safeOut);
  const deltaLabel = formatFileSizeMb(Math.abs(deltaBytes));
  return {
    capMb,
    capBytes,
    outputBytes: safeOut,
    passes,
    deltaBytes,
    utilizationPercent,
    message: passes
      ? `Pass: ${outLabel} fits under the ${capMb} MB court cap (${deltaLabel} to spare).`
      : `Over limit: ${outLabel} exceeds the ${capMb} MB court cap by ${deltaLabel}. Try Max Compression or Grayscale.`,
  };
}

export function buildCompressedPdfFileName(originalFileName: string): string {
  const trimmed = (originalFileName || 'document.pdf').trim();
  const baseName = trimmed.replace(/\.pdf$/i, '') || 'document';
  const sanitized = baseName.replace(/[<>:"/\\|?*\u0000-\u001F]+/g, '_').trim() || 'document';
  return `${sanitized}-efiling-compressed.pdf`;
}

/**
 * In-place ITU-R BT.601 luminance conversion for RGBA pixel buffer.
 */
export function applyGrayscaleToRgbaBuffer(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    const luma = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = luma;
    data[i + 1] = luma;
    data[i + 2] = luma;
  }
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binaryStr = window.atob(base64);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i += 1) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return bytes;
}

/**
 * Renders every PDF page to an offscreen canvas at the target DPI, optionally converts
 * to grayscale, encodes JPEG, and rebuilds the PDF locally in browser RAM via pdf-lib.
 */
export async function compressPdfInBrowser(
  sourceBytes: Uint8Array,
  originalFileName: string,
  options: CompressPdfOptions,
  onProgress?: (progress: CompressPdfProgress) => void
): Promise<CompressPdfResult> {
  const preset = getCompressionPreset(options.presetId);
  const { PDFDocument, PDFName } = await import('pdf-lib');

  const pdfJsDoc = await loadPdfJsDocument(sourceBytes);
  const totalPages = pdfJsDoc.numPages;

  if (totalPages < 1) {
    await (pdfJsDoc as { destroy?: () => Promise<void> }).destroy?.();
    throw new Error('The selected PDF contains no readable pages.');
  }

  const outDoc = await PDFDocument.create();

  try {
    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      onProgress?.({
        currentPage: pageNumber,
        totalPages,
        percent: Math.round(((pageNumber - 1) / totalPages) * 100),
        statusLabel: `Compressing page ${pageNumber} of ${totalPages}...`,
      });

      const pdfPage = await pdfJsDoc.getPage(pageNumber);
      const baseViewport = pdfPage.getViewport({ scale: 1 });
      const origWidthPt = Math.max(1, baseViewport.width);
      const origHeightPt = Math.max(1, baseViewport.height);
      const renderScale = computeSafeRenderScale(origWidthPt, origHeightPt, preset.dpi);
      const scaledViewport = pdfPage.getViewport({ scale: renderScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(scaledViewport.width));
      canvas.height = Math.max(1, Math.round(scaledViewport.height));

      const ctx = canvas.getContext('2d', { willReadFrequently: options.grayscale });
      if (!ctx) {
        pdfPage.cleanup?.();
        throw new Error('Unable to initialize browser canvas context for PDF compression.');
      }

      // Paint white background first so transparent PDF layers do not render black in JPEG
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await pdfPage.render({
        canvas,
        canvasContext: ctx,
        viewport: scaledViewport,
      }).promise;

      if (options.grayscale) {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyGrayscaleToRgbaBuffer(imageData.data);
        ctx.putImageData(imageData, 0, 0);
      }

      const jpegDataUrl = canvas.toDataURL('image/jpeg', preset.jpegQuality);
      const jpegBytes = dataUrlToUint8Array(jpegDataUrl);

      const embeddedJpg = await outDoc.embedJpg(jpegBytes);
      const outPage = outDoc.addPage([origWidthPt, origHeightPt]);
      outPage.drawImage(embeddedJpg, {
        x: 0,
        y: 0,
        width: origWidthPt,
        height: origHeightPt,
      });

      // Immediately release canvas backing store & pdf.js page resources to stabilize RAM
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.width = 0;
      canvas.height = 0;
      pdfPage.cleanup?.();

      // Yield briefly to the event loop so progress bar updates paint smoothly
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    }

    outDoc.setTitle('');
    outDoc.setAuthor('');
    outDoc.setSubject('');
    outDoc.setKeywords([]);
    outDoc.setCreator('');
    outDoc.setProducer('');
    try {
      outDoc.catalog.delete(PDFName.of('Metadata'));
      outDoc.catalog.delete(PDFName.of('PieceInfo'));
    } catch {
      // Ignore if absent
    }

    onProgress?.({
      currentPage: totalPages,
      totalPages,
      percent: 98,
      statusLabel: 'Rebuilding compressed PDF in local RAM...',
    });

    const compressedBytes = await outDoc.save({ useObjectStreams: true });

    onProgress?.({
      currentPage: totalPages,
      totalPages,
      percent: 100,
      statusLabel: `Compressed ${totalPages} page${totalPages === 1 ? '' : 's'} locally.`,
    });

    return {
      bytes: compressedBytes,
      originalBytes: sourceBytes.byteLength,
      compressedBytes: compressedBytes.byteLength,
      pageCount: totalPages,
      preset,
      grayscale: options.grayscale,
      outputFileName: buildCompressedPdfFileName(originalFileName),
    };
  } finally {
    await (pdfJsDoc as { destroy?: () => Promise<void> }).destroy?.();
  }
}
