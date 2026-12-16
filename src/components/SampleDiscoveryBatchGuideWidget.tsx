import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileArchive,
  FileSpreadsheet,
  Layers,
  MoveUpRight,
} from 'lucide-react';
import {
  computeSupplementalRangeLog,
  generateDefDiscoverySampleBatch,
  generateDefDiscoverySampleBatchZip,
  type DefSampleBatchItem,
} from '../utils/seoSamplePdfs';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface SampleDiscoveryBatchGuideWidgetProps {
  onNavigateToRoute: (route: string) => void;
  onLoadSampleBatchInWorkspace?: (batch: DefSampleBatchItem[]) => Promise<void> | void;
}

type FooterPlacementOption =
  | 'bottom-right-blocked'
  | 'top-right-36pt'
  | 'top-left-36pt'
  | 'normalized-bottom';

const STATIC_BATCH_PREVIEW = [
  {
    id: 'def-batch-01',
    fileName: 'DEF-01-Initial-Disclosures.pdf',
    title: 'Defendant Rule 26(a)(1) Initial Disclosures',
    pageCount: 3,
    note: 'Vector text pleading — zero footer obstruction',
  },
  {
    id: 'def-batch-02',
    fileName: 'DEF-02-Custodian-Emails.pdf',
    title: 'Custodian Email Production Set',
    pageCount: 4,
    note: 'Continuous sequence resumes at DEF-000004 automatically',
  },
  {
    id: 'def-batch-03',
    fileName: 'DEF-03-Executed-Addendum.pdf',
    title: 'Executed Service Addendum (Scanned Footer Page 2)',
    pageCount: 2,
    note: 'Page 2 contains a dark scanned fax footer blocking bottom-right',
  },
];

