/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive 100% client-side workspace for all 34 Generic PDF Tools on LegalBates.
 * Executes locally in browser memory via pdf-lib, pdfjs-dist, HTML5 Canvas, and JSZip.
 */

import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  FileText,
  Layers,
  Loader2,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { GenericPdfToolDefinition } from '../data/genericPdfToolsCatalog';
import { getQuickAnswerCapsuleForRoute } from '../data/geoAeoContent';
import {
  addPageNumbersToPdf,
  applyEditAnnotationsToPdf,
  applySignatureToPdf,
  buildComparisonDiffReportPdf,
  buildDocxFromPages,
  buildPptxFromSlides,
  buildTranslatedPdf,
  buildXlsxFromRows,
  compareDocumentPageTexts,
  compressPdfLossless,
  convertDocxOrTextToPdf,
  convertHtmlToPdf,
  convertPdfToPdfA,
  convertPptxToPdf,
  convertSpreadsheetToPdf,
  cropPdfPages,
  extractPdfPages,
  fillAndExportPdfForm,
  formatPagesAsMarkdown,
  generateSampleComparisonPdfPair,
  generateSampleDocxBytes,
  generateSampleFillableFormPdf,
  generateSampleHtmlMarkup,
  generateSamplePptxBytes,
  generateSampleXlsxBytes,
  imagesToPdfDocument,
  inspectPdfFormFields,
  mergePdfDocuments,
  organizePdfPages,
  parsePageSelectionList,
  protectPdfVectorHardening,
  removePdfPages,
  renderStructuredParagraphsToPdf,
  repairPdfDocument,
  resizePdfPages,
  rotatePdfPages,
  rowsToCsvString,
  unlockPdfDocument,
  watermarkPdfDocument,
  type CompressionPreset,
  type InspectedFormField,
  type OrganizePageInstruction,
  type PageDiffResult,
  type PageNumberFormat,
  type PageNumberPosition,
  type PageOrientation,
  type PdfEditAnnotation,
  type RepairPdfDiagnostic,
  type StandardPaperSize,
} from '../utils/genericPdfTools';
import {
  generateSampleLegalPdf,
  generateSecondaryDiscoveryPdf,
  loadPdfJsDocument,
} from '../utils/pdfEngine';
import type { AuditLogEntry } from '../utils/legalWorkflows';
import { PDFDocument } from 'pdf-lib';

interface GenericPdfToolWorkspaceProps {
  tool: GenericPdfToolDefinition;
  onAppendAuditLog?: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  onNavigateToRoute: (route: string) => void;
}

