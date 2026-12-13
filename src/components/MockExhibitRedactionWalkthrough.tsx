import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  EyeOff,
  FileWarning,
  PenTool,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';
import { generateMockCourtExhibitPdf } from '../utils/seoSamplePdfs';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface MockExhibitRedactionWalkthroughProps {
  onNavigateToRoute: (route: string) => void;
  onLoadMockExhibitInRedactor?: (bytes: Uint8Array, fileName: string) => Promise<void> | void;
}

type WalkthroughStepId = 'step-1-scan' | 'step-2-signature' | 'step-3-inspect';

function triggerPdfDownload(bytes: Uint8Array, fileName: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const MockExhibitRedactionWalkthrough: React.FC<MockExhibitRedactionWalkthroughProps> = ({
  onNavigateToRoute,
  onLoadMockExhibitInRedactor,
}) => {
  const [activeStep, setActiveStep] = useState<WalkthroughStepId>('step-1-scan');
  const [isLoadingExhibit, setIsLoadingExhibit] = useState<boolean>(false);

  const handleDownloadMockExhibit = async () => {
    setIsLoadingExhibit(true);
    try {
      const bytes = await generateMockCourtExhibitPdf();
      triggerPdfDownload(bytes, 'Exhibit-C-Wire-Authorization.pdf');
    } finally {
      setIsLoadingExhibit(false);
    }
  };

  const handleOpenInRedactor = async () => {
    setIsLoadingExhibit(true);
    try {
      const bytes = await generateMockCourtExhibitPdf();
      if (onLoadMockExhibitInRedactor) {
        await onLoadMockExhibitInRedactor(bytes, 'Exhibit-C-Wire-Authorization.pdf');
      } else {
        onNavigateToRoute('/redact-pdf');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setIsLoadingExhibit(false);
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
      data-testid="mock-exhibit-redaction-walkthrough"
      aria-label="Mock Court Exhibit Redaction Walkthrough and Export Inspection"
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* 1. Downloadable Mock Court Exhibit Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              2-Page Mock Court Exhibit · Digital Account Text + Scanned Signature
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-1">
              Practice Redacting Exhibit-C-Wire-Authorization.pdf Locally
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 max-w-2xl leading-relaxed">
              Designed to mirror real litigation exhibits without needing Adobe Acrobat Pro: Page 1
              repeats financial account number <code className="font-mono text-[#0F172A]">4829-7710-3391</code>{' '}
              three times in searchable text, while Page 2 contains a scanned handwritten signature image.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isLoadingExhibit}
              onClick={handleDownloadMockExhibit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-900 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>Download Mock Exhibit PDF</span>
            </button>
            <button
              type="button"
              disabled={isLoadingExhibit}
              onClick={handleOpenInRedactor}
              data-testid="load-mock-exhibit-redactor-btn"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Mock Exhibit in Redactor</span>
            </button>
          </div>
        </div>

        {/* Interactive 3-Step Walkthrough Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              {
                id: 'step-1-scan',
                icon: ScanSearch,
                title: '1. Find Repeated Account Numbers',
                sub: 'Page 1 · Financial auto-scan (3 hits)',
              },
              {
                id: 'step-2-signature',
                icon: PenTool,
                title: '2. Box Over Scanned Signature',
                sub: 'Page 2 · Manual blackout rectangle',
              },
              {
                id: 'step-3-inspect',
                icon: ShieldCheck,
                title: '3. Inspect Export & Text Loss',
                sub: 'Ctrl+A / Ctrl+F + Page text status',
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeStep === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStep(tab.id)}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  isActive
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-300' : 'text-[#2563EB]'}`}
                    aria-hidden="true"
                  />
                  <span>{tab.title}</span>
                </div>
                <div
                  className={`text-[11px] mt-1 ${isActive ? 'text-slate-300' : 'text-[#475569]'}`}
                >
                  {tab.sub}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step View */}
        {activeStep === 'step-1-scan' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-6 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 font-mono text-xs space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Page 1 Canvas · Financial Auto-Scan Active
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2 text-[#0F172A]">
                <div className="text-[11px] font-semibold">
                  1. ORIGINATING OPERATING ACCOUNT (FRCP 5.2)
                </div>
                <div>
                  Primary Treasury{' '}
                  <span className="bg-amber-200/80 border border-amber-500 px-1 rounded-xs font-bold">
                    Account Number: 4829-7710-3391
                  </span>
                </div>
                <div>
                  Tranche A debited from{' '}
                  <span className="bg-amber-200/80 border border-amber-500 px-1 rounded-xs font-bold">
                    Account No. 4829-7710-3391
                  </span>
                </div>
                <div>
                  Tranche B debited from{' '}
                  <span className="bg-amber-200/80 border border-amber-500 px-1 rounded-xs font-bold">
                    Account No. 4829-7710-3391
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-emerald-800 font-semibold">
                Staged Automatically: 3/3 occurrences matched across Page 1
              </div>
            </div>

            <div className="md:col-span-6 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  Why Pattern Scan + Review Beats Manual Find-and-Blackout
                </h3>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  Under{' '}
                  <a
                    href="https://www.uscourts.gov/rules-policies/current-rules-practice-procedure/federal-rules-civil-procedure"
                    title="U.S. Courts Federal Rules of Civil Procedure (FRCP Rule 5.2)"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#2563EB] underline underline-offset-2"
                  >
                    FRCP Rule 5.2
                  </a>
                  , only the last four digits of a financial account number may
                  remain unsealed. Selecting{' '}
                  <strong className="text-[#0F172A]">Financial (Account, ABA, SWIFT, IBAN)</strong>{' '}
                  scans every line on Page 1 and stages all three repeated instances of{' '}
                  <code className="font-mono text-[#0F172A]">4829-7710-3391</code> together so you
                  never miss a ledger repeat down the page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStep('step-2-signature')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline self-start"
              >
                <span>Next: Step 2 — Draw Manual Box Over Scanned Signature</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeStep === 'step-2-signature' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-6 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 font-mono text-xs space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                Page 2 Canvas · Embedded Raster PNG Signature
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-3">
                <div className="text-[11px] font-semibold text-[#0F172A]">
                  AUTHORIZED SIGNATORY ATTESTATION (PAGE 2)
                </div>
                <div className="relative h-20 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center">
                  <svg viewBox="0 0 220 64" className="w-48 h-12" aria-hidden="true">
                    <path
                      d="M16 42 C36 14, 52 54, 72 28 C88 12, 108 50, 134 26 C152 14, 174 44, 202 30"
                      fill="none"
                      stroke="#12265C"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <line x1="12" y1="52" x2="208" y2="52" stroke="#94A3B8" strokeWidth="1" />
                  </svg>
                  <div className="absolute inset-2 bg-zinc-950/85 border-2 border-[#2563EB] rounded flex items-center justify-center text-[11px] text-white font-bold">
                    Manual Blackout Box (Canvas Drag)
                  </div>
                </div>
                <div className="text-[11px] text-[#475569]">
                  Zero text operators inside raster PNG — regex scan cannot see ink pixels.
                </div>
              </div>
            </div>

            <div className="md:col-span-6 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                  Why Scanned Handwritten Signatures Require a Manual Redaction Box
                </h3>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  On Page 2 of <code className="font-mono text-[#0F172A]">Exhibit-C-Wire-Authorization.pdf</code>,
                  the executive signature is an embedded raster PNG image containing ink pixels and
                  zero Unicode characters. Text pattern scans automatically ignore images—so you
                  switch to Page 2 and drag a manual blackout box completely over the signature block
                  and its baseline before clicking{' '}
                  <strong className="text-[#0F172A]">Burn-In Redactions &amp; Download PDF</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStep('step-3-inspect')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline self-start"
              >
                <span>Next: Step 3 — Inspect Export &amp; Which Pages Lose Searchable Text</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeStep === 'step-3-inspect' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>4-Point Post-Export Inspection Protocol</span>
                </div>
                <ol className="space-y-1.5 text-xs text-[#0F172A] list-decimal list-inside leading-relaxed">
                  <li>
                    <strong>Press Ctrl+A &rarr; Ctrl+C:</strong> Confirm zero text can be selected
                    or pasted from the burned-in areas into a blank text editor.
                  </li>
                  <li>
                    <strong>Run Ctrl+F &quot;4829-7710-3391&quot;:</strong> Verify 0 search matches
                    across the entire downloaded PDF.
                  </li>
                  <li>
                    <strong>Open Properties (Ctrl+D):</strong> Confirm /Author, /Creator, and XMP
                    /Metadata report clean blank values.
                  </li>
                  <li>
                    <strong>Attempt Selection Over Signature:</strong> Confirm the black rectangle
                    cannot be dragged away or deleted in a PDF viewer.
                  </li>
                </ol>
              </div>

              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                  <FileWarning className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>Which Pages Lose Searchable Text?</span>
                </div>
                <p className="text-xs text-[#0F172A] leading-relaxed">
                  When you export <code className="font-mono">Exhibit-C-Wire-Authorization.pdf</code>{' '}
                  through the permanent redactor, LegalBates rasterizes <strong>every page in the exported file</strong>{' '}
                  at 300 DPI so zero hidden text streams survive anywhere:
                </p>
                <ul className="space-y-1 text-xs text-[#0F172A]">
                  <li>
                    &bull; <strong>Page 1 &amp; Page 2:</strong> Both become clean, non-searchable
                    300-DPI bitmap pages inside the downloaded PDF.
                  </li>
                  <li>
                    &bull; <strong>How to preserve searchability on unredacted exhibits:</strong> Split
                    out clean pages first with{' '}
                    <a
                      href="/split-discovery-pdf"
                      title={getDescriptiveLinkTitle('/split-discovery-pdf')}
                      onClick={(e) => handleNav(e, '/split-discovery-pdf')}
                      className="font-semibold text-[#2563EB] underline"
                    >
                      Split Discovery PDF
                    </a>
                    , burn in only the sensitive pages in{' '}
                    <a
                      href="/redact-pdf"
                      title={getDescriptiveLinkTitle('/redact-pdf')}
                      onClick={(e) => handleNav(e, '/redact-pdf')}
                      className="font-semibold text-[#2563EB] underline"
                    >
                      Redact PDF
                    </a>
                    , then recombine via{' '}
                    <a
                      href="/merge-court-exhibits"
                      title={getDescriptiveLinkTitle('/merge-court-exhibits')}
                      onClick={(e) => handleNav(e, '/merge-court-exhibits')}
                      className="font-semibold text-[#2563EB] underline"
                    >
                      Merge Court Exhibits
                    </a>
                    .
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-start gap-2.5 text-xs text-[#475569]">
              <AlertTriangle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You do not need an Adobe Acrobat Pro license to redact PDFs safely. LegalBates
                performs full pixel-level burn-in and metadata purging locally in your browser with
                zero server uploads.
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
