import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  BROWSER_RAM_BOTTOM_LINKS,
  BROWSER_RAM_COMPARISON_ROWS,
  BROWSER_RAM_EYEBROW,
  BROWSER_RAM_SUBTITLE,
  BROWSER_RAM_TITLE,
  BROWSER_RAM_VALUE_CARDS,
  type BrowserRamValueCard,
} from '../data/browserRamComparison';
import { LEGALBATES_WHAT_IS_ENTITY_BLOCK } from '../data/geoAeoContent';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface BrowserRamTrustSectionProps {
  onNavigateToRoute: (route: string) => void;
}

function renderCardIcon(id: BrowserRamValueCard['id']) {
  switch (id) {
    case 'legal-privilege':
      return <ShieldCheck className="w-5 h-5 text-[#047857]" aria-hidden="true" />;
    case 'cpa-workpapers':
      return <FileSpreadsheet className="w-5 h-5 text-[#1E3A8A]" aria-hidden="true" />;
    case 'raster-flattening':
      return <Layers className="w-5 h-5 text-[#047857]" aria-hidden="true" />;
  }
}

export const BrowserRamTrustSection: React.FC<BrowserRamTrustSectionProps> = ({
  onNavigateToRoute,
}) => {
  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      id="browser-ram-architecture"
      data-testid="browser-ram-trust-section"
      aria-labelledby="browser-ram-trust-heading"
      className="mt-8 bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-8"
    >
      {/* 1. Section Header & Audience Eyebrow */}
      <header className="space-y-3">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1E3A8A]">
          {BROWSER_RAM_EYEBROW}
        </div>
        <h2
          id="browser-ram-trust-heading"
          className="text-2xl sm:text-[30px] font-bold text-[#0F172A] tracking-tight leading-tight"
        >
          {BROWSER_RAM_TITLE}
        </h2>
        <p className="text-base text-[#475569] leading-relaxed max-w-[68ch]">
          {BROWSER_RAM_SUBTITLE}
        </p>
      </header>

      {/* Standalone 150-word Brand Entity Summary Block */}
      <div
        data-testid="what-is-legalbates-entity"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
            What is LegalBates?
          </h3>
          <a
            href="/about"
            title={getDescriptiveLinkTitle('/about', 'About LegalBates')}
            onClick={(e) => handleRouteClick(e, '/about')}
            className="text-xs font-semibold text-[#1E3A8A] hover:underline"
          >
            Architecture &amp; Editorial Standards →
          </a>
        </div>
        <p className="text-sm text-[#334155] leading-relaxed">
          {LEGALBATES_WHAT_IS_ENTITY_BLOCK}
        </p>
      </div>

      {/* 2. 3-Column Core Value Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {BROWSER_RAM_VALUE_CARDS.map((card) => (
          <article
            key={card.id}
            data-testid={`browser-ram-card-${card.id}`}
            className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center shrink-0">
                  {renderCardIcon(card.id)}
                </span>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                  {card.audienceLabel}
                </span>
              </div>

              <h3 className="text-base font-bold text-[#0F172A] leading-snug tracking-tight">
                {card.title}
              </h3>

              <p className="text-sm text-[#475569] leading-relaxed">{card.body}</p>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0]/70">
              <a
                href={card.route}
                title={getDescriptiveLinkTitle(card.route, card.linkLabel)}
                onClick={(e) => handleRouteClick(e, card.route)}
                className="inline-flex items-center text-sm font-medium text-[#1E3A8A] hover:underline underline-offset-2 transition-colors"
              >
                {card.linkLabel}
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* 3. Clean Architectural Comparison Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
        <table
          data-testid="browser-ram-comparison-table"
          className="w-full min-w-[640px] border-collapse text-left text-sm"
        >
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <tr>
              <th
                scope="col"
                className="py-3.5 px-4 sm:px-5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569] w-[22%]"
              >
                Architecture &amp; Compliance
              </th>
              <th
                scope="col"
                className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F172A] border-l border-[#E2E8F0] bg-[#EFF6FF]/50 w-[28%]"
              >
                <span className="inline-flex items-center gap-1.5 text-[#1E3A8A]">
                  <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0" aria-hidden="true" />
                  <span>LegalBates (Browser RAM)</span>
                </span>
              </th>
              <th
                scope="col"
                className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F172A] border-l border-[#E2E8F0] w-[26%]"
              >
                Cloud PDF Tools (Smallpdf / iLovePDF / Sejda)
              </th>
              <th
                scope="col"
                className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F172A] border-l border-[#E2E8F0] w-[24%]"
              >
                Desktop Enterprise Suites
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {BROWSER_RAM_COMPARISON_ROWS.map((row) => (
              <tr key={row.criterion} className="bg-[#FFFFFF]">
                <th
                  scope="row"
                  className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F172A] bg-[#F8FAFC]/50 align-top"
                >
                  {row.criterion}
                </th>
                <td className="py-3.5 px-4 sm:px-5 border-l border-[#E2E8F0] bg-[#EFF6FF]/20 font-medium text-[#0F172A] align-top">
                  <span className="inline-flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{row.legalBates}</span>
                  </span>
                </td>
                <td className="py-3.5 px-4 sm:px-5 border-l border-[#E2E8F0] text-[#475569] align-top">
                  {row.cloudTools}
                </td>
                <td className="py-3.5 px-4 sm:px-5 border-l border-[#E2E8F0] text-[#475569] align-top">
                  {row.desktopSuites}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4. Bottom Internal-Link Strip */}
      <nav
        aria-label="Key Client-Side Workflows"
        data-testid="browser-ram-bottom-links"
        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
      >
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
          Explore Workflows
        </span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {BROWSER_RAM_BOTTOM_LINKS.map((item) => (
            <a
              key={item.route}
              href={item.route}
              title={getDescriptiveLinkTitle(item.route, item.label)}
              onClick={(e) => handleRouteClick(e, item.route)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A8A] hover:underline underline-offset-2 transition-colors"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>
      </nav>
    </section>
  );
};