interface LoadedFileItem {
  id: string;
  name: string;
  bytes: Uint8Array;
  size: number;
  pageCount?: number;
  mime?: string;
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerBrowserDownload(bytes: Uint8Array | string, fileName: string, mimeType: string) {
  const blobPart: BlobPart =
    typeof bytes === 'string' ? bytes : new Uint8Array(bytes).buffer;
  const blob = new Blob([blobPart], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function normalizeImageToPngOrJpg(
  fileBytes: Uint8Array,
  mime: string,
  enhanceScanContrast = false
): Promise<{ bytes: Uint8Array; mime: 'image/jpeg' | 'image/png' }> {
  const isJpeg = mime === 'image/jpeg' || mime === 'image/jpg';
  const isPng = mime === 'image/png';
  if ((isJpeg || isPng) && !enhanceScanContrast) {
    return { bytes: fileBytes, mime: isPng ? 'image/png' : 'image/jpeg' };
  }

  const blob = new Blob([new Uint8Array(fileBytes).buffer], { type: mime || 'image/png' });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image file in browser.'));
      el.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { bytes: fileBytes, mime: isPng ? 'image/png' : 'image/jpeg' };
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (enhanceScanContrast) {
      ctx.filter = 'grayscale(100%) contrast(135%) brightness(105%)';
    }
    ctx.drawImage(img, 0, 0);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = dataUrl.split(',')[1] || '';
    const bin = atob(base64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return { bytes: out, mime: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function generateSampleImagePngBytes(label: string): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
    ctx.fillStyle = '#09090B';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(label, 72, 120);
    ctx.fillStyle = '#52525B';
    ctx.font = '22px sans-serif';
    ctx.fillText('Local Client-Side Sample Page · Zero Server Uploads', 72, 170);
    ctx.fillStyle = '#F4F4F5';
    ctx.fillRect(72, 220, canvas.width - 144, 240);
    ctx.fillStyle = '#18181B';
    ctx.font = '20px monospace';
    ctx.fillText('Document Ref: LB-SAMPLE-2026', 96, 285);
    ctx.fillText('Date: 2026-12-14', 96, 330);
    ctx.fillText('Status: Verified Browser-Local Asset', 96, 375);
  }
  const dataUrl = canvas.toDataURL('image/png');
  const bin = atob(dataUrl.split(',')[1] || '');
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

async function extractPdfPageTextsAndFonts(pdfBytes: Uint8Array): Promise<
  Array<{
    pageNumber: number;
    lines: string[];
    items: Array<{ text: string; fontSize: number }>;
  }>
> {
  const doc = await loadPdfJsDocument(pdfBytes);
  const pages: Array<{
    pageNumber: number;
    lines: string[];
    items: Array<{ text: string; fontSize: number }>;
  }> = [];

  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const rowsByY = new Map<number, Array<{ x: number; text: string; fontSize: number }>>();
    const items: Array<{ text: string; fontSize: number }> = [];

    for (const rawItem of content.items) {
      if (!('str' in rawItem) || typeof rawItem.str !== 'string') continue;
      const text = rawItem.str.trim();
      if (!text) continue;
      const tr = Array.isArray(rawItem.transform) ? rawItem.transform : [11, 0, 0, 11, 0, 0];
      const fontSize = Math.max(8, Math.round(Math.hypot(tr[0] || 0, tr[1] || 0) || Math.abs(tr[3] || 11)));
      const yKey = Math.round((tr[5] || 0) / 4) * 4;
      const x = tr[4] || 0;
      const bucket = rowsByY.get(yKey) || [];
      bucket.push({ x, text, fontSize });
      rowsByY.set(yKey, bucket);
      items.push({ text, fontSize });
    }

    const sortedYs = Array.from(rowsByY.keys()).sort((a, b) => b - a);
    const lines = sortedYs.map((y) =>
      (rowsByY.get(y) || [])
        .sort((a, b) => a.x - b.x)
        .map((c) => c.text)
        .join(' ')
    );

    pages.push({ pageNumber: p, lines, items });
  }

  return pages;
}

async function renderPdfPagesToImages(
  pdfBytes: Uint8Array,
  dpi: number,
  format: 'image/jpeg' | 'image/png',
  quality = 0.88
): Promise<Array<{ pageNumber: number; bytes: Uint8Array; dataUrl: string }>> {
  const doc = await loadPdfJsDocument(pdfBytes);
  const scale = dpi / 72;
  const results: Array<{ pageNumber: number; bytes: Uint8Array; dataUrl: string }> = [];

  for (let p = 1; p <= doc.numPages; p += 1) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;

    const dataUrl = canvas.toDataURL(format, quality);
    const base64 = dataUrl.split(',')[1] || '';
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    results.push({ pageNumber: p, bytes, dataUrl });
  }

  return results;
}

export const GenericPdfToolWorkspace: React.FC<GenericPdfToolWorkspaceProps> = ({
  tool,
  onAppendAuditLog,
  onNavigateToRoute,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const secondaryFileInputRef = useRef<HTMLInputElement | null>(null);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const [files, setFiles] = useState<LoadedFileItem[]>([]);
  const [secondaryFile, setSecondaryFile] = useState<LoadedFileItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Organize & Page controls
  const [splitMode, setSplitMode] = useState<'ranges' | 'interval' | 'single'>('ranges');
  const [pageSelectionText, setPageSelectionText] = useState('1-2');
  const [splitInterval, setSplitInterval] = useState(2);
  const [extractSeparateFiles, setExtractSeparateFiles] = useState(false);
  const [organizeItems, setOrganizeItems] = useState<OrganizePageInstruction[]>([]);
  const [rotateAngle, setRotateAngle] = useState<90 | 180 | 270>(90);
  const [cropMargins, setCropMargins] = useState({ top: 36, right: 36, bottom: 36, left: 36 });
  const [paperSize, setPaperSize] = useState<StandardPaperSize>('us-letter');
  const [orientation, setOrientation] = useState<PageOrientation>('portrait');
  const [stripMetaOnExport, setStripMetaOnExport] = useState(true);

  // Optimize, Repair & OCR controls
  const [compressionPreset, setCompressionPreset] = useState<CompressionPreset>('balanced');
  const [repairReport, setRepairReport] = useState<RepairPdfDiagnostic | null>(null);
  const [ocrExtractedPages, setOcrExtractedPages] = useState<Array<{ pageNumber: number; text: string }>>([]);
  const [enhanceScanContrast, setEnhanceScanContrast] = useState(true);

  // Convert to/from PDF controls
  const [htmlInput, setHtmlInput] = useState<string>('');
  const [exportDpi, setExportDpi] = useState<150 | 200 | 300>(200);
  const [jpegQuality, setJpegQuality] = useState(88);
  const [jpgPreviews, setJpgPreviews] = useState<Array<{ pageNumber: number; dataUrl: string; bytes: Uint8Array }>>([]);
  const [markdownOutput, setMarkdownOutput] = useState<string>('');
  const [pdfaConformance, setPdfaConformance] = useState<'1B' | '2B'>('1B');
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  // Page numbers, Watermark, Edit, Forms, Sign, Protect, Compare, Translate
  const [pageNumFormat, setPageNumFormat] = useState<PageNumberFormat>('page-of-total');
  const [pageNumPos, setPageNumPos] = useState<PageNumberPosition>('bottom-center');
  const [pageNumStart, setPageNumStart] = useState(1);
  const [pageNumSkipFirst, setPageNumSkipFirst] = useState(false);

  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkPlacement, setWatermarkPlacement] = useState<'diagonal' | 'top-header' | 'bottom-footer'>('diagonal');
  const [watermarkOpacity, setWatermarkOpacity] = useState(28);
  const [watermarkColor, setWatermarkColor] = useState<'slate' | 'crimson' | 'blue'>('slate');

  const [annotations, setAnnotations] = useState<PdfEditAnnotation[]>([]);
  const [draftAnnText, setDraftAnnText] = useState('Reviewed & Approved');
  const [draftAnnKind, setDraftAnnKind] = useState<'text' | 'highlight' | 'whiteout'>('text');
  const [draftAnnPage, setDraftAnnPage] = useState(1);

  const [formFields, setFormFields] = useState<InspectedFormField[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});
  const [flattenForm, setFlattenForm] = useState(true);

  const [sigMode, setSigMode] = useState<'type' | 'draw'>('type');
  const [typedSignature, setTypedSignature] = useState('Alex Morgan');
  const [sigPage, setSigPage] = useState(1);
  const [sigIncludeDate, setSigIncludeDate] = useState(true);
  const [hasDrawnStroke, setHasDrawnStroke] = useState(false);

  const [protectNotice, setProtectNotice] = useState('CONFIDENTIAL — DO NOT DISTRIBUTE');
  const [diffResults, setDiffResults] = useState<PageDiffResult[]>([]);
  const [translationPages, setTranslationPages] = useState<
    Array<{ pageNumber: number; sourceText: string; translatedText: string }>
  >([]);
  const [translationLayout, setTranslationLayout] = useState<'target-only' | 'bilingual'>('bilingual');
  const [targetLanguage, setTargetLanguage] = useState('Spanish');

  // Reset tool-specific state whenever the route switches
  useEffect(() => {
    setFiles([]);
    setSecondaryFile(null);
    setStatusMessage(null);
    setErrorMessage(null);
    setRepairReport(null);
    setOcrExtractedPages([]);
    setJpgPreviews([]);
    setMarkdownOutput('');
    setAnnotations([]);
    setFormFields([]);
    setFormValues({});
    setDiffResults([]);
    setTranslationPages([]);
    setOrganizeItems([]);
    setHasDrawnStroke(false);
    setPageSelectionText(tool.route === '/remove-pdf-pages' ? '2' : '1-2');
    if (tool.route === '/html-to-pdf') {
      setHtmlInput(generateSampleHtmlMarkup());
    }
  }, [tool.route]);

  const primaryFile = files[0] || null;

  const hydrateLoadedPdfMeta = async (item: LoadedFileItem) => {
    if (tool.route === '/organize-pdf' && item.pageCount) {
      setOrganizeItems(
        Array.from({ length: item.pageCount }, (_, idx) => ({
          sourcePageNumber: idx + 1,
          rotationDelta: 0,
        }))
      );
    }
    if (tool.route === '/pdf-forms') {
      const inspected = await inspectPdfFormFields(item.bytes);
      setFormFields(inspected);
      const initial: Record<string, string | boolean> = {};
      for (const f of inspected) initial[f.name] = f.value;
      setFormValues(initial);
    }
    if (tool.route === '/ocr' || tool.route === '/ocr-pdf') {
      const extracted = await extractPdfPageTextsAndFonts(item.bytes);
      setOcrExtractedPages(
        extracted.map((pg) => ({
          pageNumber: pg.pageNumber,
          text: pg.lines.join('\n') || `(Page ${pg.pageNumber}: image scan — enter or paste OCR text here)`,
        }))
      );
    }
    if (tool.route === '/translate-pdf') {
      const extracted = await extractPdfPageTextsAndFonts(item.bytes);
      setTranslationPages(
        extracted.map((pg) => ({
          pageNumber: pg.pageNumber,
          sourceText: pg.lines.join('\n') || `(Page ${pg.pageNumber}: no selectable text)`,
          translatedText: pg.lines.join('\n'),
        }))
      );
    }
    if (tool.route === '/pdf-to-markdown') {
      const extracted = await extractPdfPageTextsAndFonts(item.bytes);
      const md = formatPagesAsMarkdown(
        extracted.map((pg) => ({ pageNumber: pg.pageNumber, items: pg.items })),
        true
      );
      setMarkdownOutput(md);
    }
  };

  const handleFileInput = async (fileList: FileList | null, target: 'primary' | 'secondary' = 'primary') => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const loaded: LoadedFileItem[] = [];
      for (let i = 0; i < fileList.length; i += 1) {
        const file = fileList[i];
        const buf = new Uint8Array(await file.arrayBuffer());
        let pageCount: number | undefined;
        if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
          try {
            const pdf = await PDFDocument.load(buf, { ignoreEncryption: true });
            pageCount = pdf.getPageCount();
          } catch {
            // Allow repair-pdf to inspect broken PDFs even if initial page count fails
          }
        }
        loaded.push({
          id: `${Date.now()}-${i}-${file.name}`,
          name: file.name,
          bytes: buf,
          size: file.size,
          pageCount,
          mime: file.type,
        });
      }

      if (target === 'secondary') {
        setSecondaryFile(loaded[0]);
        setStatusMessage(`Loaded Revised PDF: ${loaded[0].name} (${loaded[0].pageCount ?? '?'} pages).`);
        return;
      }

      if (tool.route === '/html-to-pdf' && loaded[0]) {
        setHtmlInput(new TextDecoder('utf-8', { fatal: false }).decode(loaded[0].bytes));
      }

      const nextFiles = tool.supportsMultiple ? [...files, ...loaded] : [loaded[0]];
      setFiles(nextFiles);

      if (loaded[0]) {
        await hydrateLoadedPdfMeta(loaded[0]);
        setStatusMessage(
          tool.supportsMultiple
            ? `Queued ${nextFiles.length} file${nextFiles.length === 1 ? '' : 's'} locally in browser RAM.`
            : `Loaded ${loaded[0].name}${loaded[0].pageCount ? ` (${loaded[0].pageCount} pages)` : ''} in local browser RAM.`
        );
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to read selected file.');
    }
  };

