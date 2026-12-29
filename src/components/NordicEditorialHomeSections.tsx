import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileX,
  Folder,
  Hash,
  Minimize2,
  Scan,
  Stamp,
} from 'lucide-react';
import { BROWSER_RAM_COMPARISON_ROWS } from '../data/browserRamComparison';
import { HOME_TOP_5_EXPANDED_FAQS } from '../data/geoAeoContent';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import type { AppRatingSummary, StarRating } from '../utils/appRatings';

interface NordicEditorialHomeSectionsProps {
  onNavigateToRoute: (route: string) => void;
  ratingSummary?: AppRatingSummary;
  userRatingVote?: StarRating | null;
  isSubmittingRating?: boolean;
  ratingError?: string | null;
  onSubmitRating?: (stars: StarRating) => void;
}

const MAIN_TOOL_LINKS = [
  {
    route: '/bates-numbering',
    title: 'Bates Numbering',
    description: 'Sequential prefixes, zero-padded stamps, and production range logs.',
    icon: Hash,
  },
  {
    route: '/redact-pdf',
    title: 'Permanent PDF Redaction',
    description: 'Flatten redacted pages to pixels so underlying text cannot be copied.',
    icon: Scan,
  },
  {
    route: '/sanitize-pdf-metadata',
    title: 'Metadata & XMP Removal',
    description: 'Inspect and clear hidden author info, XMP XML, and revision data.',
    icon: FileX,
  },
  {
    route: '/exhibit-sticker-pdf',
    title: 'Exhibit Stickers',
    description: 'Plaintiff, Defendant, Joint, and Court badges for filing packets.',
    icon: Stamp,
  },
  {
    route: '/merge-court-exhibits',
    title: 'Merge Court Exhibits',
    description: 'Combine PDFs with divider slip-sheets and a table of contents.',
    icon: Folder,
  },
  {
    route: '/compress-pdf-efiling',
    title: 'PDF Compressor',
    description: 'Resize discovery PDFs to fit 10 MB, 25 MB, or 50 MB court caps.',
    icon: Minimize2,
  },
] as const;

const HUB_PAGE_LINKS = [
  {
    route: '/tools',
    label: 'All Legal PDF Tools',
    description: 'Full directory of 14 browser-based tools including regex auto-redaction, pleading paper, and CSV logs.',
  },
  {
    route: '/bates-numbering-guide',
    label: 'Bates Numbering Hub',
    description: 'Prefix conventions, format examples, FRCP 34 workflows, and exhibit stamping guides.',
  },
  {
    route: '/pdf-redaction-guide',
    label: 'PDF Redaction Hub',
    description: 'Permanent raster redaction, FRCP 5.2 privacy identifiers, medical records, and financial filings.',
  },
  {
    route: '/guides',
    label: 'Practice Guides',
    description: 'Step-by-step tutorials, metadata checklists, and malformed PDF troubleshooting.',
  },
  {
    route: '/compare/all-tools',
    label: 'Tool Comparisons',
    description: 'Side-by-side comparisons against desktop suites and cloud PDF editors.',
  },
  {
    route: '/sitemap',
    label: 'HTML Sitemap',
    description: 'Complete index of every tool, preset, guide, comparison, and policy page.',
  },
] as const;

