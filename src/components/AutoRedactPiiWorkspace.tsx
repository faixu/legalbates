/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side Regex Pattern Auto-Redaction workspace for /auto-redact-pii.
 * Reuses the existing 300-DPI canvas raster burn-in pipeline with human review before export.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import {
  AUTO_REDACT_PATTERN_PRESETS,
  buildAutoRedactedFileName,
  detectPiiMatchesInTextItems,
  groupMatchesByPage,
  summarizeMatchCounts,
  validateAutoRedactPdfInput,
  type AutoRedactMatch,
  type AutoRedactPatternId,
} from '../utils/autoRedactPii';
import type { AuditLogEntry, ExtractedTextItem } from '../utils/legalWorkflows';
import {
  exportPermanentlyRedactedPdf,
  extractPdfTextItems,
  loadPdfJsDocument,
} from '../utils/pdfEngine';
import { formatFileSizeMb } from '../utils/compressPdfEfiling';
import { ToolBreadcrumbs } from './InternalLinkingSection';

interface AutoRedactPiiWorkspaceProps {
  onAppendAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  onNavigateToRoute: (route: string) => void;
}

interface LoadedAutoRedactPdf {
  fileName: string;
  sizeBytes: number;
  pageCount: number;
  bytes: Uint8Array;
  textItems: ExtractedTextItem[];
}

export const AUTO_REDACT_PII_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Are detected SSNs, phone numbers, and emails permanently destroyed?',
    answer:
      'Yes. Approved bounding boxes are burned into a 300-DPI rasterized canvas image with solid black fill and rebuilt into a new PDF via pdf-lib, so underlying text streams cannot be copied, searched, or extracted.',
  },
  {
    question: 'Can I review and uncheck false positives before redacting?',
    answer:
      'Yes. After scanning, every matched item is grouped by page with its pattern type and exact text so you can uncheck false positives (such as docket dates or public court numbers) before burning in.',
  },
  {
    question: 'Does scanning a PDF for PII upload my document anywhere?',
    answer:
      'No. Both regex text extraction (pdfjs-dist) and 300-DPI raster burn-in (canvas + pdf-lib) execute strictly inside your local browser RAM with zero server uploads or retention.',
  },
];

