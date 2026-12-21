import React from 'react';
import { ArrowRight, ChevronDown, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { LEGAL_MEGA_MENU_COLUMNS } from '../data/legalToolsMenu';
import { renderMegaMenuIcon } from './LegalHeader';
import { AppRatingSection } from './AppRatingSection';
import { BrowserRamTrustSection } from './BrowserRamTrustSection';
import { HOME_TOP_5_EXPANDED_FAQS } from '../data/geoAeoContent';
import type { AppRatingSummary, StarRating } from '../utils/appRatings';

interface NordicEditorialHomeSectionsProps {
  onNavigateToRoute: (route: string) => void;
  ratingSummary: AppRatingSummary;
  userRatingVote: StarRating | null;
  isSubmittingRating: boolean;
  ratingError: string | null;
  onSubmitRating: (stars: StarRating) => void;
}

const PROCESSING_STEPS = [
  {
    number: '01',
    title: 'Continuous Batch & Local RAM Execution',
    icon: Cpu,
    body: 'Queue single exhibits or multi-PDF discovery batches directly in browser RAM via pdf-lib. Continuous cross-file Bates sequencing and Chain-of-Custody Production Certificates run 100% locally.',
  },
  {
    number: '02',
    title: '300-DPI Burn-In Redaction',
    icon: Layers,
    body: 'Permanent redaction flattens each page onto an HTML5 Canvas at up to 600 DPI and burns opaque rectangles into pixels so underlying text cannot be copied or searched.',
  },
  {
    number: '03',
    title: 'Post-Export Verification & Zero Uploads',
    icon: ShieldCheck,
    body: 'Built-in checks verify searchable text preservation after Bates stamping and confirm /Author and XMP metadata scrubbing—all strictly free and offline with zero server uploads.',
  },
] as const;

const HOME_FAQS = HOME_TOP_5_EXPANDED_FAQS;

export const NordicEditorialHomeSections: React.FC<NordicEditorialHomeSectionsProps> = ({
  onNavigateToRoute,
  ratingSummary,
  userRatingVote,
  isSubmittingRating,
  ratingError,
  onSubmitRating,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-16">
      {/* Flagship Workflow Spotlight — /bates-numbering */}
      <section
        aria-labelledby="flagship-bates-heading"
        data-testid="home-bates-spotlight"
        className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-2xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700">
              Flagship Discovery Workflow · 100% Local Browser RAM
            </p>
            <h2
              id="flagship-bates-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950"
            >
              Sequential Bates Numbering for Discovery &amp; Court Exhibits
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-2xl">
              Apply custom party prefixes, confidentiality suffixes, zero-padded sequential numbers, and 32pt safe-margin stamps across single PDFs or multi-file discovery batches—with zero server uploads, no watermarks, and an automatic Chain-of-Custody range log.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="/bates-numbering"
                title="Open Free Bates Numbering Tool"
                onClick={(e) => handleLinkClick(e, '/bates-numbering')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Open Bates Numbering Tool</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="/guides/how-to-add-bates-numbers-to-pdf"
                title="How to Add Bates Numbers to a PDF"
                onClick={(e) => handleLinkClick(e, '/guides/how-to-add-bates-numbers-to-pdf')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 hover:border-blue-600 hover:text-blue-700 text-zinc-800 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Step-by-Step How-To</span>
              </a>
              <a
                href="/guides/bates-number-examples"
                title="Bates Numbering Examples and Format Previewer"
                onClick={(e) => handleLinkClick(e, '/guides/bates-number-examples')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline px-2 py-2"
              >
                <span>Bates Format Examples →</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-zinc-50 border border-zinc-200 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                Common Bates Format Examples
              </span>
              <span className="font-mono text-[11px] text-zinc-500">32pt safe margin</span>
            </div>
            <ul className="space-y-2 text-xs">
              {[
                { label: 'Plaintiff Discovery', sample: 'PLTF-000001' },
                { label: 'Defendant Production', sample: 'DEF-001201' },
                { label: 'Protective Order', sample: 'ACME-000001-CONFIDENTIAL' },
                { label: 'Court Motion Exhibit', sample: 'EXH-A-0001' },
              ].map((ex) => (
                <li
                  key={ex.sample}
                  className="flex items-center justify-between gap-3 bg-white border border-zinc-200 rounded-lg px-3 py-2"
                >
                  <span className="text-zinc-600 font-medium">{ex.label}</span>
                  <code className="font-mono font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                    {ex.sample}
                  </code>
                </li>
              ))}
            </ul>
            <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
              <a
                href="/guides/bates-numbering-best-practices"
                title="Bates Numbering Best Practices"
                onClick={(e) => handleLinkClick(e, '/guides/bates-numbering-best-practices')}
                className="text-zinc-600 hover:text-blue-700 underline underline-offset-2"
              >
                Best practices
              </a>
              <a
                href="/guides/bates-numbering-requirements-for-legal-discovery"
                title="FRCP 34 Bates Numbering Requirements"
                onClick={(e) => handleLinkClick(e, '/guides/bates-numbering-requirements-for-legal-discovery')}
                className="text-zinc-600 hover:text-blue-700 underline underline-offset-2"
              >
                FRCP 34 rules
              </a>
              <a
                href="/guides/bates-numbering-without-adobe-acrobat"
                title="Bates Numbering Without Adobe Acrobat"
                onClick={(e) => handleLinkClick(e, '/guides/bates-numbering-without-adobe-acrobat')}
                className="text-zinc-600 hover:text-blue-700 underline underline-offset-2"
              >
                Without Adobe
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Directly Below the Main Document Stage Workbench: Browser-RAM Trust & Comparison Section */}
      <BrowserRamTrustSection onNavigateToRoute={onNavigateToRoute} />

      {/* Ad-Safe Reservation Slot — Strictly Below the Workspace Fold (Zero CLS) */}
      <aside
        aria-label="Reserved Advertisement Slot"
        className="min-h-[250px] sm:min-h-[90px] max-w-4xl mx-auto my-8 border border-dashed border-zinc-200 rounded-xl flex items-center justify-center text-xs text-zinc-600 bg-white/70 overflow-hidden contain-layout"
      >
        <span className="font-mono tracking-wide uppercase">Reserved Ad-Safe Placement</span>
      </aside>

      {/* Section A — How Client-Side Processing Works */}
      <section aria-labelledby="how-it-works-heading" className="space-y-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-600">
            Architecture
          </p>
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1"
          >
            How Client-Side Processing Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PROCESSING_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-mono text-xs font-semibold text-zinc-700 bg-zinc-100 border border-zinc-200 px-2.5 py-1 rounded-md">
                      Step {step.number}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-950 tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{step.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section B — Complete Legal eDiscovery Suite (Mirrors Mega-Menu 2-Column Layout) */}
      <section aria-labelledby="ediscovery-suite-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-600">
              Dedicated Browser Workspaces
            </p>
            <h2
              id="ediscovery-suite-heading"
              className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1"
            >
              Complete Legal eDiscovery Suite
            </h2>
          </div>
          <a
            href="/tools"
            title="All Legal PDF Tools"
            onClick={(e) => handleLinkClick(e, '/tools')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>All Legal Tools</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {LEGAL_MEGA_MENU_COLUMNS.map((column) => (
            <div
              key={column.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
            >
              <div className="pb-3 border-b border-zinc-200 flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold tracking-wider text-zinc-600 uppercase">
                  {column.heading}
                </h3>
                <span className="font-mono text-xs text-zinc-600 tabular-nums">
                  {column.items.length} tools
                </span>
              </div>

              <ul className="divide-y divide-zinc-100">
                {column.items.map((item) => (
                  <li key={item.id} className="first:pt-0 last:pb-0 py-1">
                    <a
                      href={item.route}
                      title={item.title}
                      onClick={(e) => handleLinkClick(e, item.route)}
                      className="group flex items-center justify-between gap-4 p-3 -mx-3 rounded-xl hover:bg-zinc-50 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 group-hover:bg-blue-100/70 flex items-center justify-center shrink-0 transition-colors">
                          {renderMegaMenuIcon(item.icon, 'w-4 h-4')}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold text-zinc-950 group-hover:text-blue-700 transition-colors">
                            {item.title}
                          </span>
                          <span className="block text-xs text-zinc-600 mt-0.5 leading-relaxed">
                            {item.description}
                          </span>
                        </div>
                      </div>

                      <ArrowRight
                        className="w-4 h-4 text-zinc-500 group-hover:text-blue-700 group-hover:translate-x-0.5 shrink-0 transition-all"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Section C — Live Practitioner Ratings (Synced with WebApplication AggregateRating JSON-LD) */}
      <AppRatingSection
        summary={ratingSummary}
        userVote={userRatingVote}
        isSubmitting={isSubmittingRating}
        errorMessage={ratingError}
        onSubmitRating={onSubmitRating}
      />

      {/* Section D — Frequently Asked Questions */}
      <section aria-labelledby="home-faq-heading" className="space-y-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-600">
            eDiscovery &amp; Security
          </p>
          <h2
            id="home-faq-heading"
            className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white">
          {HOME_FAQS.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="group">
              <summary className="flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer list-none font-medium text-sm sm:text-base text-zinc-950 hover:bg-zinc-50/70 transition-colors">
                <span>{item.question}</span>
                <ChevronDown
                  className="w-4 h-4 text-zinc-600 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-6 pb-5 pt-1 text-sm text-zinc-600 leading-relaxed max-w-3xl">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};
