/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Topic Cluster Pillar Hub component eliminating keyword cannibalization across:
 * - /bates-numbering-guide (Bates Numbering Pillar Hub -> 7 differentiated spoke pages)
 * - /pdf-redaction-guide (PDF Redaction Pillar Hub -> 7 differentiated spoke pages)
 */

import React from 'react';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  Layers,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import { getRouteSeoPageDefinition } from '../data/seoRoutesRegistry';
import {
  TOPIC_CLUSTER_HUBS,
  type TopicClusterHubRoute,
} from '../data/topicClusterHubs';
import { ToolBreadcrumbs } from './InternalLinkingSection';
import { ZeroUploadProofBadge } from './ZeroUploadProofBadge';
import { RelatedLegalWorkflowsHub } from './RelatedLegalWorkflowsHub';
import { AuthorBylineBanner } from './AuthorBylineBanner';
import { OFFICIAL_STATUTORY_URLS } from '../data/authors';

interface TopicClusterHubPageProps {
  route: TopicClusterHubRoute;
  onNavigateToRoute: (route: string) => void;
}

export const TopicClusterHubPage: React.FC<TopicClusterHubPageProps> = ({
  route,
  onNavigateToRoute,
}) => {
  const hub = TOPIC_CLUSTER_HUBS[route];
  const seoDef = getRouteSeoPageDefinition(route);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article
      data-testid="topic-cluster-hub-page"
      className="max-w-5xl mx-auto space-y-10 pb-8"
    >
      <ToolBreadcrumbs route={route} onNavigate={onNavigateToRoute} />

      {/* Pillar Hub Hero */}
      <header className="text-center space-y-4 pt-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{hub.eyebrow}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#0F172A] tracking-tight leading-tight">
          {seoDef.h1}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
          {seoDef.subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href={hub.ctaRoute}
            title={getDescriptiveLinkTitle(hub.ctaRoute, hub.ctaLabel)}
            onClick={(e) => handleNav(e, hub.ctaRoute)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold shadow-2xs transition-colors"
          >
            <span>{hub.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href={hub.secondaryCtaRoute}
            title={getDescriptiveLinkTitle(hub.secondaryCtaRoute, hub.secondaryCtaLabel)}
            onClick={(e) => handleNav(e, hub.secondaryCtaRoute)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-300 hover:border-[#2563EB] text-[#0F172A] hover:text-[#2563EB] text-sm font-semibold transition-colors"
          >
            <span>{hub.secondaryCtaLabel}</span>
          </a>
          <a
            href={hub.sisterHubRoute}
            title={getDescriptiveLinkTitle(hub.sisterHubRoute, hub.sisterHubLabel)}
            onClick={(e) => handleNav(e, hub.sisterHubRoute)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-slate-700 hover:text-[#2563EB] text-sm font-semibold transition-colors"
          >
            <Scale className="w-4 h-4" aria-hidden="true" />
            <span>{hub.sisterHubLabel}</span>
          </a>
        </div>

        <AuthorBylineBanner
          route={hub.route}
          onNavigateToRoute={onNavigateToRoute}
          className="max-w-3xl mx-auto mt-4"
        />
      </header>

      {hub.route === '/bates-numbering-guide' && (
        <section
          data-testid="bates-hub-top-callout"
          aria-label="Canonical Bates Numbering Tool Callout"
          className="bg-blue-50/70 border border-blue-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Canonical Bates Numbering Tool
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Ready to Add Bates Labels &amp; Sequential Discovery Numbers?
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Launch the primary LegalBates tool in browser RAM with continuous multi-file numbering and zero uploads.
            </p>
          </div>
          <a
            href="/bates-numbering"
            title={getDescriptiveLinkTitle('/bates-numbering', 'Open Bates Numbering Tool')}
            onClick={(e) => handleNav(e, '/bates-numbering')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Bates Numbering Tool</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </section>
      )}

      {/* Workflow Selection Summary */}
      <section className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>How to Choose the Right Workflow</span>
        </div>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {hub.architectureSummary}
        </p>
      </section>

      <ZeroUploadProofBadge onNavigateToRoute={onNavigateToRoute} />

      {/* Workflow Comparison Matrix */}
      <section
        data-testid="spoke-differentiation-matrix"
        aria-label="Workflow Comparison Matrix"
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
      >
        <div className="px-6 py-5 border-b border-slate-200 bg-[#F8FAFC]">
          <h2 className="text-xl font-bold text-[#0F172A]">
            Workflow Comparison Matrix ({hub.spokes.length} Dedicated Tools &amp; Guides)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Compare each tool preset and practice guide by filing stage, compliance scope, and built-in settings.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-white">
                <th scope="col" className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600">
                  Tool or Guide
                </th>
                <th scope="col" className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600">
                  Workflow Type
                </th>
                <th scope="col" className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600">
                  Primary Use Case
                </th>
                <th scope="col" className="py-3.5 px-5 font-semibold text-xs uppercase tracking-wider text-slate-600">
                  Capabilities &amp; When to Use
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {hub.spokes.map((spoke) => (
                <tr key={spoke.route} className="align-top hover:bg-blue-50/20 transition-colors">
                  <th scope="row" className="py-4 px-5 font-semibold text-[#0F172A] min-w-[200px]">
                    <a
                      href={spoke.route}
                      title={getDescriptiveLinkTitle(spoke.route, spoke.anchorLabel)}
                      onClick={(e) => handleNav(e, spoke.route)}
                      className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      <span>{spoke.anchorLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <div className="font-mono text-[11px] font-normal text-slate-500 mt-1">
                      {spoke.route}
                    </div>
                  </th>
                  <td className="py-4 px-5 text-xs font-semibold text-slate-700 whitespace-nowrap">
                    <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">
                      {spoke.intentTier}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-xs font-medium text-slate-800">
                    {spoke.targetIntent}
                  </td>
                  <td className="py-4 px-5 text-xs sm:text-sm text-slate-700 space-y-1 leading-relaxed">
                    <p className="font-medium text-[#0F172A]">{spoke.differentiationRole}</p>
                    <p className="text-slate-600">
                      <strong className="text-slate-800">Use when:</strong> {spoke.whenToUse}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Practitioner Standards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {hub.bestPractices.map((bp) => (
          <div
            key={bp.title}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 shadow-2xs"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Standard Protocol</span>
            </div>
            <h2 className="text-base font-bold text-[#0F172A]">{bp.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{bp.detail}</p>
          </div>
        ))}
      </section>

      {/* Visible Q&A Section (Synced with QAPage JSON-LD) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Workflow Questions &amp; Answers</span>
        </div>
        <h2 className="text-xl font-bold text-[#0F172A]">
          Frequently Asked Questions — {seoDef.h1}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {seoDef.faqs.map((faq) => (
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

      {/* Official Statutory & Regulatory Primary Sources */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5 text-xs text-slate-600 shadow-2xs">
        <div className="font-bold text-sm text-[#0F172A]">
          Official Federal Statutory &amp; Regulatory Sources
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a
            href={OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2}
            title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2, 'FRCP Rule 5.2')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            FRCP Rule 5.2 (U.S. Courts .gov) ↗
          </a>
          <a
            href={OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR}
            title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR, 'HIPAA Safe Harbor')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            HIPAA Safe Harbor 45 CFR § 164.514 (HHS.gov) ↗
          </a>
          <a
            href={OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902}
            title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902, 'FRE 901 & 902')}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            Federal Rules of Evidence 901 &amp; 902 (U.S. Courts .gov) ↗
          </a>
        </div>
      </section>

      <RelatedLegalWorkflowsHub
        currentRoute={route}
        onNavigateToRoute={onNavigateToRoute}
      />
    </article>
  );
};
