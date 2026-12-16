/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Commercial Category-Intent Landing Page Component (Phase 1.1)
 * Preserves Nordic Editorial Light-Mode design (#FAFAFA/#FFFFFF, 1px #E2E8F0 borders,
 * #0F172A typography, #1D4ED8/#2563EB primary blue, #047857 emerald accents).
 */

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  CATEGORY_LANDING_PAGES,
  CATEGORY_LANDING_ROUTES,
  type CategoryLandingRoute,
} from '../data/categoryLandingPages';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import { HOW_WE_TESTED_DISCLOSURE } from '../data/authors';
import { ToolBreadcrumbs } from './InternalLinkingSection';
import { ZeroUploadProofBadge } from './ZeroUploadProofBadge';
import { RelatedLegalWorkflowsHub } from './RelatedLegalWorkflowsHub';
import { AuthorBylineBanner } from './AuthorBylineBanner';

interface CategoryLandingPageProps {
  route: CategoryLandingRoute;
  onNavigateToRoute: (route: string) => void;
}

export const CategoryLandingPage: React.FC<CategoryLandingPageProps> = ({
  route,
  onNavigateToRoute,
}) => {
  const page = CATEGORY_LANDING_PAGES[route];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article
      data-testid="category-landing-page"
      className="max-w-5xl mx-auto space-y-10 pb-8"
    >
      <ToolBreadcrumbs route={route} onNavigate={onNavigateToRoute} />

      {/* Category Hero Header */}
      <header className="text-center space-y-4 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{page.heroBadge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] tracking-tight leading-tight">
          {page.h1}
        </h1>

        <p className="text-base sm:text-lg text-[#475569] max-w-3xl mx-auto leading-relaxed">
          {page.subtitle}
        </p>

        <AuthorBylineBanner
          route={route}
          onNavigateToRoute={onNavigateToRoute}
          className="max-w-3xl mx-auto mt-3"
        />

        {/* Primary & Secondary Tool Launch CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <a
            href={page.primaryCtaRoute}
            title={getDescriptiveLinkTitle(page.primaryCtaRoute, page.primaryCtaLabel)}
            onClick={(e) => handleNav(e, page.primaryCtaRoute)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1D4ED8] hover:bg-blue-800 text-white text-sm font-semibold shadow-2xs transition-colors"
          >
            <span>{page.primaryCtaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href={page.secondaryCtaRoute}
            title={getDescriptiveLinkTitle(page.secondaryCtaRoute, page.secondaryCtaLabel)}
            onClick={(e) => handleNav(e, page.secondaryCtaRoute)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-[#1D4ED8] text-[#0F172A] hover:text-[#1D4ED8] text-sm font-semibold transition-colors"
          >
            <span>{page.secondaryCtaLabel}</span>
          </a>
        </div>

        {/* Category Cross-Switcher */}
        <nav
          aria-label="LegalBates Category Solutions"
          className="pt-3 flex flex-wrap items-center justify-center gap-2"
        >
          {CATEGORY_LANDING_ROUTES.map((catRoute) => {
            const cat = CATEGORY_LANDING_PAGES[catRoute];
            const active = catRoute === route;
            return (
              <a
                key={catRoute}
                href={catRoute}
                title={getDescriptiveLinkTitle(catRoute, cat.h1)}
                onClick={(e) => handleNav(e, catRoute)}
                aria-current={active ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#0F172A] border-[#0F172A] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                }`}
              >
                {catRoute === '/free-pdf-redaction-tool'
                  ? 'Free PDF Redaction Tool'
                  : 'Bates Numbering Software'}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Executive Summary */}
      <section className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Client-Side Security &amp; Cost Overview</span>
        </div>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {page.executiveSummary}
        </p>
      </section>

      <ZeroUploadProofBadge onNavigateToRoute={onNavigateToRoute} />

      {/* Side-by-Side Comparison Table */}
      <section
        data-testid="category-comparison-table"
        aria-label={page.comparisonTitle}
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
      >
        <div className="px-6 py-5 border-b border-slate-200 bg-[#F8FAFC] flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">{page.comparisonTitle}</h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">{page.comparisonSubtitle}</p>
          </div>
          <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-2.5 py-1 whitespace-nowrap">
            Benchmarks verified: {HOW_WE_TESTED_DISCLOSURE.verifiedDateLabel}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white">
                <th
                  scope="col"
                  className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600 w-[24%]"
                >
                  Evaluation Factor
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-5 font-bold text-xs uppercase tracking-wider text-[#1D4ED8] bg-blue-50/50 w-[38%]"
                >
                  LegalBates ($0 Browser RAM)
                </th>
                <th
                  scope="col"
                  className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-700 w-[38%]"
                >
                  Cloud Web Editors &amp; Paid Desktop Suites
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
                        className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{row.legalBates}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5 text-slate-700 leading-relaxed">
                    {row.paidAndCloudTools}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Feature Matrix */}
      <section
        data-testid="category-feature-matrix"
        aria-label={page.featureMatrixTitle}
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
      >
        <div className="px-6 py-5 border-b border-slate-200 bg-[#F8FAFC] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#0F172A]">{page.featureMatrixTitle}</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white">
                <th scope="col" className="py-3 px-4 font-semibold text-slate-600">
                  Category
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-[#0F172A]">
                  Technical Capability
                </th>
                <th scope="col" className="py-3 px-4 font-bold text-[#1D4ED8] bg-blue-50/40">
                  LegalBates ($0)
                </th>
                <th scope="col" className="py-3 px-4 font-semibold text-slate-700">
                  Typical Paid / Cloud Alternative
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {page.featureMatrixRows.map((item) => (
                <tr key={item.capability} className="align-top">
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-600">
                    {item.category}
                  </td>
                  <th scope="row" className="py-3.5 px-4 font-semibold text-[#0F172A]">
                    {item.capability}
                  </th>
                  <td className="py-3.5 px-4 text-slate-800 bg-blue-50/20 font-medium">
                    {item.legalBatesSupport}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{item.alternativeSupport}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Persona-Specific Workflow Cards + CTAs */}
      <section
        data-testid="category-persona-ctas"
        aria-label={page.personaSectionTitle}
        className="space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Role-Based Legal &amp; Compliance Workflows</span>
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A]">{page.personaSectionTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {page.personas.map((card) => (
            <div
              key={card.persona}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-2xs"
            >
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#0F172A]">{card.persona}</h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  <strong className="text-[#0F172A]">Risk:</strong> {card.painPoint}
                </p>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong className="text-[#047857]">Browser-RAM Workflow:</strong> {card.solution}
                </p>
              </div>
              <div>
                <a
                  href={card.ctaRoute}
                  title={getDescriptiveLinkTitle(card.ctaRoute, card.ctaLabel)}
                  onClick={(e) => handleNav(e, card.ctaRoute)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 hover:border-[#1D4ED8] text-xs font-semibold text-[#1D4ED8] transition-colors"
                >
                  <span>{card.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Direct-Answer FAQs (130-170 words each, synced 1:1 with JSON-LD) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Direct Technical &amp; Compliance Answers</span>
        </div>
        <h2 className="text-xl font-bold text-[#0F172A]">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {page.faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2"
            >
              <h3 className="text-sm font-bold text-[#0F172A]">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <RelatedLegalWorkflowsHub
        currentRoute={route}
        onNavigateToRoute={onNavigateToRoute}
      />
    </article>
  );
};