export const AutoRedactPiiWorkspace: React.FC<AutoRedactPiiWorkspaceProps> = ({
  onAppendAuditLog,
  onNavigateToRoute,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourcePdf, setSourcePdf] = useState<LoadedAutoRedactPdf | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [enabledPatterns, setEnabledPatterns] = useState<AutoRedactPatternId[]>([
    'ssn',
    'phone',
    'email',
  ]);
  const [customQuery, setCustomQuery] = useState('');
  const [customIsRegex, setCustomIsRegex] = useState(false);
  const [customCaseSensitive, setCustomCaseSensitive] = useState(false);

  const [matches, setMatches] = useState<AutoRedactMatch[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [patternError, setPatternError] = useState<string | null>(null);

  const [isRedacting, setIsRedacting] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{
    fileName: string;
    sizeBytes: number;
    appliedCount: number;
    pageCount: number;
  } | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const clearOutput = useCallback(() => {
    setResultInfo(null);
    setProgressText(null);
    setDownloadUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  const runScan = useCallback(
    (
      textItems: ExtractedTextItem[],
      patternIds: AutoRedactPatternId[],
      query: string,
      isRegex: boolean,
      caseSensitive: boolean
    ) => {
      const scan = detectPiiMatchesInTextItems(textItems, {
        enabledPatternIds: patternIds,
        customQuery: query,
        customIsRegex: isRegex,
        customCaseSensitive: caseSensitive,
      });
      if (scan.error) {
        setPatternError(scan.error);
        setMatches([]);
        setHasScanned(true);
        return;
      }
      setPatternError(null);
      setMatches(scan.matches);
      setHasScanned(true);
    },
    []
  );

  const loadPdfFile = useCallback(
    async (file: File) => {
      setErrorMessage(null);
      setPatternError(null);
      clearOutput();

      const basicCheck = validateAutoRedactPdfInput(file.name, file.size);
      if (!basicCheck.valid) {
        setErrorMessage(basicCheck.error || 'Please choose a valid PDF under 50 MB.');
        return;
      }

      setIsLoadingFile(true);
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const headerCheck = validateAutoRedactPdfInput(file.name, bytes.byteLength, bytes.slice(0, 8));
        if (!headerCheck.valid) {
          setErrorMessage(headerCheck.error || 'Invalid PDF file signature.');
          return;
        }

        const proxy = await loadPdfJsDocument(bytes);
        const pageCount = proxy.numPages;
        const textItems = await extractPdfTextItems(proxy);
        await (proxy as { destroy?: () => Promise<void> }).destroy?.();

        const loaded: LoadedAutoRedactPdf = {
          fileName: file.name,
          sizeBytes: bytes.byteLength,
          pageCount,
          bytes,
          textItems,
        };
        setSourcePdf(loaded);
        runScan(textItems, enabledPatterns, customQuery, customIsRegex, customCaseSensitive);
      } catch {
        setErrorMessage(
          'Unable to extract text from this PDF in browser memory. Confirm the file is not encrypted or damaged.'
        );
      } finally {
        setIsLoadingFile(false);
      }
    },
    [clearOutput, customCaseSensitive, customIsRegex, customQuery, enabledPatterns, runScan]
  );

  const handleTogglePattern = (id: AutoRedactPatternId) => {
    clearOutput();
    const next = enabledPatterns.includes(id)
      ? enabledPatterns.filter((p) => p !== id)
      : [...enabledPatterns, id];
    setEnabledPatterns(next);
    if (sourcePdf) {
      runScan(sourcePdf.textItems, next, customQuery, customIsRegex, customCaseSensitive);
    }
  };

  const handleRescan = () => {
    if (!sourcePdf) return;
    clearOutput();
    runScan(sourcePdf.textItems, enabledPatterns, customQuery, customIsRegex, customCaseSensitive);
  };

  const handleToggleMatch = (id: string) => {
    clearOutput();
    setMatches((prev) =>
      prev.map((match) =>
        match.id === id
          ? { ...match, enabled: !match.enabled, box: { ...match.box, enabled: !match.enabled } }
          : match
      )
    );
  };

  const handleSetAllMatches = (enabled: boolean) => {
    clearOutput();
    setMatches((prev) =>
      prev.map((match) => ({ ...match, enabled, box: { ...match.box, enabled } }))
    );
  };

  const handleBurnInRedactions = async () => {
    if (!sourcePdf || isRedacting) return;
    const approvedBoxes = matches.filter((m) => m.enabled).map((m) => m.box);
    if (approvedBoxes.length === 0) {
      setErrorMessage('Select at least one detected item to permanently burn in.');
      return;
    }

    setErrorMessage(null);
    clearOutput();
    setIsRedacting(true);
    setProgressText(`Burning in page 1 of ${sourcePdf.pageCount} at 300 DPI...`);

    try {
      const output = await exportPermanentlyRedactedPdf(
        sourcePdf.bytes,
        approvedBoxes,
        (currentPage, totalPages) => {
          setProgressText(`Burning in page ${currentPage} of ${totalPages} at 300 DPI...`);
        },
        { dpi: 300, fillColor: '#000000', codeLabel: 'None' }
      );

      const outputFileName = buildAutoRedactedFileName(sourcePdf.fileName);
      const blob = new Blob([output.bytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
      setResultInfo({
        fileName: outputFileName,
        sizeBytes: output.bytes.byteLength,
        appliedCount: output.appliedCount,
        pageCount: output.pageCount,
      });

      onAppendAuditLog({
        operation: 'Permanent Redaction',
        fileName: outputFileName,
        pageCount: output.pageCount,
        redactionCount: output.appliedCount,
        summary: `Regex auto-redacted ${output.appliedCount} approved match${
          output.appliedCount === 1 ? '' : 'es'
        } across ${output.pageCount} page(s) via 300-DPI raster burn-in.`,
        metadataStripped: true,
        executionMode: 'Zero-Upload Browser (WASM)',
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to burn in redactions in browser memory. Try a smaller file.'
      );
    } finally {
      setIsRedacting(false);
      setProgressText(null);
    }
  };

  const handleReset = () => {
    clearOutput();
    setSourcePdf(null);
    setMatches([]);
    setHasScanned(false);
    setErrorMessage(null);
    setPatternError(null);
  };

  const groupedPages = useMemo(() => groupMatchesByPage(matches), [matches]);
  const summary = useMemo(() => summarizeMatchCounts(matches), [matches]);

  return (
    <section
      aria-label="Regex Pattern Auto-Redaction"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12"
    >
      <ToolBreadcrumbs route="/auto-redact-pii" onNavigate={onNavigateToRoute} />

      <div className="mt-5 mb-7 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 mb-2">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Local Browser RAM · Zero Server Uploads · 300-DPI Burn-In</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          Regex Pattern Auto-Redaction
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
          Scan legal PDFs in local browser memory for Social Security numbers, phone numbers, email
          addresses, dates, card numbers, or custom regex terms. Review every match to drop false
          positives, then permanently flatten approved items at 300 DPI via{' '}
          <code className="font-mono text-zinc-800 text-[13px]">pdfjs-dist</code> and{' '}
          <code className="font-mono text-zinc-800 text-[13px]">pdf-lib</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload + Patterns + Review */}
        <div className="lg:col-span-8 space-y-5">
          {/* Upload Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void loadPdfFile(file);
              }}
              className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50'
                  : 'border-zinc-200 bg-zinc-50/40 hover:border-zinc-300'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void loadPdfFile(file);
                  e.target.value = '';
                }}
                className="sr-only"
                aria-label="Upload PDF to auto-redact"
              />

              {sourcePdf ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-zinc-900 text-white flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 truncate">
                        {sourcePdf.fileName}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-600 tabular-nums">
                        {sourcePdf.pageCount} page{sourcePdf.pageCount === 1 ? '' : 's'} ·{' '}
                        {formatFileSizeMb(sourcePdf.sizeBytes)} · {sourcePdf.textItems.length} text
                        tokens indexed locally
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
                    >
                      Replace PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:text-zinc-900 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-2">
                  <div className="mx-auto w-11 h-11 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center mb-3">
                    <Upload className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-zinc-900">
                    {isLoadingFile
                      ? 'Scanning PDF text locally...'
                      : 'Drop a legal PDF here to scan for PII'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    PDF files up to 50 MB · Processed locally in browser RAM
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

          {/* Pattern Presets Card */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-3">
                Pattern Detection Presets
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AUTO_REDACT_PATTERN_PRESETS.map((preset) => {
                  const checked = enabledPatterns.includes(preset.id);
                  return (
                    <label
                      key={preset.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        checked
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-zinc-200 bg-white hover:border-zinc-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleTogglePattern(preset.id)}
                        className="mt-0.5 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-zinc-900">
                          {preset.label}
                        </span>
                        <span className="block mt-0.5 text-[11px] font-mono text-zinc-500 truncate">
                          {preset.example}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Custom Keyword or Regex */}
            <div className="pt-4 border-t border-zinc-100 space-y-2.5">
              <label
                htmlFor="custom-redact-query"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Custom Keyword or Regex Pattern
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="custom-redact-query"
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder={customIsRegex ? 'e.g. ACME-\\d{4,6}' : 'e.g. Confidential Client Name'}
                  className="flex-1 rounded-lg border border-zinc-200 px-3 py-2 text-xs text-zinc-900 font-mono placeholder:font-sans placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={handleRescan}
                  disabled={!sourcePdf}
                  className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Scan Matches
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-600">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customIsRegex}
                    onChange={(e) => setCustomIsRegex(e.target.checked)}
                    className="rounded border-zinc-300 text-blue-600"
                  />
                  <span>Treat as Regex</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customCaseSensitive}
                    onChange={(e) => setCustomCaseSensitive(e.target.checked)}
                    className="rounded border-zinc-300 text-blue-600"
                  />
                  <span>Case-sensitive</span>
                </label>
              </div>
              {patternError && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {patternError}
                </p>
              )}
            </div>
          </div>

          {/* Review & Approval Step */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Review Detected Matches ({summary.approved} of {summary.total} approved)
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Uncheck any false positives before permanent 300-DPI burn-in.
                </p>
              </div>
              {matches.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSetAllMatches(true)}
                    className="px-2.5 py-1 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetAllMatches(false)}
                    className="px-2.5 py-1 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {!sourcePdf ? (
              <p className="text-xs text-zinc-500 py-4 border-t border-zinc-100">
                Upload a PDF to extract searchable text items and inspect detected matches grouped by
                page.
              </p>
            ) : hasScanned && groupedPages.length === 0 ? (
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600">
                {sourcePdf.textItems.length === 0
                  ? 'No embedded text layer was found (this may be an image-only scan). Run OCR first or use the manual Permanent Redaction tool (/redact-pdf).'
                  : 'No matches found for the selected patterns. Adjust your checkboxes or enter a custom keyword/regex.'}
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1 border-t border-zinc-100 pt-3">
                {groupedPages.map(({ page, matches: pageMatches }) => (
                  <div key={page} className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                      Page {page} · {pageMatches.length} match{pageMatches.length === 1 ? '' : 'es'}
                    </p>
                    <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                      {pageMatches.map((match) => (
                        <li
                          key={match.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 bg-white hover:bg-zinc-50/70"
                        >
                          <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={match.enabled}
                              onChange={() => handleToggleMatch(match.id)}
                              className="rounded border-zinc-300 text-blue-600 shrink-0"
                            />
                            <span className="text-xs font-mono text-zinc-900 truncate">
                              {match.matchedText}
                            </span>
                          </label>
                          <span className="text-[11px] text-zinc-500 shrink-0">
                            {match.patternLabel}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleBurnInRedactions()}
              disabled={!sourcePdf || summary.approved === 0 || isRedacting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <ScanSearch className="w-4 h-4" aria-hidden="true" />
              <span>
                {isRedacting
                  ? progressText || 'Burning in redactions...'
                  : `Permanently Redact ${summary.approved} Approved Item${
                      summary.approved === 1 ? '' : 's'
                    } (300 DPI)`}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Output Card + FAQs */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h2 className="text-sm font-semibold text-zinc-900">Redaction Output</h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                300-DPI Flat
              </span>
            </div>

            {resultInfo ? (
              <div className="pt-4 space-y-4">
                <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Permanently scrubbed <strong>{resultInfo.appliedCount}</strong> item
                    {resultInfo.appliedCount === 1 ? '' : 's'} across {resultInfo.pageCount} page
                    {resultInfo.pageCount === 1 ? '' : 's'} ({formatFileSizeMb(resultInfo.sizeBytes)}).
                  </span>
                </div>

                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    download={resultInfo.fileName}
                    title={`Download ${resultInfo.fileName}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Auto-Redacted PDF</span>
                  </a>
                )}

                <p className="text-[11px] text-zinc-500 font-mono truncate text-center" title={resultInfo.fileName}>
                  {resultInfo.fileName}
                </p>

                <div className="pt-3 border-t border-zinc-100 grid grid-cols-1 gap-2">
                  <a
                    href="/redact-pdf"
                    title="Permanent PDF Redaction Tool"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/redact-pdf');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>Manual Box Redaction</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href="/compress-pdf-efiling"
                    title="PDF Compressor for Court E-Filing"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/compress-pdf-efiling');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>Compress for E-Filing</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="pt-4 space-y-3 text-xs text-zinc-600 leading-relaxed">
                <p>
                  Every approved redaction is burned directly into a flattened 300-DPI page image so
                  underlying text cannot be selected, copied, or searched in Acrobat or opposing
                  counsel software.
                </p>
                <div className="pt-3 border-t border-zinc-100 flex flex-wrap gap-x-4 gap-y-1.5">
                  <a
                    href="/redact-pdf"
                    title="Permanent PDF Redaction Tool"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/redact-pdf');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-blue-700 underline underline-offset-2"
                  >
                    Manual Redaction
                  </a>
                  <a
                    href="/sanitize-pdf-metadata"
                    title="Sanitize PDF Metadata"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateToRoute('/sanitize-pdf-metadata');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-blue-700 underline underline-offset-2"
                  >
                    Strip Metadata
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* 3 Concise FAQs */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-zinc-900 mb-3">Frequently Asked Questions</h2>
            <div className="divide-y divide-zinc-100">
              {AUTO_REDACT_PII_FAQS.map((faq) => (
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
