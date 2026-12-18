/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Linkable 2026 Technical Architecture Report page (/research/state-of-client-side-pdf-security-2026).
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileCheck2,
  FlaskConical,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { RESEARCH_REPORT_CONTENT } from '../data/researchReport';
import { HOW_WE_TESTED_DISCLOSURE, getYmylReliabilityNoticeForRoute } from '../data/authors';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import { ToolBreadcrumbs } from './InternalLinkingSection';
import { AuthorBylineBanner } from './AuthorBylineBanner';
import { RelatedLegalWorkflowsHub } from './RelatedLegalWorkflowsHub';

interface ResearchReportPageProps {
  onNavigateToRoute: (route: string) => void;
}

export const ResearchReportPage: React.FC<ResearchReportPageProps> = ({
  onNavigateToRoute,
}) => {
  const [copiedType, setCopiedType] = useState<'apa' | 'bibtex' | null>(null);
  const report = RESEARCH_REPORT_CONTENT;

  const handleInternalClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyCitation = async (type: 'apa' | 'bibtex', text: string) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      }
      setCopiedType(type);
      window.setTimeout(() => {
        setCopiedType((current) => (current === type ? null : current));
      }, 2200);
    } catch {
      setCopiedType(type);
    }
  };

  return (
    <article
      data-testid="research-report-page"
      className="max-w-5xl mx-auto space-y-10"
    >
      <ToolBreadcrumbs route={report.route} onNavigate={onNavigateToRoute} />

      {/* Header & E-E-A-T Byline */}
      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium">
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{report.heroBadge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-950 tracking-tight leading-tight">
          {report.h1}
        </h1>

        <p className="text-base text-zinc-600 leading-relaxed max-w-4xl">
          {report.subtitle}
        </p>

        <AuthorBylineBanner
          variant="compact"
          route={report.route}
          onNavigateToRoute={onNavigateToRoute}
        />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href="/redact-pdf"
            title={getDescriptiveLinkTitle('/redact-pdf', 'Open 300-DPI PDF Redactor')}
            onClick={(e) => handleInternalClick(e, '/redact-pdf')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors"
          >
            <span>Test 300-DPI Burn-In Redactor</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="/bates-numbering"
            title={getDescriptiveLinkTitle('/bates-numbering', 'Open Bates Numbering Tool')}
            onClick={(e) => handleInternalClick(e, '/bates-numbering')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-800 text-sm font-semibold transition-colors"
          >
            <span>Open Client-Side Bates Numbering Tool</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Executive Abstract & Benchmark Methodology */}
      <section
        aria-label="Executive Abstract and Methodology"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Executive Abstract</span>
          </div>
          <h2 className="text-lg font-semibold text-zinc-950">
            Why Browser-Native PDF Custody Matters in 2026
          </h2>
          <p className="text-sm text-zinc-700 leading-relaxed">{report.abstract}</p>
        </div>

        <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            <span>Verification Methodology</span>
          </div>
          <h2 className="text-lg font-semibold text-zinc-950">
            Synthetic Container &amp; Byte-Stream Inspection
          </h2>
          <p className="text-sm text-zinc-700 leading-relaxed">{report.methodology}</p>
        </div>
      </section>

      {/* 4 Key Technical Findings */}
      <section aria-label="Key Technical Findings" className="space-y-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Architecture Benchmark Summary
          </span>
          <h2 className="text-2xl font-semibold text-zinc-950 tracking-tight">
            Four Key Engineering Findings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.keyFindings.map((finding, idx) => (
            <div
              key={finding.id}
              className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-zinc-500">
                  FINDING 0{idx + 1}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-xs font-mono font-semibold text-blue-800">
                  {finding.metricBadge}
                </span>
              </div>
              <h3 className="text-base font-semibold text-zinc-950">
                {finding.title}
              </h3>
              <p className="text-sm text-zinc-700 leading-relaxed">
                {finding.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Structured Benchmark Data Tables */}
      <section aria-label="Technical Benchmark Tables" className="space-y-6">
        {report.tables.map((table) => (
          <div
            key={table.id}
            data-testid={table.id}
            className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-3"
          >
            <div>
              <h2 className="text-xl font-semibold text-zinc-950">{table.title}</h2>
              <p className="text-xs text-zinc-600 mt-1">{table.caption}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-zinc-200 text-xs sm:text-sm">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    {table.headers.map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-4 py-3 font-semibold text-zinc-950"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row) => (
                    <tr key={row[0]} className="border-b border-zinc-100">
                      <th
                        scope="row"
                        className="px-4 py-3 font-semibold text-zinc-900 align-top"
                      >
                        {row[0]}
                      </th>
                      {row.slice(1).map((cell, cIdx) => (
                        <td
                          key={`${row[0]}-${cIdx}`}
                          className="px-4 py-3 text-zinc-700 align-top"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>

      {/* Authoritative .gov & Ethics References */}
      <section
        aria-label="Official Statutory and Regulatory Citations"
        className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Primary Statutory &amp; Ethics Authorities</span>
        </div>
        <h2 className="text-lg font-semibold text-zinc-950">
          Official Government &amp; Professional Conduct Sources
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          {report.authoritativeSources.map((src) => (
            <li
              key={src.url}
              className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1"
            >
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                title={getDescriptiveLinkTitle(src.url, src.label)}
                className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
              >
                <span>{src.label}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <p className="text-xs text-zinc-600">{src.publisher}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* How We Tested & Editorial Disclosure */}
      <section
        data-testid="how-we-tested-disclosure"
        aria-label="How We Tested and Editorial Disclosure"
        className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
            <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            <span>Reproducible Verification &amp; Process</span>
          </div>
          <span className="text-xs text-zinc-500">
            Last verified: {HOW_WE_TESTED_DISCLOSURE.verifiedDateLabel}
          </span>
        </div>
        <h2 className="text-lg font-semibold text-zinc-950">
          {HOW_WE_TESTED_DISCLOSURE.heading}
        </h2>
        <p className="text-sm text-zinc-700 leading-relaxed">
          {HOW_WE_TESTED_DISCLOSURE.summary}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_WE_TESTED_DISCLOSURE.methodologyPoints.map((pt) => (
            <div
              key={pt.label}
              className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                {pt.label}
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed">{pt.detail}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-600 leading-relaxed pt-2 border-t border-zinc-200">
          {HOW_WE_TESTED_DISCLOSURE.automationDisclosure}
        </p>
      </section>

      {(() => {
        const ymylNotice = getYmylReliabilityNoticeForRoute(report.route);
        if (!ymylNotice) return null;
        return (
          <aside
            data-testid="ymyl-reliability-notice"
            aria-label={ymylNotice.badge}
            className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-zinc-700 space-y-1"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
              {ymylNotice.badge}
            </div>
            <div className="font-semibold text-zinc-950">{ymylNotice.heading}</div>
            <p className="leading-relaxed">{ymylNotice.body}</p>
          </aside>
        );
      })()}

      {/* Interactive Cite This Report Widget (APA & BibTeX) */}
      <section
        data-testid="research-citation-box"
        aria-label="Cite This Report"
        className="bg-zinc-50 rounded-2xl border border-zinc-200 p-6 space-y-4"
      >
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
            Academic &amp; Legal Attribution
          </span>
          <h2 className="text-xl font-semibold text-zinc-950 mt-0.5">
            Cite This Report (APA &amp; BibTeX)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-zinc-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                APA 7th Edition
              </span>
              <button
                type="button"
                onClick={() => handleCopyCitation('apa', report.citations.apa)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors"
              >
                {copiedType === 'apa' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied APA</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy APA</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-xs font-mono text-zinc-700 leading-relaxed break-words">
              {report.citations.apa}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                BibTeX
              </span>
              <button
                type="button"
                onClick={() => handleCopyCitation('bibtex', report.citations.bibtex)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors"
              >
                {copiedType === 'bibtex' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied BibTeX</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy BibTeX</span>
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs font-mono text-zinc-700 leading-relaxed whitespace-pre-wrap break-words">
              {report.citations.bibtex}
            </pre>
          </div>
        </div>
      </section>

      {/* Research Q&A (Synced with QAPage JSON-LD) */}
      <section
        aria-label="Research Report Questions and Answers"
        className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Technical Questions &amp; Methodology Answers</span>
        </div>
        <h2 className="text-xl font-semibold text-zinc-950">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5"
            >
              <h3 className="text-sm font-semibold text-zinc-950">
                {faq.question}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      <RelatedLegalWorkflowsHub
        currentRoute={report.route}
        onNavigateToRoute={onNavigateToRoute}
      />
    </article>
  );
};
