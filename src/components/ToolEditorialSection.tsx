/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable light-mode Nordic Editorial section rendered directly in semantic DOM HTML
 * (<article>, <section>, <h2>, <h3>, <ol>, <table>, <dl>) below core tool workspaces.
 * Emits matching FAQPage JSON-LD schema directly alongside the visible Q&A markup.
 */

import React from 'react';
import { ArrowRight, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import {
  TOOL_EDITORIAL_CONTENT,
  type EditorialToolRoute,
} from '../data/toolEditorialContent';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface ToolEditorialSectionProps {
  route: EditorialToolRoute;
  onNavigateToRoute: (route: string) => void;
  emitFaqSchema?: boolean;
}

export const ToolEditorialSection: React.FC<ToolEditorialSectionProps> = ({
  route,
  onNavigateToRoute,
  emitFaqSchema = true,
}) => {
  const content = TOOL_EDITORIAL_CONTENT[route];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <article
      data-testid={`tool-editorial-${route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`}
      aria-labelledby={`editorial-heading-${route.replace(/[^a-z0-9]+/gi, '-')}`}
      className="max-w-5xl mx-auto mt-12 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-10 space-y-10 text-[#334155]"
    >
      {emitFaqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Editorial Header */}
      <header className="space-y-2.5 pb-6 border-b border-[#E2E8F0]">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{content.eyebrow}</span>
        </p>
        <h2
          id={`editorial-heading-${route.replace(/[^a-z0-9]+/gi, '-')}`}
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] leading-tight"
        >
          {content.heading}
        </h2>
      </header>

      {/* 1. Technical Architecture Note */}
      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] tracking-tight">
          {content.architectureTitle}
        </h3>
        <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-[#334155] max-w-[74ch]">
          {content.architectureParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>
      </section>

      {/* 2. Step-by-Step Legal Workflow */}
      <section className="space-y-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-[#0F172A] tracking-tight">
          {content.workflowTitle}
        </h3>
        <ol className="space-y-3.5 list-decimal pl-5 marker:font-semibold marker:text-[#0F172A]">
          {content.workflowSteps.map((step) => (
            <li key={step.title} className="pl-1 space-y-1">
              <div className="text-sm font-semibold text-[#0F172A]">{step.title}</div>
              <p className="text-sm text-[#475569] leading-relaxed">{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Real-World Use Cases */}
      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] tracking-tight">
          {content.useCasesTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.useCases.map((useCase) => (
            <section
              key={useCase.title}
              className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-xl p-5 flex flex-col gap-2.5"
            >
              <div className="inline-flex items-center gap-2 text-[#0F172A]">
                <FileText className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                <h4 className="text-sm font-semibold leading-snug">{useCase.title}</h4>
              </div>
              <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                <strong className="font-semibold text-[#0F172A]">Scenario:</strong>{' '}
                {useCase.scenario}
              </p>
              <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed">
                <strong className="font-semibold text-[#0F172A]">Workflow:</strong>{' '}
                {useCase.outcome}
              </p>
            </section>
          ))}
        </div>
      </section>

      {/* 4. Compact 3-Row Comparison Table */}
      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] tracking-tight">
          {content.comparisonTitle}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
              <tr>
                <th
                  scope="col"
                  className="py-3 px-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569] w-[26%]"
                >
                  Factor
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 font-semibold text-[#0F172A] border-l border-[#E2E8F0] bg-blue-50/40 w-[37%]"
                >
                  LegalBates (Local Browser RAM)
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 font-semibold text-[#0F172A] border-l border-[#E2E8F0] w-[37%]"
                >
                  Generic Cloud PDF Sites
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {content.comparisonRows.map((row) => (
                <tr key={row.criterion}>
                  <th
                    scope="row"
                    className="py-3.5 px-4 font-semibold text-[#0F172A] bg-[#F8FAFC]/50 align-top"
                  >
                    {row.criterion}
                  </th>
                  <td className="py-3.5 px-4 border-l border-[#E2E8F0] bg-blue-50/15 text-[#0F172A] align-top">
                    <span className="inline-flex items-start gap-2">
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{row.legalBates}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 border-l border-[#E2E8F0] text-[#475569] align-top">
                    {row.cloudSites}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Tool-Specific FAQ (Always visible semantic <dl> for full crawlability) */}
      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] tracking-tight">
          {content.faqTitle}
        </h3>
        <dl className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl bg-[#F8FAFC]/60">
          {content.faqs.map((faq) => (
            <div key={faq.question} className="p-5 space-y-1.5">
              <dt className="text-sm sm:text-[15px] font-semibold text-[#0F172A]">
                {faq.question}
              </dt>
              <dd className="text-sm text-[#475569] leading-relaxed max-w-[74ch]">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Related Internal Links */}
      <nav
        aria-label="Related guides and workflows"
        className="pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center gap-3"
      >
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mr-1">
          Related Guides &amp; Tools
        </span>
        {content.relatedLinks.map((link) => (
          <a
            key={link.route}
            href={link.route}
            title={getDescriptiveLinkTitle(link.route, link.label)}
            onClick={(e) => handleLinkClick(e, link.route)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-600 hover:text-blue-700 text-xs font-semibold text-[#0F172A] transition-colors"
          >
            <span>{link.label}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        ))}
      </nav>
    </article>
  );
};
