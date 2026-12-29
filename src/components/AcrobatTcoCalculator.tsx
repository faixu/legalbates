/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive 3-Year TCO Calculator (LegalBates vs. user-entered annual desktop PDF seat cost).
 * Exports a summary PDF locally inside browser RAM via dynamic import('pdf-lib').
 */

import React, { useMemo, useState } from 'react';
import { Calculator, Download, RotateCcw } from 'lucide-react';
import { clampSeatCount, formatUsd } from '../utils/tcoCalculator';

export const AcrobatTcoCalculator: React.FC = () => {
  const [seats, setSeats] = useState<number>(5);
  const [annualCostPerSeatUsd, setAnnualCostPerSeatUsd] = useState<number>(0);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const tco = useMemo(() => {
    const safeSeats = clampSeatCount(seats);
    const safeAnnual = Number.isFinite(annualCostPerSeatUsd)
      ? Math.max(0, Math.min(10000, annualCostPerSeatUsd))
      : 0;
    const year1Usd = safeSeats * safeAnnual;
    const threeYearUsd = year1Usd * 3;
    return {
      seats: safeSeats,
      annualCostPerSeatUsd: safeAnnual,
      competitorYear1Usd: year1Usd,
      competitorThreeYearUsd: threeYearUsd,
    };
  }, [seats, annualCostPerSeatUsd]);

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

      drawLine('LegalBates 3-Year Total Cost of Ownership (TCO) Estimate', 16, true);
      drawLine(`Prepared locally in browser RAM on ${new Date().toISOString().slice(0, 10)}`, 10, false, rgb(0.28, 0.33, 0.41));
      y -= 8;
      drawLine(`User-Entered Annual Per-Seat License Cost: ${formatUsd(tco.annualCostPerSeatUsd)} / seat / year`, 11);
      drawLine(`Licensed Team Size: ${tco.seats} ${tco.seats === 1 ? 'seat' : 'seats'}`, 11);
      drawLine(`Estimated Year 1 Spend: ${formatUsd(tco.competitorYear1Usd)} / year`, 11);
      drawLine(`Estimated 3-Year Spend: ${formatUsd(tco.competitorThreeYearUsd)}`, 11);
      drawLine('LegalBates Current Cost: $0.00 (browser-based, no uploads)', 11, true, rgb(0.02, 0.47, 0.34));
      drawLine(`Estimated 3-Year Difference: ${formatUsd(tco.competitorThreeYearUsd)}`, 13, true, rgb(0.11, 0.31, 0.85));
      y -= 10;
      drawLine('Included Client-Side Capabilities:', 11, true);
      drawLine('- Continuous sequential Bates numbering (3-8 digits, white backing, PDF logs)', 10);
      drawLine('- Permanent 300-DPI HTML5 Canvas raster redaction', 10);
      drawLine('- Document Info, XMP XML, and /PieceInfo metadata removal', 10);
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
            <span>Interactive 3-Year Cost Estimator</span>
          </div>
          <h2 id="tco-calculator-heading" className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
            3-Year TCO Calculator: LegalBates vs. Your Desktop PDF Quote
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Enter your actual annual per-seat desktop PDF license quote to estimate 36-month team spend against LegalBates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSeats(5);
            setAnnualCostPerSeatUsd(0);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:border-slate-900 hover:text-slate-900 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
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
            <label htmlFor="tco-annual-price" className="block text-xs font-semibold text-[#0F172A]">
              Your Annual Per-Seat License Cost (USD / seat / year)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-[#475569]">$</span>
              <input
                id="tco-annual-price"
                type="number"
                min={0}
                max={10000}
                step={0.01}
                value={annualCostPerSeatUsd === 0 ? '' : annualCostPerSeatUsd}
                placeholder="Enter your quote (e.g. 180)"
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  setAnnualCostPerSeatUsd(raw === '' ? 0 : Math.max(0, parseFloat(raw) || 0));
                }}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-slate-200 font-mono text-sm tabular-nums text-[#0F172A]"
              />
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Vendor pricing varies by region, volume discount, and renewal term. Check your vendor’s current pricing page and enter your exact quote above.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-lg bg-white border border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Year 1 Estimate
              </div>
              <div className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1">
                {formatUsd(tco.competitorYear1Usd)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-white border border-slate-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                3-Year Estimate
              </div>
              <div
                data-testid="tco-competitor-3yr"
                className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1"
              >
                {formatUsd(tco.competitorThreeYearUsd)}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                3-Year Difference
              </div>
              <div
                data-testid="tco-net-savings"
                className="font-mono text-lg font-bold text-[#047857] tabular-nums mt-1"
              >
                {formatUsd(tco.competitorThreeYearUsd)}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-200">
            <div className="text-xs text-[#475569]">
              <strong className="text-[#0F172A]">LegalBates: $0 currently</strong> (browser-based Bates stamping, 300-DPI redaction, exhibit stickers &amp; XMP removal).
            </div>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isExporting ? 'Generating PDF…' : 'Export 3-Year Estimate PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
