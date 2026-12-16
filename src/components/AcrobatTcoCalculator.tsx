/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive 3-Year TCO Calculator (LegalBates $0 vs. Adobe Acrobat Pro ~$720/3yr per seat).
 * Exports a summary PDF locally inside browser RAM via dynamic import('pdf-lib').
 */

import React, { useMemo, useState } from 'react';
import { Calculator, Download, RotateCcw } from 'lucide-react';
import {
  ACROBAT_PLAN_SPECS,
  calculateThreeYearTco,
  clampSeatCount,
  formatUsd,
  type AcrobatPlanTier,
} from '../utils/tcoCalculator';

export const AcrobatTcoCalculator: React.FC = () => {
  const [seats, setSeats] = useState<number>(5);
  const [planTier, setPlanTier] = useState<AcrobatPlanTier>('pro');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const tco = useMemo(() => calculateThreeYearTco(seats, planTier), [seats, planTier]);

  const handleExportPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const page = doc.addPage([612, 792]);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const regular = await doc.embedFont(StandardFonts.Helvetica);

      let y = 736;
      const drawLine = (text: string, size: number, isBold = false, color = rgb(0.06, 0.09, 0.16)) => {
        page.drawText(text, {
          x: 52,
          y,
          size,
          font: isBold ? bold : regular,
          color,
        });
        y -= size + 10;
      };

      drawLine('LegalBates 3-Year Total Cost of Ownership (TCO) Summary', 16, true);
      drawLine(`Prepared locally in browser RAM on ${new Date().toISOString().slice(0, 10)}`, 10, false, rgb(0.28, 0.33, 0.41));
      y -= 8;
      drawLine(`Selected Comparison Tier: ${tco.plan.label}`, 12, true);
      drawLine(`Licensed Team Size: ${tco.seats} ${tco.seats === 1 ? 'seat' : 'seats'}`, 11);
      drawLine(`Annual Adobe Cost (${formatUsd(tco.plan.annualPerSeatUsd)}/seat/yr): ${formatUsd(tco.competitorYear1Usd)} / year`, 11);
      drawLine(`3-Year Adobe Spend (Exact): ${formatUsd(tco.competitorThreeYearExactUsd)} (~${formatUsd(tco.competitorThreeYearRoundedUsd)} rounded)`, 11);
      drawLine('3-Year LegalBates Spend: $0.00 (Free Forever, Zero Uploads)', 11, true, rgb(0.02, 0.47, 0.34));
      drawLine(`Net 3-Year Software Savings: ${formatUsd(tco.threeYearSavingsUsd)}`, 13, true, rgb(0.11, 0.31, 0.85));
      y -= 10;
      drawLine('Included Zero-Upload Client-Side Capabilities:', 11, true);
      drawLine('- Continuous sequential Bates numbering (3-8 digits, white backing, PDF logs)', 10);
      drawLine('- Permanent 300-DPI HTML5 Canvas raster redaction (FRCP 5.2 & HIPAA)', 10);
      drawLine('- Forensic Document Info, XMP XML, and /PieceInfo metadata sanitization', 10);
      drawLine('- Court exhibit stickers (Plaintiff/Defendant/Joint/Court) and slip-sheets', 10);

      const bytes = await doc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `legalbates-3yr-tco-${tco.seats}-seats.pdf`;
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
      data-testid="acrobat-tco-calculator"
      aria-labelledby="tco-calculator-heading"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>Interactive 3-Year Cost Benchmark</span>
          </div>
          <h2 id="tco-calculator-heading" className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
            3-Year TCO Calculator: LegalBates ($0) vs. Adobe Acrobat (~$720 / Seat)
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Estimate 36-month licensing spend for attorneys, paralegals, and support staff compared against LegalBates browser-RAM workflows.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSeats(5);
            setPlanTier('pro');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset 5 Seats</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tco-seat-range" className="text-xs font-semibold text-[#0F172A]">
                Number of Legal Team Seats
              </label>
              <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">
                {tco.seats} {tco.seats === 1 ? 'Seat' : 'Seats'}
              </span>
            </div>
            <input
              id="tco-seat-range"
              type="range"
              min={1}
              max={100}
              value={tco.seats}
              onChange={(e) => setSeats(clampSeatCount(Number(e.target.value)))}
              className="w-full accent-[#1D4ED8] cursor-pointer"
            />
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor="tco-seat-input" className="text-xs text-[#475569]">
                Exact seats:
              </label>
              <input
                id="tco-seat-input"
                type="number"
                min={1}
                max={250}
                value={tco.seats}
                onChange={(e) => setSeats(clampSeatCount(parseInt(e.target.value || '1', 10)))}
                className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 font-mono text-sm tabular-nums text-[#0F172A]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#0F172A]">
              Adobe Subscription Tier
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['pro', 'standard'] as AcrobatPlanTier[]).map((tier) => {
                const spec = ACROBAT_PLAN_SPECS[tier];
                const active = planTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setPlanTier(tier)}
                    className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F172A] border-[#0F172A] text-white'
                        : 'bg-[#F8FAFC] border-slate-200 text-[#0F172A] hover:border-[#1D4ED8]'
                    }`}
                  >
                    <div className="text-xs font-semibold">
                      {tier === 'pro' ? 'Acrobat Pro ($239.88/yr)' : 'Acrobat Standard ($155.88/yr)'}
                    </div>
                    <div
                      className={`text-[11px] mt-0.5 leading-snug ${
                        active ? 'text-slate-300' : 'text-[#475569]'
                      }`}
                    >
                      ~{formatUsd(spec.threeYearRoundedUsd)} / 3yr per seat
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">{tco.plan.notes}</p>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-white border border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Year 1 Adobe Spend
              </div>
              <div className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1">
                {formatUsd(tco.competitorYear1Usd)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                3-Year Adobe Spend
              </div>
              <div
                data-testid="tco-competitor-3yr"
                className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1"
              >
                {formatUsd(tco.competitorThreeYearExactUsd)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                3-Year Net Savings
              </div>
              <div
                data-testid="tco-net-savings"
                className="font-mono text-lg font-bold text-[#047857] tabular-nums mt-1"
              >
                {formatUsd(tco.threeYearSavingsUsd)}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-200">
            <div className="text-xs text-[#475569]">
              <strong className="text-[#0F172A]">LegalBates 3-Year Cost: $0</strong> (includes Bates stamping, 300-DPI redaction, exhibit stickers &amp; XMP scrubbing).
            </div>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Generating PDF…' : 'Export 3-Year TCO Summary PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
