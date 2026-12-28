/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side Bates Production Log CSV Exporter workspace for /bates-production-log.
 * Reads page counts locally via pdf-lib and detects optional existing Bates stamps via pdfjs-dist.
 */

import React, { useCallback, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  FileSpreadsheet,
  Lock,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CONFIDENTIALITY_OPTIONS,
  buildBatesProductionLogCsv,
  buildProductionLogFileName,
  calculateSequentialBatesRows,
  detectExistingBatesRangeForPdf,
  type ConfidentialityDesignation,
  type ProductionLogRow,
  type ProductionLogSourceFile,
} from '../utils/batesProductionLog';
import { MAX_PDF_FILE_SIZE_BYTES, type AuditLogEntry } from '../utils/legalWorkflows';
import { formatFileSizeMb } from '../utils/compressPdfEfiling';
import { ToolBreadcrumbs } from './InternalLinkingSection';

interface BatesProductionLogWorkspaceProps {
  onAppendAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  onNavigateToRoute: (route: string) => void;
}

export const BATES_PRODUCTION_LOG_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Does the exported CSV open cleanly in Microsoft Excel?',
    answer:
      'Yes. The CSV uses RFC-4180 quoting, CRLF line endings, and a UTF-8 Byte Order Mark (BOM) so Excel preserves legal filenames, quotes, commas, and notes without garbled characters.',
  },
  {
    question: 'Can it read Bates numbers from already-stamped PDFs?',
    answer:
      'Yes. When Auto-detect existing Bates stamps is enabled, LegalBates scans the first and last page of each uploaded PDF locally via pdfjs-dist and populates Start/End Bates automatically when recognized.',
  },
  {
    question: 'Is there a file size cap or server upload for my production set?',
    answer:
      'No files are uploaded. You can drop multiple PDFs up to 50 MB total inside local browser RAM to extract page counts, adjust confidentiality designations inline, and export your dated CSV log.',
  },
];

