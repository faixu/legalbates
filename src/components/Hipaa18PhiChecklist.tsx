/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive HIPAA Safe Harbor 18-PHI Identifiers Checklist (45 CFR § 164.514(b)(2)).
 * Includes printable/downloadable verification PDF export via dynamic import('pdf-lib').
 */

import React, { useMemo, useState } from 'react';
import { CheckSquare, Download, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  HIPAA_SAFE_HARBOR_18_IDENTIFIERS,
  summarizeHipaaChecklist,
} from '../data/hipaa18Phi';

export const Hipaa18PhiChecklist: React.FC = () => {
  const [checkedNumbers, setCheckedNumbers] = useState<number[]>([1, 3, 10, 12]);
  const [chartReference, setChartReference] = useState<string>('Exhibit-MED-001');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const summary = useMemo(() => summarizeHipaaChecklist(checkedNumbers), [checkedNumbers]);

  const toggleItem = (num: number) => {
    setCheckedNumbers((prev) =>
      prev.includes(num) ? prev.filter((item) => item !== num) : [...prev, num]
    );
  };

  const handleSelectAll = () => {
    setCheckedNumbers(HIPAA_SAFE_HARBOR_18_IDENTIFIERS.map((item) => item.number));
  };

  const handleReset = () => {
    setCheckedNumbers([]);
  };

  const handleExportPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const page = doc.addPage([612, 792]);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const regular = await doc.embedFont(StandardFonts.Helvetica);

      let y = 744;
      const draw = (text: string, size: number, isBold = false, color = rgb(0.06, 0.09, 0.16)) => {
        page.drawText(text, {
          x: 48,
          y,
          size,
          font: isBold ? bold : regular,
          color,
        });
        y -= size + 7;
      };

      draw('HIPAA Safe Harbor 18-PHI De-Identification Verification Checklist', 14, true);
      draw(
        `Reference: ${(chartReference || 'Untitled Record').slice(0, 60)} | Verified: ${summary.checkedCount}/18 (${summary.percentComplete}%) | Date: ${new Date().toISOString().slice(0, 10)}`,
        9.5,
        false,
        rgb(0.28, 0.33, 0.41)
      );
      y -= 6;

      for (const item of HIPAA_SAFE_HARBOR_18_IDENTIFIERS) {
        const isChecked = checkedNumbers.includes(item.number);
        const statusMark = isChecked ? '[X]' : '[ ]';
        draw(
          `${statusMark} ${String(item.number).padStart(2, '0')}. ${item.label} — ${item.examples}`,
          9,
          isChecked,
          isChecked ? rgb(0.02, 0.47, 0.34) : rgb(0.2, 0.25, 0.33)
        );
      }

      y -= 8;
      draw(
        'Generated 100% locally in browser RAM by LegalBates. Verify redacted PDFs with Ctrl+A & Ctrl+F before release.',
        8.5,
        false,
        rgb(0.28, 0.33, 0.41)
      );

      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hipaa-18-phi-checklist-${summary.checkedCount}of18.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section
      data-testid="hipaa-18-phi-checklist"
      aria-labelledby="hipaa-18-phi-heading"
      className="mt-10 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#047857]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>45 CFR § 164.514(b)(2) · Pre-Release QA Gate</span>
          </div>
          <h2 id="hipaa-18-phi-heading" className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
            Interactive HIPAA Safe Harbor 18-PHI Identifiers Checklist
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed">
            Audit your redacted medical chart against all 18 Safe Harbor identifiers—including handwritten margins and patient face photos that regex cannot detect—then export a signed QA verification PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSelectAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] hover:border-[#047857] cursor-pointer"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
            <span>Mark All 18</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:border-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Progress & Chart Reference Bar */}
      <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span data-testid="hipaa-checklist-progress" className="text-[#0F172A]">
              {summary.checkedCount} of {summary.totalCount} Safe Harbor Identifiers Verified
            </span>
            <span className="font-mono text-[#047857] tabular-nums">{summary.percentComplete}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#047857] transition-all duration-200"
              style={{ width: `${summary.percentComplete}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="hipaa-chart-ref" className="text-xs font-semibold text-[#0F172A]">
            Record ID:
          </label>
          <input
            id="hipaa-chart-ref"
            type="text"
            value={chartReference}
            onChange={(e) => setChartReference(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-mono text-xs text-[#0F172A] w-44"
          />
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isExporting ? 'Exporting PDF…' : 'Download Checklist PDF'}</span>
          </button>
        </div>
      </div>

      {/* 18-Identifier Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {HIPAA_SAFE_HARBOR_18_IDENTIFIERS.map((item) => {
          const checked = checkedNumbers.includes(item.number);
          return (
            <label
              key={item.number}
              className={`flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
                checked
                  ? 'bg-emerald-50/50 border-emerald-200'
                  : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleItem(item.number)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#047857] focus:ring-[#047857]"
              />
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500 tabular-nums">
                    #{String(item.number).padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                    {item.label}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#1D4ED8]">
                    {item.autoDetected ? 'Auto-Scan + Visual' : 'Manual Box Required'}
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-snug">{item.examples}</p>
              </div>
            </label>
          );
        })}
      </div>
    </section>
  );
};
