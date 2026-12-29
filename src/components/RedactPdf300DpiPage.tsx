/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Modular /redact-pdf-300dpi route component (Nordic Editorial light mode).
 * Renders the tool launch shell above the fold (connected to LegalBates's live
 * local browser-RAM redaction engine) plus the complete 600–800 word editorial
 * section and matching FAQPage JSON-LD schema below the fold.
 */

import React from 'react';
import { ArrowRight, Lock, Scan, ShieldCheck } from 'lucide-react';
import { ToolBreadcrumbs } from './InternalLinkingSection';
import { ToolEditorialSection } from './ToolEditorialSection';

interface RedactPdf300DpiPageProps {
  onNavigateToRoute: (route: string) => void;
  toolSlot?: React.ReactNode;
  emitFaqSchema?: boolean;
}

export const RedactPdf300DpiPage: React.FC<RedactPdf300DpiPageProps> = ({
  onNavigateToRoute,
  toolSlot,
  emitFaqSchema = true,
}) => {
  const handleScrollOrOpen = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div data-testid="redact-pdf-300dpi-page" className="space-y-8">
      <ToolBreadcrumbs route="/redact-pdf-300dpi" onNavigate={onNavigateToRoute} />

      {/* Above-the-Fold Hero & Tool Shell */}
      <section className="max-w-5xl mx-auto bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-700">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>300-DPI Raster Burn-In · Local Browser RAM · Up to 50 MB</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A] leading-tight">
            Permanent 300-DPI PDF Redaction in Your Browser
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            Flatten marked pages onto an offscreen HTML5 Canvas at 300 DPI and rebuild a clean PDF via pdf-lib so underlying text layers cannot be copied, searched, or extracted—with zero uploads and no signup.
          </p>
        </div>

        {toolSlot ? (
          <div className="pt-2">{toolSlot}</div>
        ) : (
          <div className="bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <Scan className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <span>300-DPI Client-Side Redaction Workspace</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Launch the interactive redaction canvas to mark SSNs, medical record numbers, bank details, or handwritten signatures and burn solid #000000 pixels directly into your PDF locally.
              </p>
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-800 font-medium pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Files remain inside local browser memory (no server uploads, no OCR).</span>
              </div>
            </div>
            <a
              href="/redact-pdf"
              title="Open 300-DPI PDF Redaction Workspace"
              onClick={(e) => handleScrollOrOpen(e, '/redact-pdf')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open 300-DPI Redactor</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </section>

      {/* Full 600–800 Word Editorial Section + FAQPage JSON-LD Schema */}
      <ToolEditorialSection
        route="/redact-pdf-300dpi"
        onNavigateToRoute={onNavigateToRoute}
        emitFaqSchema={emitFaqSchema}
      />
    </div>
  );
};