export const NordicEditorialHomeSections: React.FC<NordicEditorialHomeSectionsProps> = ({
  onNavigateToRoute,
}) => {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-14">
      {/* 1. Short Explanation */}
      <section
        data-testid="what-is-legalbates-entity"
        aria-labelledby="home-overview-heading"
        className="max-w-3xl mx-auto text-center space-y-3"
      >
        <h2
          id="home-overview-heading"
          className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950"
        >
          How LegalBates Works
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
          LegalBates is a browser-based utility for legal teams, paralegals, and accountants who need to Bates-stamp discovery PDFs, flatten redactions, strip hidden metadata, and assemble exhibits without signing up. Every file up to 50 MB is processed locally in your browser memory—no uploads, no retention, and no watermarks.
        </p>
        <p className="text-xs text-zinc-500">
          LegalBates provides PDF processing software, not legal advice, and does not guarantee legal or HIPAA compliance. Verify redacted outputs and applicable court rules before filing.
        </p>
      </section>

      {/* 2. Main Tool Links */}
      <section aria-labelledby="main-tools-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2
            id="main-tools-heading"
            className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950"
          >
            Main Tools
          </h2>
          <a
            href="/tools"
            title={getDescriptiveLinkTitle('/tools', 'Browse All Legal PDF Tools')}
            onClick={(e) => handleLinkClick(e, '/tools')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
          >
            <span>See all tools</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MAIN_TOOL_LINKS.map((tool) => {
            const Icon = tool.icon;
            return (
              <a
                key={tool.route}
                href={tool.route}
                title={getDescriptiveLinkTitle(tool.route, tool.title)}
                onClick={(e) => handleLinkClick(e, tool.route)}
                className="group bg-white border border-zinc-200 hover:border-blue-600 rounded-xl p-5 flex items-start gap-3.5 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-zinc-950 group-hover:text-blue-700 transition-colors">
                    <span>{tool.title}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-700 shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="block text-xs text-zinc-600 mt-1 leading-relaxed">
                    {tool.description}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 3. Comparison Table */}
      <section aria-labelledby="comparison-table-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="comparison-table-heading"
              className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950"
            >
              Browser-RAM vs. Cloud &amp; Desktop PDF Tools
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Key architectural differences to evaluate against your firm&apos;s security policy.
            </p>
          </div>
          <a
            href="/compare/all-tools"
            title={getDescriptiveLinkTitle('/compare/all-tools', 'Full PDF Tool Comparisons')}
            onClick={(e) => handleLinkClick(e, '/compare/all-tools')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
          >
            <span>Full comparisons</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table
            data-testid="browser-ram-comparison-table"
            className="w-full min-w-[640px] border-collapse text-left text-sm"
          >
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr>
                <th
                  scope="col"
                  className="py-3 px-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-600 w-[22%]"
                >
                  Criterion
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 font-semibold text-zinc-950 border-l border-zinc-200 bg-blue-50/50 w-[28%]"
                >
                  LegalBates (Browser RAM)
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 font-semibold text-zinc-950 border-l border-zinc-200 w-[26%]"
                >
                  Cloud PDF Tools
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 font-semibold text-zinc-950 border-l border-zinc-200 w-[24%]"
                >
                  Desktop Suites
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {BROWSER_RAM_COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion}>
                  <th
                    scope="row"
                    className="py-3 px-4 font-medium text-zinc-900 bg-zinc-50/50 align-top"
                  >
                    {row.criterion}
                  </th>
                  <td className="py-3 px-4 border-l border-zinc-200 bg-blue-50/20 text-zinc-900 font-medium align-top">
                    <span className="inline-flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{row.legalBates}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 border-l border-zinc-200 text-zinc-600 align-top">
                    {row.cloudTools}
                  </td>
                  <td className="py-3 px-4 border-l border-zinc-200 text-zinc-600 align-top">
                    {row.desktopSuites}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. 4–5 FAQs */}
      <section aria-labelledby="home-faq-heading" className="space-y-5">
        <h2
          id="home-faq-heading"
          className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950"
        >
          Frequently Asked Questions
        </h2>

        <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white">
          {HOME_TOP_5_EXPANDED_FAQS.map((item, idx) => (
            <details key={item.question} open={idx === 0} className="group">
              <summary className="flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer list-none font-medium text-sm sm:text-base text-zinc-950 hover:bg-zinc-50/70 transition-colors">
                <span>{item.question}</span>
                <ChevronDown
                  className="w-4 h-4 text-zinc-500 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-5 pb-4 pt-0.5 text-sm text-zinc-600 leading-relaxed max-w-3xl">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* 5. Links to Hub Pages */}
      <section aria-labelledby="hub-pages-heading" className="space-y-5">
        <h2
          id="hub-pages-heading"
          className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950"
        >
          Explore Guides, Tools &amp; Comparisons
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HUB_PAGE_LINKS.map((hub) => (
            <a
              key={hub.route}
              href={hub.route}
              title={getDescriptiveLinkTitle(hub.route, hub.label)}
              onClick={(e) => handleLinkClick(e, hub.route)}
              className="group bg-white border border-zinc-200 hover:border-blue-600 rounded-xl p-5 flex flex-col justify-between gap-2 transition-colors"
            >
              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-zinc-950 group-hover:text-blue-700 transition-colors">
                <span>{hub.label}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-700 shrink-0"
                  aria-hidden="true"
                />
              </span>
              <span className="text-xs text-zinc-600 leading-relaxed">
                {hub.description}
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
