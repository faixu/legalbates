/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side PDF Compressor (E-Filing Limits) workspace for /compress-pdf-efiling.
 * Styled in LegalBates Nordic Editorial light mode.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Minimize2,
  RotateCcw,
  ShieldCheck,
  Stamp,
  Upload,
} from 'lucide-react';
import {
  COURT_UPLOAD_CAPS_MB,
  EFILING_COMPRESSION_PRESETS,
  buildCompressedPdfFileName,
  compressPdfInBrowser,
  computeCompressionSavings,
  evaluateCourtUploadCap,
  formatFileSizeMb,
  validateCompressPdfInput,
  type CompressPdfProgress,
  type CompressPdfResult,
  type CourtUploadCapMb,
  type EfilingCompressionPresetId,
} from '../utils/compressPdfEfiling';
import type { AuditLogEntry } from '../utils/legalWorkflows';
import { loadPdfJsDocument } from '../utils/pdfEngine';
import { ToolBreadcrumbs } from './InternalLinkingSection';

interface CompressPdfEfilingWorkspaceProps {
  onAppendAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  onNavigateToRoute: (route: string) => void;
}

interface LoadedSourcePdf {
  fileName: string;
  sizeBytes: number;
  pageCount: number;
  bytes: Uint8Array;
}

export const COMPRESS_PDF_EFILING_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Does compressing a legal PDF here upload my file to a server?',
    answer:
      'No. Every page is rendered to an offscreen canvas, converted to JPEG, and rebuilt with pdf-lib entirely inside your local browser RAM—zero document bytes are transmitted over the network.',
  },
  {
    question: 'Will compressed PDFs remain text-searchable for CM/ECF or opposing counsel?',
    answer:
      'No. Because this tool shrinks oversized PDFs via JPEG page rasterization, selectable text layers are flattened into page images. Run OCR beforehand—or apply OCR after compression—if your court standing order requires searchable text.',
  },
  {
    question: 'Which preset should I choose for 10 MB, 25 MB, or 50 MB court upload limits?',
    answer:
      'Start with Balanced Court Filing (150 DPI, quality 0.72) for most PACER and state court filings. If the output stays over a strict 10 MB cap, switch to Max Compression (100 DPI, quality 0.55) and enable Grayscale Conversion for black-and-white scans.',
  },
];

