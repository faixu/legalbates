import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Download,
  FileBadge,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import type { BatesCtaSummary } from '../utils/legalWorkflows';

export interface BatesBatchRangeRow {
  fileName: string;
  pageCount: number;
  firstStamp: string;
  lastStamp: string;
}

interface BatesCtaDifferentiatorBarProps {
  summary: BatesCtaSummary;
  batchRanges: BatesBatchRangeRow[];
  activeDocIndex: number;
  hasActiveDoc: boolean;
  isProcessing: boolean;
  isDemoActive: boolean;
  onRunBatchDemo: () => Promise<void> | void;
  onSelectBatchDoc: (index: number) => void;
  onRunSearchabilityCheck: () => Promise<void> | void;
  onExportBatchWithCertificate: () => Promise<void> | void;
  onDownloadCertificateOnly: () => Promise<void> | void;
}

export const BatesCtaDifferentiatorBar: React.FC<BatesCtaDifferentiatorBarProps> = ({
  summary,
  batchRanges,
  activeDocIndex,
  hasActiveDoc,
  isProcessing,
  isDemoActive,
  onRunBatchDemo,
  onSelectBatchDoc,
  onRunSearchabilityCheck,
  onExportBatchWithCertificate,
  onDownloadCertificateOnly,
}) => {
  const [demoExpanded, setDemoExpanded] = useState<boolean>(false);

  const showWalkthrough = demoExpanded || isDemoActive;

  return (
    <div
      data-testid="bates-cta-differentiator"
      className="border-t border-zinc-200 bg-zinc-50/70 px-5 pt-3.5 pb-3 space-y-2.5 text-xs"
    >
      {/* Top Differentiator Row + Short Demo Trigger */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-zinc-900 tracking-tight">
          Batch, Verification &amp; Certificate
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isProcessing}
            data-testid="run-bates-batch-demo-btn"
            onClick={async () => {
              setDemoExpanded(true);
              await onRunBatchDemo();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap disabled:opacity-60"
          >
            <Play className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{isDemoActive ? 'Reload 3-PDF Demo' : 'Run 3-PDF Batch Demo'}</span>
          </button>
          <button
            type="button"
            onClick={() => setDemoExpanded((prev) => !prev)}
            aria-expanded={showWalkthrough}
            aria-label="Toggle short batch demo details"
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-zinc-600 hover:text-zinc-900 whitespace-nowrap"
          >
            <span>{showWalkthrough ? 'Hide' : 'Demo'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showWalkthrough ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Hairline 3-Row Differentiator Proof Strip (No nested cards, no pills) */}
      <dl className="divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <dt className="inline-flex items-center gap-1.5 font-medium text-zinc-700 shrink-0">
            <Layers className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
            <span>Batch queue</span>
          </dt>
          <dd className="font-mono text-[11px] text-zinc-900 tabular-nums truncate text-right">
            {summary.hasBatch
              ? `${summary.fileCount} PDFs · ${summary.sequenceSpanLabel}`
              : summary.fileCount === 1
                ? `1 PDF · ${summary.sequenceSpanLabel}`
                : 'Continuous across multi-PDF sets'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <dt className="inline-flex items-center gap-1.5 font-medium text-zinc-700 shrink-0">
            {summary.verificationState === 'verified' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
            )}
            <span>Verification</span>
          </dt>
          <dd className="flex items-center gap-2 min-w-0 justify-end">
            <span
              data-testid="cta-verification-status"
              className={`text-[11px] truncate font-mono tabular-nums ${
                summary.verificationState === 'verified'
                  ? 'text-emerald-800 font-semibold'
                  : 'text-zinc-700'
              }`}
            >
              {summary.verificationSummary}
            </span>
            {hasActiveDoc && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onRunSearchabilityCheck()}
                className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline shrink-0 whitespace-nowrap"
              >
                Verify now
              </button>
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <dt className="inline-flex items-center gap-1.5 font-medium text-zinc-700 shrink-0">
            <FileBadge className="w-3.5 h-3.5 text-zinc-600" aria-hidden="true" />
            <span>Certificate</span>
          </dt>
          <dd className="flex items-center gap-2 min-w-0 justify-end">
            <span className="text-[11px] text-zinc-700 truncate font-mono tabular-nums">
              {summary.hasBatch
                ? `Ready (${summary.fileCount} PDFs · ${summary.totalPages}p)`
                : 'Chain-of-Custody log PDF'}
            </span>
            {summary.hasBatch && (
              <button
                type="button"
                disabled={isProcessing}
                data-testid="cta-download-certificate-btn"
                onClick={() => onDownloadCertificateOnly()}
                className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline shrink-0 whitespace-nowrap"
              >
                Certificate PDF
              </button>
            )}
          </dd>
        </div>
      </dl>

      {/* Interactive Short Demo Walkthrough Panel (Zero nested cards) */}
      {showWalkthrough && (
        <div
          data-testid="bates-short-demo-panel"
          className="pt-1 space-y-2 text-[11px] text-zinc-700"
        >
          <div className="flex items-center justify-between gap-2 text-zinc-600">
            <span className="font-medium text-zinc-900">
              3-Step Demo: Queue &rarr; Verify Text &amp; XMP &rarr; Certificate
            </span>
            <span className="font-mono tabular-nums text-zinc-600">
              {summary.metadataGuardLabel}
            </span>
          </div>

          {batchRanges.length > 0 ? (
            <div className="divide-y divide-zinc-200 border border-zinc-200 bg-white">
              {batchRanges.map((row, idx) => {
                const isSelected = idx === activeDocIndex;
                return (
                  <button
                    key={row.fileName}
                    type="button"
                    onClick={() => onSelectBatchDoc(idx)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50/70 text-zinc-950 font-semibold'
                        : 'hover:bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    <span className="truncate">
                      {idx + 1}. {row.fileName}
                    </span>
                    <span className="font-mono tabular-nums shrink-0 text-zinc-900">
                      {row.firstStamp}&ndash;{row.lastStamp} ({row.pageCount}p)
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-zinc-600 leading-relaxed">
              Click <strong className="text-zinc-900">Run 3-PDF Batch Demo</strong> to queue three
              discovery files (<span className="font-mono">DEF-000001</span> to{' '}
              <span className="font-mono">DEF-000009</span>), run post-stamp text searchability &amp;
              XMP scrub verification, and generate a downloadable Chain-of-Custody Certificate PDF.
            </p>
          )}

          {summary.hasBatch && (
            <button
              type="button"
              disabled={isProcessing}
              data-testid="cta-export-batch-certificate-btn"
              onClick={() => onExportBatchWithCertificate()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 bg-white hover:bg-blue-50/60 border border-blue-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                Export All {summary.fileCount} Batch PDFs + Chain-of-Custody Certificate
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