  const handleLoadSample = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsProcessing(true);
    try {
      if (tool.route === '/merge-pdf') {
        const [a, b] = await Promise.all([generateSampleLegalPdf(), generateSecondaryDiscoveryPdf()]);
        const docA = await PDFDocument.load(a);
        const docB = await PDFDocument.load(b);
        setFiles([
          { id: 'sample-1', name: 'Sample_Agreement_Part1.pdf', bytes: a, size: a.byteLength, pageCount: docA.getPageCount(), mime: 'application/pdf' },
          { id: 'sample-2', name: 'Sample_Addendum_Part2.pdf', bytes: b, size: b.byteLength, pageCount: docB.getPageCount(), mime: 'application/pdf' },
        ]);
        setStatusMessage('Loaded 2 sample PDFs ready to merge locally.');
      } else if (tool.route === '/word-to-pdf') {
        const bytes = await generateSampleDocxBytes();
        setFiles([{ id: 'sample-docx', name: 'Sample_Business_Brief.docx', bytes, size: bytes.byteLength, mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }]);
        setStatusMessage('Loaded sample .docx document ready to convert.');
      } else if (tool.route === '/powerpoint-to-pdf') {
        const bytes = await generateSamplePptxBytes();
        setFiles([{ id: 'sample-pptx', name: 'Sample_Quarterly_Deck.pptx', bytes, size: bytes.byteLength, mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }]);
        setStatusMessage('Loaded sample 3-slide .pptx presentation ready to convert.');
      } else if (tool.route === '/excel-to-pdf') {
        const bytes = await generateSampleXlsxBytes();
        setFiles([{ id: 'sample-xlsx', name: 'Sample_Financial_Ledger.xlsx', bytes, size: bytes.byteLength, mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }]);
        setStatusMessage('Loaded sample .xlsx workbook ready to convert.');
      } else if (tool.route === '/html-to-pdf') {
        setHtmlInput(generateSampleHtmlMarkup());
        setStatusMessage('Loaded sample HTML report markup.');
      } else if (tool.route === '/jpg-to-pdf' || tool.route === '/images-to-pdf' || tool.route === '/scan-to-pdf') {
        const img1 = await generateSampleImagePngBytes(tool.route === '/scan-to-pdf' ? 'Scanned Document — Page 1' : 'Sample Photo Exhibit — 01');
        const img2 = await generateSampleImagePngBytes(tool.route === '/scan-to-pdf' ? 'Scanned Document — Page 2' : 'Sample Photo Exhibit — 02');
        setFiles([
          { id: 'img-1', name: 'sample_page_01.png', bytes: img1, size: img1.byteLength, mime: 'image/png' },
          { id: 'img-2', name: 'sample_page_02.png', bytes: img2, size: img2.byteLength, mime: 'image/png' },
        ]);
        setStatusMessage('Loaded 2 sample images locally in browser RAM.');
      } else if (tool.route === '/pdf-forms') {
        const bytes = await generateSampleFillableFormPdf();
        const item: LoadedFileItem = { id: 'sample-form', name: 'Sample_Intake_Form.pdf', bytes, size: bytes.byteLength, pageCount: 1, mime: 'application/pdf' };
        setFiles([item]);
        await hydrateLoadedPdfMeta(item);
        setStatusMessage('Loaded sample fillable AcroForm PDF.');
      } else if (tool.route === '/compare-pdf') {
        const { originalBytes, revisedBytes } = await generateSampleComparisonPdfPair();
        const docA = await PDFDocument.load(originalBytes);
        const docB = await PDFDocument.load(revisedBytes);
        setFiles([{ id: 'cmp-a', name: 'Contract_v1_Original.pdf', bytes: originalBytes, size: originalBytes.byteLength, pageCount: docA.getPageCount(), mime: 'application/pdf' }]);
        setSecondaryFile({ id: 'cmp-b', name: 'Contract_v2_Revised.pdf', bytes: revisedBytes, size: revisedBytes.byteLength, pageCount: docB.getPageCount(), mime: 'application/pdf' });
        setStatusMessage('Loaded Contract v1 & v2 sample PDFs. Click Compare PDFs to generate the diff.');
      } else {
        const bytes = await generateSampleLegalPdf();
        const doc = await PDFDocument.load(bytes);
        const item: LoadedFileItem = {
          id: 'sample-pdf',
          name: 'Sample_Document_4Pages.pdf',
          bytes,
          size: bytes.byteLength,
          pageCount: doc.getPageCount(),
          mime: 'application/pdf',
        };
        setFiles([item]);
        await hydrateLoadedPdfMeta(item);
        setStatusMessage(`Loaded sample ${doc.getPageCount()}-page PDF locally.`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to generate sample file.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Signature pad pointer handlers
  const handleSigPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    setHasDrawnStroke(true);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
  };

  const handleSigPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
    ctx.stroke();
  };

  const handleSigPointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearSignatureCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnStroke(false);
  };

  const handleExecuteTool = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsProcessing(true);