export const CompressPdfEfilingWorkspace: React.FC<CompressPdfEfilingWorkspaceProps> = ({
  onAppendAuditLog,
  onNavigateToRoute,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourcePdf, setSourcePdf] = useState<LoadedSourcePdf | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [presetId, setPresetId] = useState<EfilingCompressionPresetId>('balanced');
  const [grayscale, setGrayscale] = useState(false);
  const [courtCapMb, setCourtCapMb] = useState<CourtUploadCapMb>(25);

  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState<CompressPdfProgress | null>(null);
  const [result, setResult] = useState<CompressPdfResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  // Clean up object URL on replacement or unmount
  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  const handleClearResult = useCallback(() => {
    setResult(null);
    setProgress(null);
    setDownloadUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const loadPdfFile = useCallback(
    async (file: File) => {
      setErrorMessage(null);
      handleClearResult();

      const basicCheck = validateCompressPdfInput(file.name, file.size);
      if (!basicCheck.valid) {
        setErrorMessage(basicCheck.error || 'Please choose a valid PDF under 50 MB.');
        return;
      }

      setIsLoadingFile(true);
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const headerCheck = validateCompressPdfInput(file.name, bytes.byteLength, bytes.slice(0, 8));
        if (!headerCheck.valid) {
          setErrorMessage(headerCheck.error || 'Invalid PDF file header.');
          return;
        }

        const proxy = await loadPdfJsDocument(bytes);
        const pageCount = proxy.numPages;
        await (proxy as { destroy?: () => Promise<void> }).destroy?.();

        setSourcePdf({
          fileName: file.name,
          sizeBytes: bytes.byteLength,
          pageCount,
          bytes,
        });
      } catch {
        setErrorMessage(
          'Unable to read this PDF in browser memory. Make sure it is not password-encrypted or corrupted.'
        );
      } finally {
        setIsLoadingFile(false);
      }
    },
    [handleClearResult]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void loadPdfFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void loadPdfFile(file);
    }
  };

  const handleCompress = async () => {
    if (!sourcePdf || isCompressing) return;
    setErrorMessage(null);
    handleClearResult();
    setIsCompressing(true);
    setProgress({
      currentPage: 1,
      totalPages: sourcePdf.pageCount,
      percent: 2,
      statusLabel: `Compressing page 1 of ${sourcePdf.pageCount}...`,
    });

    try {
      const compressed = await compressPdfInBrowser(
        sourcePdf.bytes,
        sourcePdf.fileName,
        { presetId, grayscale },
        (next) => setProgress(next)
      );

      const blob = new Blob([compressed.bytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setResult(compressed);
      setDownloadUrl(url);

      const savings = computeCompressionSavings(
        compressed.originalBytes,
        compressed.compressedBytes
      );
      onAppendAuditLog({
        operation: 'PDF Utility',
        fileName: sourcePdf.fileName,
        pageCount: compressed.pageCount,
        summary: `Compressed for court e-filing via ${compressed.preset.label} (${compressed.preset.dpi} DPI, q=${compressed.preset.jpegQuality}${
          grayscale ? ', grayscale' : ''
        }): ${formatFileSizeMb(compressed.originalBytes)} -> ${formatFileSizeMb(
          compressed.compressedBytes
        )} (${savings.percentSaved}% saved)`,
        metadataStripped: true,
        executionMode: 'Zero-Upload Browser (WASM)',
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Compression failed in browser memory. Try a lower DPI preset or smaller file.';
      setErrorMessage(message);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleReset = () => {
    handleClearResult();
    setSourcePdf(null);
    setErrorMessage(null);
  };

  const savingsSummary = result
    ? computeCompressionSavings(result.originalBytes, result.compressedBytes)
    : null;
  const capEvaluation = result ? evaluateCourtUploadCap(result.compressedBytes, courtCapMb) : null;
  const sourceCapPreview = sourcePdf
    ? evaluateCourtUploadCap(sourcePdf.sizeBytes, courtCapMb)
    : null;

  return (
    <section
      aria-label="PDF Compressor for Court E-Filing"
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-12"
    >
      <ToolBreadcrumbs route="/compress-pdf-efiling" onNavigate={onNavigateToRoute} />

      {/* Header */}
      <div className="mt-5 mb-7 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 mb-2">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Local Browser RAM · Zero Server Uploads · Max 50 MB</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          PDF Compressor (E-Filing Limits)
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
          Shrink oversized briefs, exhibits, and scanned discovery PDFs to fit PACER, CM/ECF, and
          state court upload caps (10 MB, 25 MB, or 50 MB) without leaving your device. Each page is
          re-encoded locally via <code className="font-mono text-zinc-800 text-[13px]">pdfjs-dist</code>{' '}
          and rebuilt with <code className="font-mono text-zinc-800 text-[13px]">pdf-lib</code>{' '}
          while preserving original page dimensions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload + Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Dropzone Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed p-6 sm:p-7 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50'
                  : sourcePdf
                  ? 'border-zinc-200 bg-zinc-50/60'
                  : 'border-zinc-300 bg-zinc-50/40 hover:border-blue-400 hover:bg-blue-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                aria-label="Upload PDF file for e-filing compression"
                onChange={handleFileInputChange}
                className="sr-only"
              />

              {sourcePdf ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/70 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 truncate" title={sourcePdf.fileName}>
                        {sourcePdf.fileName}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-600 tabular-nums">
                        {sourcePdf.pageCount} page{sourcePdf.pageCount === 1 ? '' : 's'} ·{' '}
                        <span className="font-semibold text-zinc-900">
                          {formatFileSizeMb(sourcePdf.sizeBytes)}
                        </span>{' '}
                        original
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isCompressing}
                      className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-300 rounded-lg hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isCompressing}
                      aria-label="Clear uploaded PDF"
                      className="p-1.5 text-zinc-500 hover:text-zinc-900 border border-zinc-200 bg-white rounded-lg hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <span className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/70 flex items-center justify-center mb-3">
                    <Upload className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold text-zinc-900">
                    {isLoadingFile ? 'Reading PDF in browser RAM…' : 'Drop a legal PDF here to compress'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    PDF files up to 50 MB · Processed locally with zero server uploads
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoadingFile}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Select PDF File</span>
                  </button>
                </div>
              )}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Controls Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-5">
            {/* Segmented E-Filing Presets */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                  E-Filing Compression Preset
                </label>
              </div>
              <div
                role="radiogroup"
                aria-label="E-Filing Compression Preset"
                className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              >
                {EFILING_COMPRESSION_PRESETS.map((preset) => {
                  const active = preset.id === presetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setPresetId(preset.id);
                        handleClearResult();
                      }}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20'
                          : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60'
                      }`}
                    >
                      <span
                        className={`block text-xs font-semibold ${
                          active ? 'text-blue-900' : 'text-zinc-900'
                        }`}
                      >
                        {preset.label}
                      </span>
                      <span className="mt-1 block text-[11px] text-zinc-600 tabular-nums whitespace-nowrap">
                        {preset.dpi} DPI · Q {preset.jpegQuality.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grayscale Toggle + Court Upload Cap Checker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-100">
              <label className="flex items-start gap-3 p-3 rounded-xl border border-zinc-200 bg-zinc-50/50 cursor-pointer hover:border-zinc-300 transition-colors">
                <input
                  type="checkbox"
                  checked={grayscale}
                  onChange={(e) => {
                    setGrayscale(e.target.checked);
                    handleClearResult();
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                />
                <span>
                  <span className="block text-xs font-semibold text-zinc-900">
                    Grayscale Conversion
                  </span>
                  <span className="block text-[11px] text-zinc-600 mt-0.5">
                    Recommended for black-and-white scanned discovery PDFs
                  </span>
                </span>
              </label>

              <div>
                <span className="block text-xs font-semibold text-zinc-900 mb-2">
                  Court Upload Cap Checker
                </span>
                <div
                  role="radiogroup"
                  aria-label="Court Upload Cap Limit"
                  className="grid grid-cols-3 gap-1.5"
                >
                  {COURT_UPLOAD_CAPS_MB.map((cap) => {
                    const selected = cap === courtCapMb;
                    return (
                      <button
                        key={cap}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setCourtCapMb(cap)}
                        className={`py-2 px-2 rounded-lg text-xs font-semibold border tabular-nums transition-colors cursor-pointer ${
                          selected
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        {cap} MB
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Subtle rasterization / OCR note */}
            <p className="text-[11px] text-zinc-600 leading-relaxed bg-amber-50/60 border border-amber-200/70 rounded-xl px-3.5 py-2.5">
              <strong className="font-semibold text-amber-950">Note on searchable text:</strong>{' '}
              JPEG rasterization flattens selectable text layers into clean page images to hit
              strict e-filing limits. If your court requires text-searchable briefs or exhibits, run
              OCR beforehand (or after compression).
            </p>

            {/* Primary Compress Button */}
            <button
              type="button"
              onClick={() => void handleCompress()}
              disabled={!sourcePdf || isCompressing || isLoadingFile}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:bg-zinc-300 disabled:text-zinc-600 disabled:cursor-not-allowed cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {isCompressing
                  ? progress?.statusLabel || 'Compressing locally…'
                  : 'Compress PDF Locally'}
              </span>
            </button>

            {/* Progress Bar */}
            {(isCompressing || progress) && !result && (
              <div className="space-y-1.5" aria-live="polite">
                <div className="flex items-center justify-between text-xs text-zinc-700">
                  <span>{progress?.statusLabel}</span>
                  <span className="tabular-nums font-medium">{progress?.percent ?? 0}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden border border-zinc-200">
                  <div
                    className="h-full bg-blue-600 transition-all duration-150"
                    style={{ width: `${Math.min(100, Math.max(2, progress?.percent ?? 0))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Output / Status Card */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">Compression Output</h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Local RAM only
              </span>
            </div>

            {result && savingsSummary && capEvaluation ? (
              <div className="pt-4 space-y-4">
                {/* Cap pass/warning badge */}
                <div
                  data-testid="efiling-cap-status"
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                    capEvaluation.passes
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-300 bg-amber-50 text-amber-950'
                  }`}
                >
                  {capEvaluation.passes ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
                  )}
                  <span className="leading-relaxed">{capEvaluation.message}</span>
                </div>

                {/* Size comparison metrics */}
                <dl className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
                    <dt className="text-[11px] text-zinc-500">Original</dt>
                    <dd className="mt-1 text-sm font-semibold text-zinc-900 tabular-nums">
                      {formatFileSizeMb(result.originalBytes)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3">
                    <dt className="text-[11px] text-blue-700">Compressed</dt>
                    <dd className="mt-1 text-sm font-semibold text-blue-950 tabular-nums">
                      {formatFileSizeMb(result.compressedBytes)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
                    <dt className="text-[11px] text-zinc-500">
                      {savingsSummary.grewInSize ? 'Change' : 'Saved'}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-zinc-900 tabular-nums">
                      {savingsSummary.grewInSize
                        ? `+${Math.abs(savingsSummary.percentSaved)}%`
                        : `${savingsSummary.percentSaved}%`}
                    </dd>
                  </div>
                </dl>

                {savingsSummary.grewInSize && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    This PDF was already tightly compressed as vector text. Try Max Compression (100
                    DPI) with Grayscale Conversion, or keep your original file.
                  </p>
                )}

                <p className="text-[11px] text-zinc-600">
                  Preset: <strong className="font-medium text-zinc-900">{result.preset.label}</strong>{' '}
                  ({result.preset.dpi} DPI · q={result.preset.jpegQuality.toFixed(2)}
                  {result.grayscale ? ' · Grayscale' : ''}) · {result.pageCount} page
                  {result.pageCount === 1 ? '' : 's'}
                </p>

                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    download={result.outputFileName}
                    title={`Download ${result.outputFileName}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span className="truncate">Download Compressed PDF</span>
                  </a>
                )}

                <p className="text-[11px] text-zinc-500 font-mono truncate text-center" title={result.outputFileName}>
                  {result.outputFileName || buildCompressedPdfFileName(sourcePdf?.fileName || 'document.pdf')}
                </p>

                {/* Quiet next-step links */}
                <div className="pt-4 border-t border-zinc-100 space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    Next Steps Before Filing
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href="/bates-stamp-pdf"
                      title="Bates Stamp PDF Tool"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateToRoute('/bates-stamp-pdf');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700 transition-colors"
                    >
                      <span>Bates Numbering</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <a
                      href="/exhibit-sticker-pdf"
                      title="Exhibit Sticker PDF Tool"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateToRoute('/exhibit-sticker-pdf');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700 transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Stamp className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Exhibit Stickers</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pt-5 pb-2 space-y-4">
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {sourcePdf && sourceCapPreview ? (
                    sourceCapPreview.passes ? (
                      <>
                        Your original file ({formatFileSizeMb(sourcePdf.sizeBytes)}) already fits
                        under the {courtCapMb} MB court cap. Click{' '}
                        <strong className="font-semibold text-zinc-900">Compress PDF Locally</strong>{' '}
                        if you need a smaller email- or portal-ready copy.
                      </>
                    ) : (
                      <>
                        Your original file ({formatFileSizeMb(sourcePdf.sizeBytes)}) is over the{' '}
                        {courtCapMb} MB court cap. Click{' '}
                        <strong className="font-semibold text-zinc-900">Compress PDF Locally</strong>{' '}
                        to re-encode pages in browser RAM.
                      </>
                    )
                  ) : (
                    'Upload a PDF up to 50 MB and select an e-filing preset to preview original vs. compressed size, percentage saved, and court upload cap status.'
                  )}
                </p>

                <div className="pt-3 border-t border-zinc-100 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-600">
                  <a
                    href="/bates-stamp-pdf"
                    title="Bates Stamp PDF Tool"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/bates-stamp-pdf');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-blue-700 underline underline-offset-2"
                  >
                    Bates Numbering
                  </a>
                  <a
                    href="/exhibit-sticker-pdf"
                    title="Exhibit Sticker PDF Tool"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/exhibit-sticker-pdf');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-blue-700 underline underline-offset-2"
                  >
                    Exhibit Stickers
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* 3 Concise FAQs */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-zinc-900 mb-3">Frequently Asked Questions</h2>
            <div className="divide-y divide-zinc-100">
              {COMPRESS_PDF_EFILING_FAQS.map((faq) => (
                <details key={faq.question} className="group py-3 first:pt-0 last:pb-0">
                  <summary className="list-none flex items-start justify-between gap-3 cursor-pointer text-xs font-semibold text-zinc-900 hover:text-blue-700">
                    <span>{faq.question}</span>
                    <span className="text-zinc-400 group-open:rotate-45 transition-transform shrink-0 text-sm leading-none">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-xs text-zinc-600 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
