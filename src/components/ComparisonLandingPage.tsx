/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clean, factual Competitor & Privacy Comparison Landing Page component across all 8 /compare/* routes.
 */

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  ALL_COMPETITOR_MATRIX_ROWS,
  COMPARISON_PAGES,
  COMPARISON_ROUTES,
  type ComparisonRoute,
} from '../data/asymmetricSeoData';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import { CONSOLIDATED_CANONICAL_MAP } from '../data/seoRoutesRegistry';
import { HOW_WE_TESTED_DISCLOSURE } from '../data/authors';
import { ToolBreadcrumbs } from './InternalLinkingSection';
import { ZeroUploadProofBadge } from './ZeroUploadProofBadge';
import { RelatedLegalWorkflowsHub } from './RelatedLegalWorkflowsHub';
import { AuthorBylineBanner } from './AuthorBylineBanner';
import { AcrobatTcoCalculator } from './AcrobatTcoCalculator';

interface ComparisonLandingPageProps {
  route: ComparisonRoute;
  onNavigateToRoute: (route: string) => void;
}

export const ComparisonLandingPage: React.FC<ComparisonLandingPageProps> = ({
  route,
  onNavigateToRoute,
}) => {
  const page = COMPARISON_PAGES[route];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article
      data-testid="comparison-landing-page"
      className="max-w-5xl mx-auto space-y-10 pb-8"
    >
      <ToolBreadcrumbs route={route} onNavigate={onNavigateToRoute} />

      {/* Editorial Comparison Hero */}
      <header className="text-center space-y-4 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold">
          <Scale className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{page.heroBadge}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] tracking-tight leading-tight">
          {page.h1}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
          {page.subtitle}
        </p>
        <AuthorBylineBanner
          route={route}
          onNavigateToRoute={onNavigateToRoute}
          className="max-w-3xl mx-auto mt-3"
        />

        {/* Direct Local Tool Launch CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <a
            href={page.ctaRoute}
            title={page.ctaTitle}
            onClick={(e) => handleNav(e, page.ctaRoute)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold shadow-2xs transition-colors"
          >
            <span>{page.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href={page.secondaryCtaRoute}
            title={page.secondaryCtaTitle}
            onClick={(e) => handleNav(e, page.secondaryCtaRoute)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-[#2563EB] text-[#0F172A] hover:text-[#2563EB] text-sm font-semibold transition-colors"
          >
            <span>{page.secondaryCtaLabel}</span>
          </a>
        </div>

        {/* Cross-Comparison Route Switcher */}
        <nav
          aria-label="LegalBates Competitor Comparison Pages"
          data-testid="comparison-route-switcher"
          className="pt-4 flex flex-wrap items-center justify-center gap-2"
        >
          {COMPARISON_ROUTES.filter((cmpRoute) => !CONSOLIDATED_CANONICAL_MAP[cmpRoute]).map((cmpRoute) => {
            const cmp = COMPARISON_PAGES[cmpRoute];
            const isActive = cmpRoute === route;
            const shortLabel =
              cmpRoute === '/compare/all-tools'
                ? 'All Competitors Matrix'
                : cmp.h1.split(':')[0].replace('LegalBates vs. ', 'vs. ');
            return (
              <a
                key={cmpRoute}
                href={cmpRoute}
                title={getDescriptiveLinkTitle(cmpRoute, cmp.h1)}
                onClick={(e) => handleNav(e, cmpRoute)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isActive
                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]'
                }`}
              >
                {shortLabel}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Executive Summary Card */}
      <section className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Executive Privacy &amp; Workflow Summary</span>
        </div>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {page.executiveSummary}
        </p>
        <aside
          data-testid="first-party-comparison-notice"
          aria-label="First-Party Comparison Disclosure"
          className="pt-3 border-t border-slate-200/80 text-xs text-slate-600 leading-relaxed"
        >
          <strong className="text-[#0F172A]">First-Party Comparison Disclosure:</strong>{' '}
          This page is published by LegalBates, the developer of LegalBates. All technical claims
          are backed by reproducible offline browser tests, and we explicitly note below where{' '}
          {page.competitorName} or desktop/hosted suites remain the better fit.
        </aside>
      </section>

      {/* Reusable Verify Offline E-E-A-T Component */}
      <ZeroUploadProofBadge onNavigateToRoute={onNavigateToRoute} />

      {/* Side-by-Side HTML Comparison Table */}
      <section
        aria-label={`Side-by-side comparison of LegalBates vs ${page.competitorName}`}
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
      >
        <div className="px-6 py-5 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Side-by-Side Feature &amp; Privacy Comparison
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Comparing File Upload Risk, Daily Limits, Account Requirement, Redaction Flattening, and Cost.
            </p>
          </div>
          <span
            data-testid="comparison-pricing-verified-date"
            className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1 whitespace-nowrap"
          >
            Pricing &amp; features verified: {HOW_WE_TESTED_DISCLOSURE.verifiedDateLabel}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white">
                <th
                  scope="col"
                  className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600 w-[22%]"
                >
                  Evaluation Factor
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-5 font-bold text-xs uppercase tracking-wider text-[#2563EB] bg-blue-50/50 w-[39%]"
                >
                  LegalBates (Zero-Upload Browser)
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-700 w-[39%]"
                >
                  {page.competitorName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {page.comparisonRows.map((row) => (
                <tr key={row.criterion} className="align-top">
                  <th
                    scope="row"
                    className="py-4 px-5 font-semibold text-[#0F172A] bg-[#F8FAFC]/60"
                  >
                    {row.criterion}
                  </th>
                  <td className="py-4 px-5 text-slate-800 bg-blue-50/25">
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{row.legalBates}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-slate-700 leading-relaxed">
                    {row.competitor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {route === '/compare/legalbates-vs-adobe-acrobat' && <AcrobatTcoCalculator />}

      {route === '/compare/all-tools' && (
        <section
          aria-label="Master 7-Platform Legal PDF Competitor Comparison Matrix"
          data-testid="all-competitors-matrix-table"
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
        >
          <div className="px-6 py-5 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">
                Master 7-Platform Legal PDF &amp; eDiscovery Comparison Matrix
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Side-by-side matrix comparing Upload Risk, Cost/Pricing, Redaction Permanence, Bates Sequencing, Metadata Purge, and Account Requirement.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1 whitespace-nowrap">
              Pricing &amp; features verified: {HOW_WE_TESTED_DISCLOSURE.verifiedDateLabel}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white">
                  <th scope="col" className="py-3 px-4 font-semibold text-[#0F172A]">Platform</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Upload Risk</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Cost / Pricing</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Redaction Permanence</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Bates Sequencing</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Metadata Purge</th>
                  <th scope="col" className="py-3 px-4 font-semibold text-slate-700">Account Required</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ALL_COMPETITOR_MATRIX_ROWS.map((row, idx) => (
                  <tr
                    key={row.tool}
                    className={idx === 0 ? 'bg-blue-50/35 align-top' : 'align-top'}
                  >
                    <th scope="row" className="py-3.5 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                      {row.route && row.route !== '/compare/all-tools' ? (
                        <a
                          href={row.route}
                          title={getDescriptiveLinkTitle(row.route, row.tool)}
                          onClick={(e) => handleNav(e, row.route!)}
                          className="text-[#2563EB] hover:underline"
                        >
                          {row.tool}
                        </a>
                      ) : (
                        <span className="text-[#2563EB]">{row.tool}</span>
                      )}
                    </th>
                    <td className="py-3.5 px-4 text-slate-700">{row.uploadRisk}</td>
                    <td className="py-3.5 px-4 text-slate-700">{row.pricing}</td>
                    <td className="py-3.5 px-4 text-slate-700">{row.redactionMethod}</td>
                    <td className="py-3.5 px-4 text-slate-700">{row.batesSequencing}</td>
                    <td className="py-3.5 px-4 text-slate-700">{row.metadataPurge}</td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{row.accountRequired}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Balanced Trade-Off Verdict (Google Reviews System Alignment) */}
      <section
        aria-labelledby="balanced-verdict-heading"
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            Best Fit · LegalBates
          </p>
          <h2 id="balanced-verdict-heading" className="text-lg font-bold text-[#0F172A]">
            When to Choose LegalBates
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {page.whenToChooseLegalBates.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Honest Trade-Offs · {page.competitorName}
          </p>
          <h2 className="text-lg font-bold text-[#0F172A]">
            When {page.competitorName} Is the Better Fit
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {page.whenToChooseCompetitor.map((item) => (
              <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How We Tested & Editorial Process Disclosure */}
      <section
        data-testid="how-we-tested-disclosure"
        aria-labelledby="how-we-tested-heading"
        className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Verification Methodology</span>
          </div>
          <span className="text-xs text-slate-500">
            Last verified: {HOW_WE_TESTED_DISCLOSURE.verifiedDateLabel}
          </span>
        </div>
        <h2 id="how-we-tested-heading" className="text-lg font-bold text-[#0F172A]">
          {HOW_WE_TESTED_DISCLOSURE.heading}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {HOW_WE_TESTED_DISCLOSURE.summary}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_WE_TESTED_DISCLOSURE.methodologyPoints.map((pt) => (
            <div
              key={pt.label}
              className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                {pt.label}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{pt.detail}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200/80">
          {HOW_WE_TESTED_DISCLOSURE.automationDisclosure}
        </p>
      </section>

      {/* Deep-Dive Legal & Technical Analysis */}
      <section className="space-y-6">
        {page.analysisSections.map((sec) => (
          <div
            key={sec.heading}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-3"
          >
            <h2 className="text-xl font-bold text-[#0F172A]">{sec.heading}</h2>
            {sec.paragraphs.map((para) => (
              <p key={para.slice(0, 48)} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {para}
              </p>
            ))}
          </div>
        ))}
      </section>

      {/* Bottom Direct Action Callout */}
      <section className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#0F172A]">
            Ready to Process Confidential PDFs Locally?
          </h2>
          <p className="text-sm text-slate-600">
            Zero server uploads · No daily file limits · Works offline in Airplane Mode · Free forever.
          </p>
        </div>
        <a
          href={page.ctaRoute}
          title={page.ctaTitle}
          onClick={(e) => handleNav(e, page.ctaRoute)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap transition-colors shrink-0"
        >
          <span>{page.ctaLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>

      {/* Visible Q&A Section (Synced 1:1 with QAPage JSON-LD) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Frequently Asked Questions</span>
        </div>
        <h2 className="text-xl font-bold text-[#0F172A]">
          Common Questions About Switching to Zero-Upload PDF Tools
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {page.faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#0F172A]">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Hub-and-Spoke Internal Linking */}
      <RelatedLegalWorkflowsHub
        currentRoute={route}
        onNavigateToRoute={onNavigateToRoute}
      />
    </article>
  );
};