function triggerBytesDownload(bytes: Uint8Array, fileName: string, mimeType: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const SampleDiscoveryBatchGuideWidget: React.FC<SampleDiscoveryBatchGuideWidgetProps> = ({
  onNavigateToRoute,
  onLoadSampleBatchInWorkspace,
}) => {
  const [placement, setPlacement] = useState<FooterPlacementOption>('top-right-36pt');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const rangeLog = useMemo(
    () =>
      computeSupplementalRangeLog(
        STATIC_BATCH_PREVIEW.map((item) => ({
          fileName: item.fileName,
          title: item.title,
          pageCount: item.pageCount,
        })),
        { prefix: 'DEF-', suffix: '', startNumber: 1, padding: 6 }
      ),
    []
  );

  const handleDownloadSingleSample = async (index: number) => {
    setIsGenerating(true);
    setStatusNotice(null);
    try {
      const batch = await generateDefDiscoverySampleBatch();
      const target = batch[index];
      if (target) {
        triggerBytesDownload(target.bytes, target.fileName, 'application/pdf');
        setStatusNotice(`Downloaded "${target.fileName}" (${target.pageCount} pages) locally.`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadZipBatch = async () => {
    setIsGenerating(true);
    setStatusNotice(null);
    try {
      const bundle = await generateDefDiscoverySampleBatchZip();
      triggerBytesDownload(bundle.zipBytes, bundle.fileName, 'application/zip');
      setStatusNotice(
        `Downloaded "${bundle.fileName}" with all 3 PDFs + DEF-Volume1-Range-Log.csv.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenBatchInWorkspace = async () => {
    setIsGenerating(true);
    setStatusNotice(null);
    try {
      const batch = await generateDefDiscoverySampleBatch();
      if (onLoadSampleBatchInWorkspace) {
        await onLoadSampleBatchInWorkspace(batch);
      } else {
        onNavigateToRoute('/bates-numbering');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      data-testid="sample-discovery-batch-guide-widget"
      aria-label="Downloadable DEF- Sample Discovery Batch, Footer Obstruction Simulator, and Range Log"
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* 1. Downloadable 3-PDF Sample Batch Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Hands-On Practice Kit · Volume 1 (DEF-000001 to DEF-000009)
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-1">
              Download the 3-PDF Sample Discovery Batch (DEF- Numbering)
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 max-w-2xl leading-relaxed">
              Test continuous Bates stamping across three realistic litigation files — including a
              scanned fax footer obstruction on Page 2 of File 3 — directly in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleDownloadZipBatch}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-900 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <FileArchive className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <span>Download 3-PDF Batch (.zip)</span>
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleOpenBatchInWorkspace}
              data-testid="load-def-batch-workspace-btn"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Load 3-PDF Batch in Bates Workspace</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STATIC_BATCH_PREVIEW.map((item, idx) => {
            const logRow = rangeLog.entries[idx];
            return (
              <div
                key={item.id}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#2563EB] font-semibold">
                    <span>File 0{idx + 1} · {item.pageCount} pages</span>
                    <span className="tabular-nums">
                      {logRow.firstStamp} → {logRow.lastStamp}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0F172A] break-all">{item.fileName}</div>
                  <p className="text-xs text-[#475569] leading-relaxed">{item.note}</p>
                </div>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleDownloadSingleSample(idx)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download {item.fileName}</span>
                </button>
              </div>
            );
          })}
        </div>

        {statusNotice && (
          <div
            role="status"
            className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{statusNotice}</span>
          </div>
        )}
      </div>

      {/* 2. Interactive Scanned Footer Relocation Simulator */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Handling Scanned Exhibits &amp; Fax Footers
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
            Where to Move the Stamp When a Scanned Footer Blocks Placement
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            In <code className="font-mono text-[#0F172A]">DEF-03-Executed-Addendum.pdf</code> (Page 2),
            a dark fax transmission banner sits in the bottom-right corner. Toggle each placement
            option below to see how paralegals relocate <code className="font-mono text-[#2563EB]">DEF-000009</code> cleanly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'bottom-right-blocked', label: 'Bottom-Right (Blocked by Fax Footer)' },
              { id: 'top-right-36pt', label: 'Move to Top-Right 36pt (Recommended)' },
              { id: 'top-left-36pt', label: 'Move to Top-Left 36pt' },
              { id: 'normalized-bottom', label: 'Normalize Margins + Bottom-Right' },
            ] as Array<{ id: FooterPlacementOption; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPlacement(opt.id)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                placement === opt.id
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-[#F8FAFC] text-[#0F172A] border-slate-200 hover:border-slate-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Simulated Letter Page Preview */}
          <div className="md:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 flex flex-col justify-between min-h-[260px] relative">
            {/* Top Margin Stamp Zones */}
            <div className="flex items-center justify-between gap-2 min-h-[24px]">
              {placement === 'top-left-36pt' ? (
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-900">
                  DEF-000009
                </span>
              ) : (
                <span className="text-[10px] font-mono text-slate-400">36pt top-left margin</span>
              )}

              {placement === 'top-right-36pt' ? (
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-900">
                  DEF-000009
                </span>
              ) : (
                <span className="text-[10px] font-mono text-slate-400">36pt top-right margin</span>
              )}
            </div>

            {/* Simulated Scanned Body Content */}
            <div className="my-5 space-y-2 border-y border-dashed border-slate-200 py-4">
              <div className="text-xs font-bold text-[#0F172A]">
                EXECUTED SERVICE ADDENDUM · PAGE 2 OF 2
              </div>
              <div className="h-2 w-4/5 bg-slate-200 rounded" />
              <div className="h-2 w-11/12 bg-slate-200 rounded" />
              <div className="h-2 w-3/4 bg-slate-200 rounded" />
              <div className="text-[11px] text-slate-500 pt-1">
                [Signed execution copy — scanned fax transmission]
              </div>
            </div>

            {/* Bottom Margin Zone with Scanned Fax Footer */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-slate-400">bottom-left</span>
                <div className="relative bg-slate-900 text-slate-100 font-mono text-[10px] px-2.5 py-1.5 rounded">
                  <span>SCAN FAX FOOTER · REC&apos;D 02/19/26 P.02</span>
                  {placement === 'bottom-right-blocked' && (
                    <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white font-bold rounded-xs">
                      DEF-000009 COLLISION
                    </span>
                  )}
                </div>
              </div>
              {placement === 'normalized-bottom' && (
                <div className="pt-1.5 border-t border-dashed border-emerald-300 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-800">
                    +36pt Normalized Margin Buffer Added
                  </span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-emerald-900">
                    DEF-000009
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Placement Rule Explanation */}
          <div className="md:col-span-6 rounded-xl bg-[#F8FAFC] border border-slate-200 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                {placement === 'bottom-right-blocked' ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-red-600" aria-hidden="true" />
                    <span className="text-red-700">Collision Risk: Unreadable Stamp</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Clear Margin: Court-Compliant Placement</span>
                  </>
                )}
              </div>

              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                {placement === 'bottom-right-blocked' &&
                  'Default Bottom-Right Collides with Dark Fax Footer'}
                {placement === 'top-right-36pt' &&
                  'First Choice: Relocate Stamp to Top-Right (36pt Safe Margin)'}
                {placement === 'top-left-36pt' &&
                  'Alternative: Relocate to Top-Left (When Court Stamps Top-Right)'}
                {placement === 'normalized-bottom' &&
                  'When All Footers Are Crowded: Normalize Page Margins First'}
              </h3>

              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {placement === 'bottom-right-blocked' &&
                  'Stamping dark text over an existing fax timestamp or scanned bottom border makes DEF-000009 illegible during deposition citations and violates local formatting clarity expectations.'}
                {placement === 'top-right-36pt' &&
                  'Keeping the same continuous DEF-000009 number while shifting position to Top-Right at 36pt preserves sequence continuity across the batch and avoids overwriting any bottom scan artifacts.'}
                {placement === 'top-left-36pt' &&
                  'If CM/ECF or a clerk stamp occupies the top-right header AND a fax footer blocks the bottom-right, Top-Left at 36pt keeps DEF-000009 clear while keeping your prefix uniform.'}
                {placement === 'normalized-bottom' &&
                  'Expand scanned exhibit canvas borders outward onto standardized US Letter padding so the bottom-right Bates slot sits cleanly beneath the original fax footer without shrinking page text.'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <a
                href="/normalize-pdf-margins"
                title={getDescriptiveLinkTitle('/normalize-pdf-margins')}
                onClick={(e) => handleNav(e, '/normalize-pdf-margins')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                <MoveUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open PDF Margin Normalizer</span>
              </a>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <a
                href="/bates-numbering"
                title="Free Bates Numbering Tool"
                onClick={(e) => handleNav(e, '/bates-numbering')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-[#2563EB]"
              >
                <span>Open Bates Numbering Tool</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Discovery Range Log & Next Supplemental Starting Number */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Production Index &amp; Chain-of-Custody Log</span>
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-1">
              Sample Discovery Range Log &amp; Supplemental Starting Number
            </h2>
          </div>
          <div
            data-testid="supplemental-next-bates-badge"
            className="px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-right shrink-0"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1E40AF]">
              Next Starting Number (Vol. 2 Supplemental)
            </div>
            <div className="font-mono text-base font-bold text-[#0F172A] tabular-nums">
              {rangeLog.nextSupplementalStamp}{' '}
              <span className="text-xs font-medium text-[#475569]">
                (Start Integer: {rangeLog.nextStartNumber})
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-[#0F172A]">
                <th scope="col" className="px-4 py-3 font-semibold">Order</th>
                <th scope="col" className="px-4 py-3 font-semibold">File Name</th>
                <th scope="col" className="px-4 py-3 font-semibold">Pages</th>
                <th scope="col" className="px-4 py-3 font-semibold">First Bates</th>
                <th scope="col" className="px-4 py-3 font-semibold">Last Bates</th>
                <th scope="col" className="px-4 py-3 font-semibold">Placement Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rangeLog.entries.map((entry, idx) => (
                <tr key={entry.fileName} className="bg-white">
                  <td className="px-4 py-3 font-mono text-xs text-[#475569] tabular-nums">
                    0{entry.documentIndex}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#0F172A]">{entry.fileName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#0F172A] tabular-nums">
                    {entry.pageCount}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                    {entry.firstStamp}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
                    {entry.lastStamp}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {idx === 2
                      ? 'Top-Right 36pt recommended (avoids fax footer)'
                      : 'Bottom-Right or Top-Right 36pt clear'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">
          Log every Volume 1 production range in your index before closing the matter folder. Because
          Volume 1 closes on <code className="font-mono text-[#0F172A]">DEF-000009</code>, set{' '}
          <strong className="text-[#0F172A]">Start Number = {rangeLog.nextStartNumber}</strong>{' '}
          when stamping your supplemental production so Volume 2 begins seamlessly at{' '}
          <code className="font-mono font-semibold text-[#2563EB]">{rangeLog.nextSupplementalStamp}</code>{' '}
          with zero duplicates or gaps.
        </p>
      </div>
    </section>
  );
};