export const BatesProductionLogWorkspace: React.FC<BatesProductionLogWorkspaceProps> = ({
  onAppendAuditLog,
  onNavigateToRoute,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFiles, setSourceFiles] = useState<ProductionLogSourceFile[]>([]);
  const [rows, setRows] = useState<ProductionLogRow[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [prefix, setPrefix] = useState('PROD-');
  const [startNumber, setStartNumber] = useState(1);
  const [padding, setPadding] = useState(6);
  const [autoDetectExisting, setAutoDetectExisting] = useState(true);

  const totalBytes = sourceFiles.reduce((sum, f) => sum + f.sizeBytes, 0);
  const totalPages = rows.reduce((sum, r) => sum + (Number(r.pageCount) || 0), 0);

  const rebuildRows = useCallback(
    (
      nextFiles: ProductionLogSourceFile[],
      nextPrefix: string,
      nextStart: number,
      nextPadding: number,
      useDetected: boolean
    ) => {
      setRows(
        calculateSequentialBatesRows(
          nextFiles,
          { prefix: nextPrefix, startNumber: nextStart, padding: nextPadding },
          useDetected
        )
      );
    },
    []
  );

  const handleFilesAdded = useCallback(
    async (fileList: FileList | File[]) => {
      setErrorMessage(null);
      const incoming = Array.from(fileList).filter((f) => f.name.toLowerCase().endsWith('.pdf'));
      if (incoming.length === 0) {
        setErrorMessage('Please select one or more valid .pdf files.');
        return;
      }

      const incomingBytes = incoming.reduce((sum, f) => sum + f.size, 0);
      if (totalBytes + incomingBytes > MAX_PDF_FILE_SIZE_BYTES) {
        setErrorMessage('Total production set exceeds the 50 MB local browser memory limit.');
        return;
      }

      setIsReading(true);
      try {
        const { PDFDocument } = await import('pdf-lib');
        const additions: ProductionLogSourceFile[] = [];

        for (const file of incoming) {
          const buf = await file.arrayBuffer();
          const bytes = new Uint8Array(buf);
          const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const pageCount = doc.getPageCount();

          let detectedStartBates: string | undefined;
          let detectedEndBates: string | undefined;
          try {
            const detected = await detectExistingBatesRangeForPdf(bytes);
            detectedStartBates = detected.startBates;
            detectedEndBates = detected.endBates;
          } catch {
            // Fall back cleanly to sequential numbering when text extraction is unavailable
          }

          additions.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            fileName: file.name,
            pageCount,
            sizeBytes: bytes.byteLength,
            detectedStartBates,
            detectedEndBates,
          });
        }

        const nextFiles = [...sourceFiles, ...additions];
        setSourceFiles(nextFiles);
        rebuildRows(nextFiles, prefix, startNumber, padding, autoDetectExisting);
      } catch {
        setErrorMessage(
          'One or more PDFs could not be read locally. Verify files are not corrupted.'
        );
      } finally {
        setIsReading(false);
      }
    },
    [autoDetectExisting, padding, prefix, rebuildRows, sourceFiles, startNumber, totalBytes]
  );

  const handleRemoveFile = (id: string) => {
    const nextFiles = sourceFiles.filter((f) => f.id !== id);
    setSourceFiles(nextFiles);
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleUpdateRow = <K extends keyof ProductionLogRow>(
    id: string,
    key: K,
    value: ProductionLogRow[K]
  ) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    const csv = buildBatesProductionLogCsv(rows);
    const fileName = buildProductionLogFileName();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    onAppendAuditLog({
      operation: 'PDF Utility',
      fileName,
      pageCount: totalPages,
      summary: `Exported Bates production log CSV for ${rows.length} document(s) totaling ${totalPages} page(s).`,
      batesRange:
        rows.length > 0 ? `${rows[0].startBates} – ${rows[rows.length - 1].endBates}` : undefined,
      metadataStripped: true,
      executionMode: 'Zero-Upload Browser (WASM)',
    });
  };

  const handleReset = () => {
    setSourceFiles([]);
    setRows([]);
    setErrorMessage(null);
  };

  return (
    <section
      aria-label="Bates Production Log CSV Exporter"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12"
    >
      <ToolBreadcrumbs route="/bates-production-log" onNavigate={onNavigateToRoute} />

      <div className="mt-5 mb-7 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 mb-2">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Local Browser RAM · Zero Server Uploads · Excel-Ready UTF-8 CSV</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          Bates Production Log CSV Exporter
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
          Drop multiple stamped or unstamped discovery PDFs to build an editable Bates production
          index with exact page counts, sequential or auto-detected Bates ranges, confidentiality
          designations, and notes. Everything runs locally via{' '}
          <code className="font-mono text-zinc-800 text-[13px]">pdf-lib</code> and{' '}
          <code className="font-mono text-zinc-800 text-[13px]">pdfjs-dist</code> with zero server
          uploads.
        </p>
      </div>

      <div className="space-y-5">
        {/* Upload & Sequence Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs flex flex-col justify-center">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) void handleFilesAdded(e.dataTransfer.files);
              }}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50'
                  : 'border-zinc-200 bg-zinc-50/40 hover:border-zinc-300'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  if (e.target.files?.length) void handleFilesAdded(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
                aria-label="Upload multiple PDFs for Bates production log"
              />
              <div className="mx-auto w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center mb-2.5">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-zinc-900">
                {isReading
                  ? 'Reading PDF page counts & Bates stamps...'
                  : 'Drop multiple discovery PDFs here'}
              </p>
              <p className="mt-1 text-xs text-zinc-500 tabular-nums">
                Up to 50 MB total · {sourceFiles.length} file{sourceFiles.length === 1 ? '' : 's'}{' '}
                loaded{totalBytes > 0 ? ` (${formatFileSizeMb(totalBytes)})` : ''}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isReading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add PDF Files</span>
                </button>
                {sourceFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear Set</span>
                  </button>
                )}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Bates Sequence Configuration
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="bpl-prefix" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Prefix
                </label>
                <input
                  id="bpl-prefix"
                  type="text"
                  value={prefix}
                  onChange={(e) => {
                    const next = e.target.value;
                    setPrefix(next);
                    rebuildRows(sourceFiles, next, startNumber, padding, autoDetectExisting);
                  }}
                  className="w-full rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-mono text-zinc-900"
                />
              </div>
              <div>
                <label htmlFor="bpl-start" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Start #
                </label>
                <input
                  id="bpl-start"
                  type="number"
                  min={0}
                  value={startNumber}
                  onChange={(e) => {
                    const next = Math.max(0, Number(e.target.value) || 0);
                    setStartNumber(next);
                    rebuildRows(sourceFiles, prefix, next, padding, autoDetectExisting);
                  }}
                  className="w-full rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-mono tabular-nums text-zinc-900"
                />
              </div>
              <div>
                <label htmlFor="bpl-pad" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Padding
                </label>
                <select
                  id="bpl-pad"
                  value={padding}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setPadding(next);
                    rebuildRows(sourceFiles, prefix, startNumber, next, autoDetectExisting);
                  }}
                  className="w-full rounded-lg border border-zinc-200 px-2 py-1.5 text-xs font-mono text-zinc-900 bg-white"
                >
                  {[3, 4, 5, 6, 7, 8].map((digits) => (
                    <option key={digits} value={digits}>
                      {digits} digits
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-200 bg-zinc-50/50 cursor-pointer">
              <input
                type="checkbox"
                checked={autoDetectExisting}
                onChange={(e) => {
                  const next = e.target.checked;
                  setAutoDetectExisting(next);
                  rebuildRows(sourceFiles, prefix, startNumber, padding, next);
                }}
                className="mt-0.5 rounded border-zinc-300 text-blue-600"
              />
              <span className="text-xs text-zinc-700">
                <strong className="font-semibold text-zinc-900 block">
                  Auto-detect existing Bates stamps
                </strong>
                Scan first &amp; last page text via pdfjs-dist when present; otherwise sequence
                automatically.
              </span>
            </label>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={rows.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export {buildProductionLogFileName()}</span>
            </button>
          </div>
        </div>

        {/* Editable Table */}
        <div className="bg-white border border-zinc-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-100 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 inline-flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-700" aria-hidden="true" />
              Production Log Table
            </h2>
            <span className="text-xs text-zinc-500 tabular-nums">
              {rows.length} document{rows.length === 1 ? '' : 's'} · {totalPages} total page
              {totalPages === 1 ? '' : 's'}
            </span>
          </div>

          {rows.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              Drop PDF files above to populate editable rows for Doc ID, Filename, Start/End Bates,
              Page Count, Confidentiality Designation, and Notes.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-zinc-50 border-b border-zinc-200 text-[11px] uppercase tracking-wider text-zinc-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Doc ID</th>
                    <th className="py-2.5 px-3 font-semibold">Filename</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Start Bates</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">End Bates</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">Pages</th>
                    <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Confidentiality</th>
                    <th className="py-2.5 px-3 font-semibold">Notes</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {rows.map((row) => (
                    <tr key={row.id} className="hover:bg-zinc-50/50">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.docId}
                          aria-label={`Doc ID for ${row.fileName}`}
                          onChange={(e) => handleUpdateRow(row.id, 'docId', e.target.value)}
                          className="w-24 rounded border border-zinc-200 px-2 py-1 font-mono text-[11px] text-zinc-900"
                        />
                      </td>
                      <td className="py-2 px-3 max-w-[200px] truncate font-medium text-zinc-900" title={row.fileName}>
                        {row.fileName}
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.startBates}
                          aria-label={`Start Bates for ${row.fileName}`}
                          onChange={(e) => handleUpdateRow(row.id, 'startBates', e.target.value)}
                          className="w-32 rounded border border-zinc-200 px-2 py-1 font-mono text-[11px] text-zinc-900"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.endBates}
                          aria-label={`End Bates for ${row.fileName}`}
                          onChange={(e) => handleUpdateRow(row.id, 'endBates', e.target.value)}
                          className="w-32 rounded border border-zinc-200 px-2 py-1 font-mono text-[11px] text-zinc-900"
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums text-zinc-700">
                        {row.pageCount}
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={row.confidentiality}
                          aria-label={`Confidentiality for ${row.fileName}`}
                          onChange={(e) =>
                            handleUpdateRow(
                              row.id,
                              'confidentiality',
                              e.target.value as ConfidentialityDesignation
                            )
                          }
                          className="rounded border border-zinc-200 px-2 py-1 text-[11px] bg-white text-zinc-900"
                        >
                          {CONFIDENTIALITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.notes}
                          aria-label={`Notes for ${row.fileName}`}
                          placeholder="Add notes..."
                          onChange={(e) => handleUpdateRow(row.id, 'notes', e.target.value)}
                          className="w-40 rounded border border-zinc-200 px-2 py-1 text-[11px] text-zinc-900"
                        />
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(row.id)}
                          aria-label={`Remove ${row.fileName}`}
                          className="p-1 text-zinc-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom row: Quick Next Step + 3 Concise FAQs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-zinc-900 mb-3">Frequently Asked Questions</h2>
            <div className="divide-y divide-zinc-100">
              {BATES_PRODUCTION_LOG_FAQS.map((faq) => (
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

          <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-2.5">
            <h2 className="text-sm font-semibold text-zinc-900">Related Workflows</h2>
            <a
              href="/bates-numbering"
              title="Free Bates Numbering Tool"
              onClick={(e) => {
                e.preventDefault();
                onNavigateToRoute('/bates-numbering');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:text-blue-700"
            >
              <span>Bates Numbering Studio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href="/split-discovery-pdf"
              title="Split Discovery PDF"
              onClick={(e) => {
                e.preventDefault();
                onNavigateToRoute('/split-discovery-pdf');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50/50 text-xs font-medium text-zinc-800 hover:border-blue-300 hover:text-blue-700"
            >
              <span>Split Discovery PDF</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