    try {
      const route = tool.route;

      if (route === '/html-to-pdf') {
        if (!htmlInput.trim()) throw new Error('Enter HTML markup or upload an .html file first.');
        const res = await convertHtmlToPdf(htmlInput, {
          paperSize: paperSize === 'fit-image' ? 'us-letter' : paperSize,
          fontSize: 11,
        });
        triggerBrowserDownload(res.bytes, 'converted_webpage.pdf', 'application/pdf');
        setStatusMessage(`Exported ${res.pageCount}-page PDF locally from HTML (${formatByteSize(res.bytes.byteLength)}).`);
      } else if (route === '/merge-pdf') {
        if (files.length < 2) throw new Error('Add at least 2 PDF files to merge.');
        const res = await mergePdfDocuments(
          files.map((f) => ({ name: f.name, bytes: f.bytes })),
          stripMetaOnExport
        );
        triggerBrowserDownload(res.bytes, 'merged_document.pdf', 'application/pdf');
        setStatusMessage(`Merged ${files.length} PDFs (${res.totalPages} total pages, ${formatByteSize(res.bytes.byteLength)}).`);
      } else if (route === '/split-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file to split.');
        const total = primaryFile.pageCount || (await PDFDocument.load(primaryFile.bytes, { ignoreEncryption: true })).getPageCount();
        const zip = new JSZip();
        let fileCount = 0;

        if (splitMode === 'single') {
          const allPages = Array.from({ length: total }, (_, i) => i + 1);
          const parts = await extractPdfPages(primaryFile.bytes, allPages, true);
          for (const part of parts) {
            zip.file(part.fileName, part.bytes);
            fileCount += 1;
          }
        } else if (splitMode === 'interval') {
          const step = Math.max(1, splitInterval);
          for (let start = 1; start <= total; start += step) {
            const end = Math.min(total, start + step - 1);
            const rangePages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
            const [part] = await extractPdfPages(primaryFile.bytes, rangePages, false);
            zip.file(`split_pages_${start}-${end}.pdf`, part.bytes);
            fileCount += 1;
          }
        } else {
          const tokens = pageSelectionText.split(',').map((t) => t.trim()).filter(Boolean);
          if (tokens.length === 0) throw new Error('Enter comma-separated page ranges (e.g., 1-2, 3-4).');
          let idx = 1;
          for (const token of tokens) {
            const pages = parsePageSelectionList(token, total);
            if (pages.length === 0) continue;
            const [part] = await extractPdfPages(primaryFile.bytes, pages, false);
            zip.file(`split_part_${String(idx).padStart(2, '0')}_p${pages[0]}-${pages[pages.length - 1]}.pdf`, part.bytes);
            fileCount += 1;
            idx += 1;
          }
        }

        if (fileCount === 0) throw new Error('No valid page ranges matched this PDF.');
        const zipBytes = await zip.generateAsync({ type: 'uint8array' });
        triggerBrowserDownload(zipBytes, 'split_pdf_bundle.zip', 'application/zip');
        setStatusMessage(`Split PDF into ${fileCount} separate files inside split_pdf_bundle.zip.`);
      } else if (route === '/remove-pdf-pages') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const total = primaryFile.pageCount || 1;
        const toRemove = parsePageSelectionList(pageSelectionText, total);
        if (toRemove.length === 0) throw new Error('Enter at least one page number to remove.');
        const res = await removePdfPages(primaryFile.bytes, toRemove, stripMetaOnExport);
        triggerBrowserDownload(res.bytes, 'pages_removed.pdf', 'application/pdf');
        setStatusMessage(`Removed ${res.removedCount} page(s); ${res.remainingPages} page(s) saved.`);
      } else if (route === '/extract-pdf-pages') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const total = primaryFile.pageCount || 1;
        const toExtract = parsePageSelectionList(pageSelectionText, total);
        if (toExtract.length === 0) throw new Error('Enter at least one page number to extract.');
        const outputs = await extractPdfPages(primaryFile.bytes, toExtract, extractSeparateFiles);
        if (outputs.length === 1) {
          triggerBrowserDownload(outputs[0].bytes, outputs[0].fileName, 'application/pdf');
          setStatusMessage(`Extracted ${outputs[0].pageCount} page(s) into ${outputs[0].fileName}.`);
        } else {
          const zip = new JSZip();
          for (const item of outputs) zip.file(item.fileName, item.bytes);
          const zipBytes = await zip.generateAsync({ type: 'uint8array' });
          triggerBrowserDownload(zipBytes, 'extracted_pages.zip', 'application/zip');
          setStatusMessage(`Extracted ${outputs.length} standalone PDF files into extracted_pages.zip.`);
        }
      } else if (route === '/organize-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await organizePdfPages(primaryFile.bytes, organizeItems);
        triggerBrowserDownload(res.bytes, 'organized_document.pdf', 'application/pdf');
        setStatusMessage(`Saved organized ${res.pageCount}-page PDF locally.`);
      } else if (route === '/rotate-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const total = primaryFile.pageCount || 1;
        const selected = pageSelectionText.trim() ? parsePageSelectionList(pageSelectionText, total) : undefined;
        const res = await rotatePdfPages(primaryFile.bytes, rotateAngle, selected);
        triggerBrowserDownload(res.bytes, 'rotated_document.pdf', 'application/pdf');
        setStatusMessage(`Rotated ${res.rotatedCount} of ${res.pageCount} pages by ${rotateAngle}° clockwise.`);
      } else if (route === '/crop-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await cropPdfPages(primaryFile.bytes, {
          topPt: cropMargins.top,
          rightPt: cropMargins.right,
          bottomPt: cropMargins.bottom,
          leftPt: cropMargins.left,
        });
        triggerBrowserDownload(res.bytes, 'cropped_document.pdf', 'application/pdf');
        setStatusMessage(`Cropped ${res.croppedCount} page(s) cleanly in browser memory.`);
      } else if (route === '/resize-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const targetSize = paperSize === 'fit-image' ? 'us-letter' : paperSize;
        const res = await resizePdfPages(primaryFile.bytes, targetSize, orientation, 24);
        triggerBrowserDownload(res.bytes, `resized_${targetSize}.pdf`, 'application/pdf');
        setStatusMessage(`Resized ${res.pageCount} page(s) to ${res.targetDimensions.label}.`);
      } else if (route === '/compress-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        if (compressionPreset === 'lossless') {
          const res = await compressPdfLossless(primaryFile.bytes, stripMetaOnExport);
          triggerBrowserDownload(res.bytes, 'compressed_lossless.pdf', 'application/pdf');
          const delta = Math.max(0, Math.round((1 - res.compressedBytes / Math.max(1, res.originalBytes)) * 100));
          setStatusMessage(
            `Compressed ${res.pageCount} page(s): ${formatByteSize(res.originalBytes)} → ${formatByteSize(res.compressedBytes)} (${delta}% saved).`
          );
        } else {
          const dpi = compressionPreset === 'strong' ? 110 : 150;
          const quality = compressionPreset === 'strong' ? 0.62 : 0.78;
          const rendered = await renderPdfPagesToImages(primaryFile.bytes, dpi, 'image/jpeg', quality);
          const rebuilt = await imagesToPdfDocument(
            rendered.map((r) => ({ name: `p${r.pageNumber}.jpg`, bytes: r.bytes, mime: 'image/jpeg' })),
            'fit-image',
            'portrait',
            0
          );
          triggerBrowserDownload(rebuilt.bytes, `compressed_${compressionPreset}.pdf`, 'application/pdf');
          const delta = Math.round((1 - rebuilt.bytes.byteLength / Math.max(1, primaryFile.size)) * 100);
          setStatusMessage(
            `Optimized ${rebuilt.pageCount} page(s) at ${dpi} DPI: ${formatByteSize(primaryFile.size)} → ${formatByteSize(rebuilt.bytes.byteLength)} (${delta >= 0 ? `${delta}% smaller` : 're-encoded cleanly'}).`
          );
        }
      } else if (route === '/repair-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file to repair.');
        const res = await repairPdfDocument(primaryFile.bytes, stripMetaOnExport);
        setRepairReport(res.report);
        triggerBrowserDownload(res.bytes, 'repaired_document.pdf', 'application/pdf');
        setStatusMessage(`Recovered ${res.report.recoveredPages} page(s) and rebuilt a clean cross-reference table.`);
      } else if (route === '/ocr' || route === '/ocr-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const paragraphs = ocrExtractedPages.flatMap((pg) => [
          { text: `Page ${pg.pageNumber}`, isHeading: true, headingLevel: 2 as const },
          { text: pg.text },
        ]);
        const res = await renderStructuredParagraphsToPdf(paragraphs, { paperSize: 'us-letter', fontSize: 10.5 });
        triggerBrowserDownload(res.bytes, 'searchable_ocr_document.pdf', 'application/pdf');
        setStatusMessage(`Exported searchable ${res.pageCount}-page PDF with selectable text layer.`);
      } else if (route === '/jpg-to-pdf' || route === '/images-to-pdf' || route === '/scan-to-pdf') {
        if (files.length === 0) throw new Error('Add one or more image files first.');
        const prepared = [];
        for (const f of files) {
          const norm = await normalizeImageToPngOrJpg(
            f.bytes,
            f.mime || 'image/jpeg',
            route === '/scan-to-pdf' && enhanceScanContrast
          );
          prepared.push({ name: f.name, bytes: norm.bytes, mime: norm.mime });
        }
        const res = await imagesToPdfDocument(prepared, paperSize, orientation, route === '/scan-to-pdf' ? 18 : 24);
        triggerBrowserDownload(res.bytes, route === '/scan-to-pdf' ? 'scanned_document.pdf' : 'images_to_pdf.pdf', 'application/pdf');
        setStatusMessage(`Compiled ${res.pageCount} image page(s) into a clean PDF (${formatByteSize(res.bytes.byteLength)}).`);
      } else if (route === '/word-to-pdf') {
        if (!primaryFile) throw new Error('Load a .docx, .txt, or .rtf file first.');
        const res = await convertDocxOrTextToPdf(primaryFile.bytes, primaryFile.name, {
          paperSize: paperSize === 'fit-image' ? 'us-letter' : paperSize,
        });
        triggerBrowserDownload(res.bytes, `${primaryFile.name.replace(/\.[^.]+$/, '')}.pdf`, 'application/pdf');
        setStatusMessage(`Converted ${res.paragraphCount} paragraphs into a ${res.pageCount}-page searchable PDF.`);
      } else if (route === '/powerpoint-to-pdf') {
        if (!primaryFile) throw new Error('Load a .pptx presentation first.');
        const res = await convertPptxToPdf(primaryFile.bytes, true);
        triggerBrowserDownload(res.bytes, `${primaryFile.name.replace(/\.[^.]+$/, '')}.pdf`, 'application/pdf');
        setStatusMessage(`Converted ${res.slideCount} slides into a 16:9 widescreen PDF.`);
      } else if (route === '/excel-to-pdf') {
        if (!primaryFile) throw new Error('Load an .xlsx or .csv spreadsheet first.');
        const res = await convertSpreadsheetToPdf(
          primaryFile.bytes,
          primaryFile.name,
          paperSize === 'fit-image' ? 'us-letter' : paperSize,
          orientation
        );
        triggerBrowserDownload(res.bytes, `${primaryFile.name.replace(/\.[^.]+$/, '')}.pdf`, 'application/pdf');
        setStatusMessage(`Rendered ${res.rowCount} spreadsheet rows across ${res.pageCount} PDF page(s).`);
      } else if (route === '/pdf-to-jpg') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const rendered = await renderPdfPagesToImages(primaryFile.bytes, exportDpi, 'image/jpeg', jpegQuality / 100);
        setJpgPreviews(rendered);
        if (rendered.length === 1) {
          triggerBrowserDownload(rendered[0].bytes, 'page_001.jpg', 'image/jpeg');
        } else {
          const zip = new JSZip();
          for (const item of rendered) {
            zip.file(`page_${String(item.pageNumber).padStart(3, '0')}.jpg`, item.bytes);
          }
          const zipBytes = await zip.generateAsync({ type: 'uint8array' });
          triggerBrowserDownload(zipBytes, 'pdf_pages_jpg.zip', 'application/zip');
        }
        setStatusMessage(`Rendered ${rendered.length} page(s) at ${exportDpi} DPI JPEG locally.`);
      } else if (route === '/pdf-to-word') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const pages = await extractPdfPageTextsAndFonts(primaryFile.bytes);
        const docxBytes = await buildDocxFromPages(
          pages.map((p) => ({ pageNumber: p.pageNumber, lines: p.lines })),
          primaryFile.name.replace(/\.pdf$/i, '')
        );
        triggerBrowserDownload(
          docxBytes,
          `${primaryFile.name.replace(/\.pdf$/i, '')}.docx`,
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
        setStatusMessage(`Exported editable .docx archive across ${pages.length} page(s).`);
      } else if (route === '/pdf-to-powerpoint') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const [pages, rendered] = await Promise.all([
          extractPdfPageTextsAndFonts(primaryFile.bytes),
          renderPdfPagesToImages(primaryFile.bytes, 144, 'image/png'),
        ]);
        const pptxBytes = await buildPptxFromSlides(
          pages.map((p, idx) => ({
            title: `Page ${p.pageNumber}`,
            bodyLines: p.lines,
            pngBytes: rendered[idx]?.bytes,
          }))
        );
        triggerBrowserDownload(
          pptxBytes,
          `${primaryFile.name.replace(/\.pdf$/i, '')}.pptx`,
          'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        );
        setStatusMessage(`Built ${pages.length}-slide .pptx presentation locally.`);
      } else if (route === '/pdf-to-excel') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const pages = await extractPdfPageTextsAndFonts(primaryFile.bytes);
        const rows: string[][] = [['Page', 'Line #', 'Extracted Row Content']];
        for (const p of pages) {
          p.lines.forEach((line, idx) => {
            const cols = line.split(/\s{2,}|\t|\|/).map((c) => c.trim()).filter(Boolean);
            if (cols.length > 1) {
              rows.push([String(p.pageNumber), String(idx + 1), ...cols]);
            } else {
              rows.push([String(p.pageNumber), String(idx + 1), line]);
            }
          });
        }
        const xlsxBytes = await buildXlsxFromRows(rows, 'PDF_Extracted');
        triggerBrowserDownload(
          xlsxBytes,
          `${primaryFile.name.replace(/\.pdf$/i, '')}.xlsx`,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );
        setStatusMessage(`Exported ${rows.length - 1} extracted rows into .xlsx workbook.`);
      } else if (route === '/pdf-to-pdfa') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await convertPdfToPdfA(primaryFile.bytes, pdfaConformance);
        triggerBrowserDownload(res.bytes, `${primaryFile.name.replace(/\.pdf$/i, '')}_pdfa_${pdfaConformance.toLowerCase()}.pdf`, 'application/pdf');
        setStatusMessage(`Embedded ${res.pdfaLabel} archival XMP metadata across ${res.pageCount} page(s).`);
      } else if (route === '/pdf-to-markdown') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        let md = markdownOutput;
        if (!md) {
          const pages = await extractPdfPageTextsAndFonts(primaryFile.bytes);
          md = formatPagesAsMarkdown(
            pages.map((p) => ({ pageNumber: p.pageNumber, items: p.items })),
            true
          );
          setMarkdownOutput(md);
        }
        triggerBrowserDownload(md, `${primaryFile.name.replace(/\.pdf$/i, '')}.md`, 'text/markdown;charset=utf-8');
        setStatusMessage(`Downloaded structured Markdown (${md.length.toLocaleString()} characters).`);
      } else if (route === '/add-page-numbers-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await addPageNumbersToPdf(primaryFile.bytes, {
          format: pageNumFormat,
          position: pageNumPos,
          startNumber: pageNumStart,
          fontSize: 10,
          marginPt: 28,
          skipFirstPage: pageNumSkipFirst,
        });
        triggerBrowserDownload(res.bytes, 'numbered_document.pdf', 'application/pdf');
        setStatusMessage(`Stamped sequential page numbers on ${res.numberedCount} of ${res.pageCount} pages.`);
      } else if (route === '/watermark-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await watermarkPdfDocument(primaryFile.bytes, {
          text: watermarkText,
          placement: watermarkPlacement,
          opacity: watermarkOpacity / 100,
          fontSize: watermarkPlacement === 'diagonal' ? 46 : 14,
          color: watermarkColor,
        });
        triggerBrowserDownload(res.bytes, 'watermarked_document.pdf', 'application/pdf');
        setStatusMessage(`Applied "${watermarkText || 'CONFIDENTIAL'}" watermark across ${res.pageCount} page(s).`);
      } else if (route === '/edit-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        if (annotations.length === 0) throw new Error('Add at least one text, highlight, or whiteout annotation first.');
        const res = await applyEditAnnotationsToPdf(primaryFile.bytes, annotations);
        triggerBrowserDownload(res.bytes, 'edited_document.pdf', 'application/pdf');
        setStatusMessage(`Applied ${res.appliedCount} annotation(s) cleanly to your PDF.`);
      } else if (route === '/pdf-forms') {
        if (!primaryFile) throw new Error('Load a fillable PDF form first.');
        const res = await fillAndExportPdfForm(primaryFile.bytes, formValues, flattenForm);
        triggerBrowserDownload(res.bytes, 'filled_form.pdf', 'application/pdf');
        setStatusMessage(`Saved ${res.updatedCount} form field(s)${flattenForm ? ' and flattened form layers' : ''}.`);
      } else if (route === '/sign-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        let sigPngBytes: Uint8Array | undefined;
        if (sigMode === 'draw' && sigCanvasRef.current && hasDrawnStroke) {
          const dataUrl = sigCanvasRef.current.toDataURL('image/png');
          const bin = atob(dataUrl.split(',')[1] || '');
          sigPngBytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) sigPngBytes[i] = bin.charCodeAt(i);
        }
        const res = await applySignatureToPdf(primaryFile.bytes, {
          pageNumber: sigPage,
          xRatio: 0.62,
          yRatio: 0.84,
          widthPt: 175,
          signaturePngBytes: sigPngBytes,
          typedName: sigMode === 'type' ? typedSignature : undefined,
          inkColorHex: '#1e3a8a',
          includeDateStamp: sigIncludeDate,
        });
        triggerBrowserDownload(res.bytes, 'signed_document.pdf', 'application/pdf');
        setStatusMessage(`Signed page ${sigPage} and downloaded signed_document.pdf locally.`);
      } else if (route === '/unlock-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await unlockPdfDocument(primaryFile.bytes);
        triggerBrowserDownload(res.bytes, 'unlocked_document.pdf', 'application/pdf');
        setStatusMessage(`Rebuilt unrestricted ${res.pageCount}-page PDF copy locally.`);
      } else if (route === '/protect-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await protectPdfVectorHardening(primaryFile.bytes, protectNotice, stripMetaOnExport);
        triggerBrowserDownload(res.bytes, 'protected_document.pdf', 'application/pdf');
        setStatusMessage(`Hardened ${res.pageCount} page(s), flattened form layers, and stripped hidden metadata.`);
      } else if (route === '/compare-pdf') {
        if (!primaryFile || !secondaryFile) throw new Error('Load both Original (v1) and Revised (v2) PDFs to compare.');
        const [pagesA, pagesB] = await Promise.all([
          extractPdfPageTextsAndFonts(primaryFile.bytes),
          extractPdfPageTextsAndFonts(secondaryFile.bytes),
        ]);
        const diffs = compareDocumentPageTexts(
          pagesA.map((p) => p.lines),
          pagesB.map((p) => p.lines)
        );
        setDiffResults(diffs);
        const totalAdded = diffs.reduce((acc, d) => acc + d.addedCount, 0);
        const totalRemoved = diffs.reduce((acc, d) => acc + d.removedCount, 0);
        setStatusMessage(`Comparison complete across ${diffs.length} page(s): +${totalAdded} additions, -${totalRemoved} deletions.`);
      } else if (route === '/translate-pdf') {
        if (!primaryFile) throw new Error('Load a PDF file first.');
        const res = await buildTranslatedPdf(translationPages, translationLayout, targetLanguage);
        triggerBrowserDownload(res.bytes, `translated_${targetLanguage.toLowerCase()}.pdf`, 'application/pdf');
        setStatusMessage(`Exported ${res.pageCount}-page ${translationLayout === 'bilingual' ? 'bilingual' : targetLanguage} PDF locally.`);
      }

      onAppendAuditLog?.({
        operation: 'PDF Utility',
        fileName: primaryFile?.name || `${tool.label.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        pageCount: primaryFile?.pageCount || files.length || 1,
        summary: `${tool.label} (${tool.route}) executed locally in browser RAM`,
        metadataStripped: true,
        executionMode: 'Zero-Upload Browser (WASM)',
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to process file locally.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadCsvForExcel = async () => {
    if (!primaryFile) return;
    setIsProcessing(true);
    try {
      const pages = await extractPdfPageTextsAndFonts(primaryFile.bytes);
      const rows: string[][] = [['Page', 'Line', 'Text']];
      pages.forEach((p) => p.lines.forEach((line, idx) => rows.push([String(p.pageNumber), String(idx + 1), line])));
      triggerBrowserDownload(rowsToCsvString(rows), `${primaryFile.name.replace(/\.pdf$/i, '')}.csv`, 'text/csv;charset=utf-8');
      setStatusMessage(`Downloaded CSV with ${rows.length - 1} rows.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to export CSV.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadComparisonPdf = async () => {
    if (!primaryFile || !secondaryFile || diffResults.length === 0) return;
    const bytes = await buildComparisonDiffReportPdf(primaryFile.name, secondaryFile.name, diffResults);
    triggerBrowserDownload(bytes, 'pdf_comparison_redline_report.pdf', 'application/pdf');
    setStatusMessage('Downloaded redline PDF comparison report.');
  };

  const moveFile = (index: number, delta: -1 | 1) => {
    const next = [...files];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  };

  const moveOrganizePage = (index: number, delta: -1 | 1) => {
    const next = [...organizeItems];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setOrganizeItems(next);
  };

  const addDraftAnnotation = () => {
    setAnnotations((prev) => [
      ...prev,
      {
        id: `ann-${Date.now()}-${prev.length}`,
        pageNumber: Math.max(1, draftAnnPage),
        kind: draftAnnKind,
        xRatio: 0.12,
        yRatio: Math.min(0.82, 0.18 + prev.length * 0.08),
        widthRatio: 0.45,
        heightRatio: 0.045,
        text: draftAnnKind === 'text' ? draftAnnText : undefined,
        fontSize: 12,
        colorHex: '#0f172a',
      },
    ]);
  };

  const isHtmlOnlyMode = tool.route === '/html-to-pdf';
  const isCompareMode = tool.route === '/compare-pdf';
  const quickAnswer = getQuickAnswerCapsuleForRoute(tool.route);

  return (
    <section
      id="workspace"
      aria-label={`${tool.label} Client-Side Workspace`}
      data-testid="generic-pdf-tool-workspace"
      className="space-y-6"
    >
      {/* Clean Hero Header */}
      <div className="max-w-4xl mx-auto text-center pt-2">
        <p className="text-xs font-medium text-emerald-700 mb-2">
          {tool.heroBadge}
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-950 tracking-tight leading-[1.14]">
          {tool.h1}
        </h1>
        {quickAnswer && (
          <aside
            data-testid="aeo-quick-answer-capsule"
            aria-label={quickAnswer.label}
            className="quick-answer-capsule mt-4 max-w-3xl mx-auto text-left px-4 py-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 border-l-4 border-l-[#2563EB]"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] mb-1">
              {quickAnswer.label}
            </div>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              {quickAnswer.answer}
            </p>
          </aside>
        )}
        <p className="text-sm sm:text-base text-zinc-600 mt-3 max-w-3xl mx-auto leading-relaxed">
          {tool.subtitle}
        </p>
      </div>

      {/* Main Split Workspace Container */}
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Stage: Dropzone, Queue & Live Tool Output */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-zinc-50/40 flex flex-col gap-5 min-w-0">
          <input
            ref={fileInputRef}
            type="file"
            accept={tool.acceptedFiles}
            multiple={Boolean(tool.supportsMultiple)}
            onChange={(e) => {
              handleFileInput(e.target.files, 'primary');
              e.target.value = '';
            }}
            className="sr-only"
            aria-label={`Select ${tool.acceptLabel}`}
          />

          {isCompareMode && (
            <input
              ref={secondaryFileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                handleFileInput(e.target.files, 'secondary');
                e.target.value = '';
              }}
              className="sr-only"
              aria-label="Select Revised PDF (v2)"
            />
          )}

          {isHtmlOnlyMode ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="html-source-editor" className="text-xs font-semibold text-zinc-800 uppercase tracking-wider">
                  HTML Source Markup
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg cursor-pointer"
                  >
                    Upload .html
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
                  >
                    Reset Sample HTML
                  </button>
                </div>
              </div>
              <textarea
                id="html-source-editor"
                value={htmlInput}
                onChange={(e) => setHtmlInput(e.target.value)}
                rows={13}
                className="w-full rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                placeholder="<h1>Document Title</h1><p>Paste HTML content here...</p>"
              />
            </div>
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileInput(e.dataTransfer.files, 'primary');
              }}
              className="border-2 border-dashed border-zinc-300 hover:border-blue-400 rounded-2xl bg-white p-6 sm:p-8 text-center transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center mx-auto mb-3">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-zinc-950">
                {primaryFile
                  ? tool.supportsMultiple
                    ? `${files.length} file(s) loaded locally`
                    : primaryFile.name
                  : `Drop ${tool.acceptLabel} here to begin`}
              </h2>
              <p className="text-xs text-zinc-600 mt-1.5 max-w-md mx-auto">
                Processed 100% inside local browser RAM with zero server uploads, no watermarks, and no account required.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                >
                  <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                  <span>{isCompareMode ? 'Select Original PDF (v1)' : `Select ${tool.acceptLabel}`}</span>
                </button>

                {isCompareMode && (
                  <button
                    type="button"
                    onClick={() => secondaryFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-zinc-900 bg-white border border-zinc-300 hover:bg-zinc-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                    <span>Select Revised PDF (v2)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleLoadSample}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Load Sample File</span>
                </button>
              </div>
            </div>
          )}

          {/* Loaded File Queue */}
          {files.length > 0 && !isHtmlOnlyMode && (
            <div className="bg-white border border-zinc-200 rounded-xl divide-y divide-zinc-200">
              {files.map((item, idx) => (
                <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-950 truncate">
                        {isCompareMode ? `v1 Original: ${item.name}` : item.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 font-mono">
                        {formatByteSize(item.size)}
                        {item.pageCount ? ` · ${item.pageCount} page${item.pageCount === 1 ? '' : 's'}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {tool.supportsMultiple && files.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label={`Move ${item.name} up`}
                          onClick={() => moveFile(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${item.name} down`}
                          onClick={() => moveFile(idx, 1)}
                          disabled={idx === files.length - 1}
                          className="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => setFiles((prev) => prev.filter((f) => f.id !== item.id))}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {isCompareMode && secondaryFile && (
                <div className="px-4 py-3 flex items-center justify-between gap-3 text-xs bg-blue-50/40">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-semibold text-zinc-950 truncate">v2 Revised: {secondaryFile.name}</p>
                      <p className="text-[11px] text-zinc-500 font-mono">
                        {formatByteSize(secondaryFile.size)}
                        {secondaryFile.pageCount
                          ? ` · ${secondaryFile.pageCount} ${secondaryFile.pageCount === 1 ? 'page' : 'pages'}`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove Revised PDF"
                    onClick={() => setSecondaryFile(null)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Organize PDF Visual Reorder List */}
          {tool.route === '/organize-pdf' && organizeItems.length > 0 && (
            <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-900">Page Order ({organizeItems.length} pages)</span>
                <span className="text-zinc-500">Reorder, rotate, or delete pages before saving</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {organizeItems.map((inst, idx) => (
                  <div key={`${inst.sourcePageNumber}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs">
                    <span className="font-mono font-semibold text-zinc-900">
                      #{idx + 1} · Src p.{inst.sourcePageNumber}{inst.rotationDelta ? ` (${inst.rotationDelta}°)` : ''}
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" aria-label={`Move page ${idx + 1} up`} onClick={() => moveOrganizePage(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-zinc-200 disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" aria-label={`Move page ${idx + 1} down`} onClick={() => moveOrganizePage(idx, 1)} disabled={idx === organizeItems.length - 1} className="p-1 rounded hover:bg-zinc-200 disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button
                        type="button"
                        aria-label={`Rotate page ${idx + 1}`}
                        onClick={() =>
                          setOrganizeItems((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, rotationDelta: ((p.rotationDelta + 90) % 360) as 0 | 90 | 180 | 270 } : p
                            )
                          )
                        }
                        className="p-1 rounded hover:bg-zinc-200 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete page ${idx + 1}`}
                        onClick={() => setOrganizeItems((prev) => prev.filter((_, i) => i !== idx))}
                        disabled={organizeItems.length <= 1}
                        className="p-1 rounded hover:bg-red-100 hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Repair Diagnostic Card */}
          {tool.route === '/repair-pdf' && repairReport && (
            <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-2 text-xs">
              <h3 className="font-semibold text-emerald-900">PDF Repair Diagnostic Summary</h3>
              <dl className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div><dt className="text-zinc-500">Header (%PDF-)</dt><dd className="text-zinc-900 font-semibold">{repairReport.originalHeaderValid ? 'Valid' : 'Recovered'}</dd></div>
                <div><dt className="text-zinc-500">EOF Marker</dt><dd className="text-zinc-900 font-semibold">{repairReport.hasEofMarker ? 'Present' : 'Rebuilt'}</dd></div>
                <div><dt className="text-zinc-500">Pages Recovered</dt><dd className="text-zinc-900 font-semibold">{repairReport.recoveredPages}</dd></div>
                <div><dt className="text-zinc-500">Output Size</dt><dd className="text-zinc-900 font-semibold">{formatByteSize(repairReport.repairedBytes)}</dd></div>
              </dl>
            </div>
          )}

          {/* OCR Extracted Pages Editor */}
          {(tool.route === '/ocr' || tool.route === '/ocr-pdf') && ocrExtractedPages.length > 0 && (
            <div className="space-y-3">
              {ocrExtractedPages.map((pg) => (
                <div key={pg.pageNumber} className="bg-white border border-zinc-200 rounded-xl p-3.5 space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-900">Page {pg.pageNumber} Extracted Text Layer</label>
                  <textarea
                    rows={4}
                    value={pg.text}
                    onChange={(e) =>
                      setOcrExtractedPages((prev) =>
                        prev.map((item) => (item.pageNumber === pg.pageNumber ? { ...item, text: e.target.value } : item))
                      )
                    }
                    className="w-full rounded-lg border border-zinc-200 p-2.5 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              ))}
            </div>
          )}

          {/* PDF to JPG Previews */}
          {tool.route === '/pdf-to-jpg' && jpgPreviews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {jpgPreviews.map((item) => (
                <div key={item.pageNumber} className="bg-white border border-zinc-200 rounded-xl p-2 space-y-1.5">
                  <img src={item.dataUrl} alt={`Rendered page ${item.pageNumber}`} className="w-full h-36 object-contain bg-zinc-50 rounded-lg" />
                  <div className="flex items-center justify-between text-[11px] px-1">
                    <span className="font-mono text-zinc-600">Page {item.pageNumber}</span>
                    <button
                      type="button"
                      onClick={() => triggerBrowserDownload(item.bytes, `page_${String(item.pageNumber).padStart(3, '0')}.jpg`, 'image/jpeg')}
                      className="text-blue-700 font-semibold hover:underline cursor-pointer"
                    >
                      Save JPG
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PDF to Markdown Live Output */}
          {tool.route === '/pdf-to-markdown' && markdownOutput && (
            <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-900">Generated Markdown Preview</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                        await navigator.clipboard.writeText(markdownOutput);
                      } else {
                        throw new Error('Clipboard API unavailable');
                      }
                    } catch {
                      const ta = document.createElement('textarea');
                      ta.value = markdownOutput;
                      ta.setAttribute('readonly', '');
                      ta.style.position = 'fixed';
                      ta.style.opacity = '0';
                      document.body.appendChild(ta);
                      ta.select();
                      try {
                        document.execCommand('copy');
                      } catch {
                        // Ignore fallback failure in restricted contexts
                      }
                      ta.remove();
                    }
                    setCopiedMarkdown(true);
                    window.setTimeout(() => setCopiedMarkdown(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedMarkdown ? 'Copied' : 'Copy Markdown'}</span>
                </button>
              </div>
              <pre className="max-h-72 overflow-y-auto bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs font-mono text-zinc-800 whitespace-pre-wrap">
                {markdownOutput}
              </pre>
            </div>
          )}

          {/* PDF Forms Interactive Fields */}
          {tool.route === '/pdf-forms' && formFields.length > 0 && (
            <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider">
                Detected Form Fields ({formFields.length})
              </h3>
              <div className="space-y-2.5">
                {formFields.map((field) => (
                  <div key={field.name} className="space-y-1">
                    <label className="block text-xs font-medium text-zinc-800">{field.name}</label>
                    {field.type === 'checkbox' ? (
                      <label className="inline-flex items-center gap-2 text-xs text-zinc-700">
                        <input
                          type="checkbox"
                          checked={Boolean(formValues[field.name])}
                          onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.checked }))}
                        />
                        <span>Checked</span>
                      </label>
                    ) : field.type === 'dropdown' || field.type === 'radio' ? (
                      <select
                        value={String(formValues[field.name] || '')}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs text-zinc-900 bg-white"
                      >
                        <option value="">Select option…</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={String(formValues[field.name] || '')}
                        onChange={(e) => setFormValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs text-zinc-900 bg-white"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compare PDF Live Redline Output */}
          {tool.route === '/compare-pdf' && diffResults.length > 0 && (
            <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3" data-testid="compare-pdf-diff-output">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-zinc-950 uppercase tracking-wider">Side-by-Side Redline Diff</h3>
                <button
                  type="button"
                  onClick={handleDownloadComparisonPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Redline Report PDF</span>
                </button>
              </div>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {diffResults.map((pg) => (
                  <div key={pg.pageNumber} className="border border-zinc-200 rounded-lg overflow-hidden text-xs">
                    <div className="px-3 py-1.5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-zinc-900">Page {pg.pageNumber}</span>
                      <span className="text-zinc-600">
                        <span className="text-emerald-700 font-semibold">+{pg.addedCount}</span> ·{' '}
                        <span className="text-red-700 font-semibold">-{pg.removedCount}</span>
                      </span>
                    </div>
                    <div className="divide-y divide-zinc-100 font-mono text-[11px]">
                      {pg.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className={`px-3 py-1.5 ${
                            line.kind === 'added'
                              ? 'bg-emerald-50 text-emerald-950'
                              : line.kind === 'removed'
                              ? 'bg-red-50 text-red-950 line-through'
                              : 'text-zinc-600'
                          }`}
                        >
                          {line.kind === 'added' ? '+ ' : line.kind === 'removed' ? '- ' : '  '}
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Translate PDF Workbench */}
          {tool.route === '/translate-pdf' && translationPages.length > 0 && (
            <div className="space-y-3">
              {translationPages.map((pg) => (
                <div key={pg.pageNumber} className="bg-white border border-zinc-200 rounded-xl p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase">Page {pg.pageNumber} Source</span>
                    <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 max-h-36 overflow-y-auto whitespace-pre-wrap">
                      {pg.sourceText}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-zinc-900 uppercase">
                      Page {pg.pageNumber} {targetLanguage} Translation
                    </label>
                    <textarea
                      rows={5}
                      value={pg.translatedText}
                      onChange={(e) =>
                        setTranslationPages((prev) =>
                          prev.map((item) =>
                            item.pageNumber === pg.pageNumber ? { ...item, translatedText: e.target.value } : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-zinc-200 p-2.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel: Contextual Options & Primary Action */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-zinc-200 bg-white p-6 flex flex-col justify-between gap-6 min-w-0">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950">{tool.label} Options</h2>
                <p className="text-xs text-zinc-500 mt-0.5">{tool.category}</p>
              </div>
              <span className="font-mono text-[11px] text-zinc-500">{tool.route}</span>
            </div>

            {/* Tool-Specific Controls */}
            {tool.route === '/split-pdf' && (
              <div className="space-y-3 text-xs">
                <label className="block font-semibold text-zinc-800">Split Mode</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'ranges' as const, label: 'Ranges' },
                    { id: 'interval' as const, label: 'Fixed Step' },
                    { id: 'single' as const, label: '1 Per File' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSplitMode(m.id)}
                      className={`py-2 px-2 rounded-lg border font-medium cursor-pointer ${
                        splitMode === m.id ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {splitMode === 'ranges' && (
                  <div className="space-y-1">
                    <label htmlFor="split-ranges-input" className="font-medium text-zinc-700">Page Ranges</label>
                    <input
                      id="split-ranges-input"
                      type="text"
                      value={pageSelectionText}
                      onChange={(e) => setPageSelectionText(e.target.value)}
                      placeholder="e.g. 1-2, 3-4"
                      className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                )}
                {splitMode === 'interval' && (
                  <div className="space-y-1">
                    <label htmlFor="split-interval-input" className="font-medium text-zinc-700">Pages Per Output File</label>
                    <input
                      id="split-interval-input"
                      type="number"
                      min={1}
                      max={100}
                      value={splitInterval}
                      onChange={(e) => setSplitInterval(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-xs"
                    />
                  </div>
                )}
              </div>
            )}

            {(tool.route === '/remove-pdf-pages' || tool.route === '/extract-pdf-pages') && (
              <div className="space-y-3 text-xs">
                <label htmlFor="page-list-input" className="block font-semibold text-zinc-800">
                  {tool.route === '/remove-pdf-pages' ? 'Pages to Delete' : 'Pages to Extract'}
                </label>
                <input
                  id="page-list-input"
                  type="text"
                  value={pageSelectionText}
                  onChange={(e) => setPageSelectionText(e.target.value)}
                  placeholder="e.g. 1, 3-4"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-xs"
                />
                {tool.route === '/extract-pdf-pages' && (
                  <label className="flex items-center gap-2 text-zinc-700">
                    <input
                      type="checkbox"
                      checked={extractSeparateFiles}
                      onChange={(e) => setExtractSeparateFiles(e.target.checked)}
                    />
                    <span>Export each extracted page as its own PDF (.zip)</span>
                  </label>
                )}
              </div>
            )}

            {tool.route === '/rotate-pdf' && (
              <div className="space-y-3 text-xs">
                <label className="block font-semibold text-zinc-800">Rotation Angle (Clockwise)</label>
                <div className="grid grid-cols-3 gap-2">
                  {([90, 180, 270] as const).map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setRotateAngle(deg)}
                      className={`py-2 rounded-lg border font-mono font-semibold cursor-pointer ${
                        rotateAngle === deg ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
                <div className="space-y-1">
                  <label htmlFor="rotate-pages-input" className="font-medium text-zinc-700">Specific Pages (leave blank for all)</label>
                  <input
                    id="rotate-pages-input"
                    type="text"
                    value={pageSelectionText}
                    onChange={(e) => setPageSelectionText(e.target.value)}
                    placeholder="All pages (or e.g. 1, 3)"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>
            )}

            {tool.route === '/crop-pdf' && (
              <div className="space-y-3 text-xs">
                <label className="block font-semibold text-zinc-800">Trim Margins (PDF Points · 72pt = 1 in)</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                    <div key={side} className="space-y-1">
                      <label className="capitalize text-zinc-600">{side} (pt)</label>
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={cropMargins[side]}
                        onChange={(e) =>
                          setCropMargins((prev) => ({ ...prev, [side]: Math.max(0, Number(e.target.value) || 0) }))
                        }
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 font-mono text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(tool.route === '/resize-pdf' ||
              tool.route === '/jpg-to-pdf' ||
              tool.route === '/images-to-pdf' ||
              tool.route === '/scan-to-pdf' ||
              tool.route === '/word-to-pdf' ||
              tool.route === '/excel-to-pdf' ||
              tool.route === '/html-to-pdf') && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="paper-size-select" className="font-semibold text-zinc-800">Paper Size</label>
                    <select
                      id="paper-size-select"
                      value={paperSize}
                      onChange={(e) => setPaperSize(e.target.value as StandardPaperSize)}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white text-xs"
                    >
                      <option value="us-letter">US Letter (8.5 × 11)</option>
                      <option value="iso-a4">ISO A4</option>
                      <option value="us-legal">US Legal (8.5 × 14)</option>
                      <option value="iso-a3">ISO A3</option>
                      {(tool.route === '/jpg-to-pdf' || tool.route === '/images-to-pdf' || tool.route === '/scan-to-pdf') && (
                        <option value="fit-image">Fit to Image Size</option>
                      )}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="orientation-select" className="font-semibold text-zinc-800">Orientation</label>
                    <select
                      id="orientation-select"
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value as PageOrientation)}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white text-xs"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>
                </div>
                {tool.route === '/scan-to-pdf' && (
                  <label className="flex items-center gap-2 text-zinc-700">
                    <input
                      type="checkbox"
                      checked={enhanceScanContrast}
                      onChange={(e) => setEnhanceScanContrast(e.target.checked)}
                    />
                    <span>Enhance scan readability (high-contrast grayscale)</span>
                  </label>
                )}
              </div>
            )}

            {tool.route === '/compress-pdf' && (
              <div className="space-y-2.5 text-xs">
                <label className="block font-semibold text-zinc-800">Compression Level</label>
                {([
                  { id: 'lossless', label: 'Lossless Structural', desc: 'Keeps vector text 100% searchable; strips unused objects.' },
                  { id: 'balanced', label: 'Balanced (150 DPI)', desc: 'Ideal balance of sharp readability and smaller size.' },
                  { id: 'strong', label: 'Strong (110 DPI)', desc: 'Maximum size reduction for email and portal caps.' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCompressionPreset(opt.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      compressionPreset === opt.id
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <div className="font-semibold text-zinc-950">{opt.label}</div>
                    <div className="text-[11px] text-zinc-600 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            )}

            {tool.route === '/pdf-to-jpg' && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-800">Resolution (DPI)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {([150, 200, 300] as const).map((dpi) => (
                      <button
                        key={dpi}
                        type="button"
                        onClick={() => setExportDpi(dpi)}
                        className={`py-2 rounded-lg border font-mono font-semibold cursor-pointer ${
                          exportDpi === dpi ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'
                        }`}
                      >
                        {dpi} DPI
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-800">JPEG Quality: {jpegQuality}%</label>
                  <input
                    type="range"
                    min={65}
                    max={98}
                    value={jpegQuality}
                    onChange={(e) => setJpegQuality(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {tool.route === '/pdf-to-pdfa' && (
              <div className="space-y-2 text-xs">
                <label className="block font-semibold text-zinc-800">Archival Conformance Profile</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['1B', '2B'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPdfaConformance(c)}
                      className={`py-2 rounded-lg border font-mono font-semibold cursor-pointer ${
                        pdfaConformance === c ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      PDF/A-{c.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tool.route === '/add-page-numbers-pdf' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800">Format</label>
                    <select
                      value={pageNumFormat}
                      onChange={(e) => setPageNumFormat(e.target.value as PageNumberFormat)}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white"
                    >
                      <option value="page-of-total">Page 1 of N</option>
                      <option value="digits">1, 2, 3</option>
                      <option value="slash-total">1 / N</option>
                      <option value="dashes">- 1 -</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800">Position</label>
                    <select
                      value={pageNumPos}
                      onChange={(e) => setPageNumPos(e.target.value as PageNumberPosition)}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white"
                    >
                      <option value="bottom-center">Bottom Center</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="top-center">Top Center</option>
                      <option value="top-right">Top Right</option>
                      <option value="top-left">Top Left</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-zinc-700">
                    <input type="checkbox" checked={pageNumSkipFirst} onChange={(e) => setPageNumSkipFirst(e.target.checked)} />
                    <span>Skip cover page (page 1)</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-600">Start:</span>
                    <input
                      type="number"
                      min={1}
                      value={pageNumStart}
                      onChange={(e) => setPageNumStart(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 rounded-lg border border-zinc-200 px-2 py-1 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {tool.route === '/watermark-pdf' && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-800">Watermark Text</label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800">Placement</label>
                    <select
                      value={watermarkPlacement}
                      onChange={(e) => setWatermarkPlacement(e.target.value as 'diagonal' | 'top-header' | 'bottom-footer')}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white"
                    >
                      <option value="diagonal">Diagonal 45° Center</option>
                      <option value="top-header">Top Header</option>
                      <option value="bottom-footer">Bottom Footer</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-zinc-800">Color</label>
                    <select
                      value={watermarkColor}
                      onChange={(e) => setWatermarkColor(e.target.value as 'slate' | 'crimson' | 'blue')}
                      className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 bg-white"
                    >
                      <option value="slate">Slate Gray</option>
                      <option value="crimson">Crimson Red</option>
                      <option value="blue">Royal Blue</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-800">Opacity: {watermarkOpacity}%</label>
                  <input type="range" min={10} max={90} value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(Number(e.target.value))} className="w-full" />
                </div>
              </div>
            )}

            {tool.route === '/edit-pdf' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-1.5">
                  {(['text', 'highlight', 'whiteout'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setDraftAnnKind(k)}
                      className={`py-1.5 rounded-lg border capitalize font-medium cursor-pointer ${
                        draftAnnKind === k ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <input
                      type="text"
                      value={draftAnnText}
                      onChange={(e) => setDraftAnnText(e.target.value)}
                      disabled={draftAnnKind !== 'text'}
                      placeholder="Annotation text…"
                      className="w-full rounded-lg border border-zinc-200 px-3 py-2 disabled:bg-zinc-100"
                    />
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={primaryFile?.pageCount || 999}
                    value={draftAnnPage}
                    onChange={(e) => setDraftAnnPage(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-lg border border-zinc-200 px-2.5 py-2 font-mono"
                    aria-label="Target page number"
                  />
                </div>
                <button
                  type="button"
                  onClick={addDraftAnnotation}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Annotation ({annotations.length} queued)</span>
                </button>
              </div>
            )}

            {tool.route === '/sign-pdf' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSigMode('type')}
                    className={`py-2 rounded-lg border font-semibold cursor-pointer ${sigMode === 'type' ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'}`}
                  >
                    Type Signature
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('draw')}
                    className={`py-2 rounded-lg border font-semibold cursor-pointer ${sigMode === 'draw' ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'}`}
                  >
                    Draw Signature
                  </button>
                </div>
                {sigMode === 'type' ? (
                  <input
                    type="text"
                    value={typedSignature}
                    onChange={(e) => setTypedSignature(e.target.value)}
                    placeholder="Type full name…"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-base italic font-serif text-blue-900"
                  />
                ) : (
                  <div className="space-y-1.5">
                    <canvas
                      ref={sigCanvasRef}
                      width={360}
                      height={120}
                      onPointerDown={handleSigPointerDown}
                      onPointerMove={handleSigPointerMove}
                      onPointerUp={handleSigPointerUp}
                      onPointerLeave={handleSigPointerUp}
                      className="w-full h-28 rounded-lg border border-zinc-300 bg-zinc-50 touch-none cursor-crosshair"
                    />
                    <button type="button" onClick={clearSignatureCanvas} className="text-[11px] text-zinc-600 hover:text-zinc-950 underline cursor-pointer">
                      Clear drawing pad
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-zinc-700">
                    <input type="checkbox" checked={sigIncludeDate} onChange={(e) => setSigIncludeDate(e.target.checked)} />
                    <span>Include signing date</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-600">Page:</span>
                    <input
                      type="number"
                      min={1}
                      max={primaryFile?.pageCount || 999}
                      value={sigPage}
                      onChange={(e) => setSigPage(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 rounded-lg border border-zinc-200 px-2 py-1 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {tool.route === '/protect-pdf' && (
              <div className="space-y-2.5 text-xs">
                <label className="block font-semibold text-zinc-800">Confidentiality Footer Notice (optional)</label>
                <input
                  type="text"
                  value={protectNotice}
                  onChange={(e) => setProtectNotice(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2"
                />
                <label className="flex items-center gap-2 text-zinc-700">
                  <input type="checkbox" checked={stripMetaOnExport} onChange={(e) => setStripMetaOnExport(e.target.checked)} />
                  <span>Strip hidden author &amp; XMP metadata</span>
                </label>
              </div>
            )}

            {tool.route === '/pdf-forms' && (
              <label className="flex items-center gap-2 text-xs text-zinc-700">
                <input type="checkbox" checked={flattenForm} onChange={(e) => setFlattenForm(e.target.checked)} />
                <span>Flatten form fields into read-only vector PDF</span>
              </label>
            )}

            {tool.route === '/translate-pdf' && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-800">Target Language Label</label>
                  <input
                    type="text"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTranslationLayout('bilingual')}
                    className={`py-2 rounded-lg border font-semibold cursor-pointer ${translationLayout === 'bilingual' ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'}`}
                  >
                    Bilingual Side-by-Side
                  </button>
                  <button
                    type="button"
                    onClick={() => setTranslationLayout('target-only')}
                    className={`py-2 rounded-lg border font-semibold cursor-pointer ${translationLayout === 'target-only' ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-700 border-zinc-200'}`}
                  >
                    Target Only
                  </button>
                </div>
              </div>
            )}

            {(tool.route === '/merge-pdf' || tool.route === '/remove-pdf-pages' || tool.route === '/repair-pdf') && (
              <label className="flex items-center gap-2 text-xs text-zinc-700">
                <input type="checkbox" checked={stripMetaOnExport} onChange={(e) => setStripMetaOnExport(e.target.checked)} />
                <span>Strip hidden PDF metadata on export</span>
              </label>
            )}

            {/* Status / Error Feedback */}
            {statusMessage && (
              <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900">
                {errorMessage}
              </div>
            )}
          </div>

          {/* Primary Execute Action */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <button
              type="button"
              onClick={handleExecuteTool}
              disabled={isProcessing || (!isHtmlOnlyMode && files.length === 0)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 disabled:opacity-45 rounded-xl transition-colors cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Processing Locally…</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{tool.ctaLabel}</span>
                </>
              )}
            </button>

            {tool.route === '/pdf-to-excel' && primaryFile && (
              <button
                type="button"
                onClick={handleDownloadCsvForExcel}
                disabled={isProcessing}
                className="w-full py-2.5 px-4 text-xs font-semibold text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors cursor-pointer"
              >
                Also Export as Clean CSV (.csv)
              </button>
            )}

            <div className="flex items-center justify-between text-[11px] text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Zero server uploads · Browser RAM</span>
              </span>
              <button
                type="button"
                onClick={() => onNavigateToRoute('/bates-stamp-pdf')}
                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline cursor-pointer"
              >
                <Layers className="w-3 h-3" aria-hidden="true" />
                <span>Need Legal Bates Stamping?</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
