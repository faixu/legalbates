/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Hub-and-Spoke Internal Linking Component ("Related Legal Workflows & Comparisons")
 * plus the below-the-fold scannable legal workflow editorial & FAQ component for the
 * 4 high-intent preset routes.
 */

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
} from 'lucide-react';
import {
  HIGH_INTENT_PRESETS,
  type HighIntentPresetRoute,
} from '../data/asymmetricSeoData';

interface RelatedLegalWorkflowsHubProps {
  currentRoute: string;
  onNavigateToRoute: (route: string) => void;
}

const CORE_LEGAL_HUB_LINKS = [
  {
    route: '/',
    title: 'LegalBates Home',
    label: 'Free Browser Bates Stamper',
    summary: 'Sequential Bates numbering & batch discovery production locally.',
  },
  {
    route: '/redact-pdf',
    title: 'Redact PDF Client-Side',
    label: 'Permanent 300-DPI PDF Redaction',
    summary: 'Burn opaque redactions into flattened raster pages with text destroyed.',
  },
  {
    route: '/tools/redact-medical-records-pdf',
    title: 'HIPAA Medical Records Redaction',
    label: 'Redact medical records in PDF',
    summary: '100% offline HIPAA PHI burn-in redaction & metadata scrubbing in browser.',
  },
  {
    route: '/sanitize-pdf-metadata',
    title: 'Sanitize PDF Metadata',
    label: 'PDF Metadata & XMP Sanitizer',
    summary: 'Inspect and strip Author, Creator, Producer, dates & XMP streams.',
  },
  {
    route: '/merge-court-exhibits',
    title: 'Merge Court Exhibits',
    label: 'Exhibit Merger & Slip-Sheet Builder',
    summary: 'Combine exhibits with US Letter slip-sheets & auto-indexed cover sheet.',
  },
];

const TECHNICAL_GUIDE_LINKS = [
  {
    route: '/guides/bates-numbering-best-practices',
    title: 'Bates Numbering Guide',
    label: 'Bates numbering best practices',
    summary: 'Prefixes (SMITH-000001), 6–8 digit zero-padding, safe margins & AEO legends.',
  },
  {
    route: '/guides/how-client-side-redaction-works',
    title: 'How Client-Side Redaction Works',
    label: 'How Client-Side Redaction Works (Technical Deep Dive)',
    summary:
      'Why black-box overlay annotations leak selectable text and how canvas flattening prevents it.',
  },
  {
    route: '/guides/how-to-add-bates-numbers-to-pdf',
    title: 'How to Add Bates Numbers to PDF',
    label: 'How to Add Bates Numbers to a PDF (Rules & Formats)',
    summary: 'Prefix conventions, zero-padding standards, and CM/ECF margin placement.',
  },
  {
    route: '/guides',
    title: 'Legal PDF Guides',
    label: 'All Legal PDF Practice Guides',
    summary: 'Browse all practitioner guides on Bates stamping, redaction, and metadata.',
  },
  {
    route: '/research/state-of-client-side-pdf-security-2026',
    title: 'State of Client-Side PDF Security 2026 Research Report',
    label: '2026 Client-Side PDF Security Report',
    summary: 'Engineering benchmarks on 300-DPI raster redaction, XMP sanitization & zero-upload custody.',
  },
];

function selectRelatedWorkflowLinks(cleanRoute: string) {
  const allCandidates = [...CORE_LEGAL_HUB_LINKS, ...TECHNICAL_GUIDE_LINKS];
  const isRedaction = /redact|hipaa|ssn|pii|financial|medical|foia/.test(cleanRoute);
  const isMetadata = /metadata|sanitize|strip|properties/.test(cleanRoute);
  const isExhibit = /exhibit|merge|sticker|watermark|pleading|photo|margin|compress/.test(cleanRoute);

  const preferredRoutes = isRedaction
    ? [
        '/redact-pdf',
        '/tools/redact-medical-records-pdf',
        '/guides/how-client-side-redaction-works',
        '/sanitize-pdf-metadata',
        '/',
      ]
    : isMetadata
      ? [
          '/sanitize-pdf-metadata',
          '/redact-pdf',
          '/guides/how-client-side-redaction-works',
          '/',
          '/guides',
        ]
      : isExhibit
        ? [
            '/merge-court-exhibits',
            '/',
            '/guides/how-to-add-bates-numbers-to-pdf',
            '/sanitize-pdf-metadata',
            '/guides',
          ]
        : [
            '/',
            '/guides/how-to-add-bates-numbers-to-pdf',
            '/redact-pdf',
            '/sanitize-pdf-metadata',
            '/guides',
          ];

  const seen = new Set<string>();
  const picked: typeof allCandidates = [];

  for (const route of preferredRoutes) {
    if (route === cleanRoute || seen.has(route)) continue;
    const match = allCandidates.find((item) => item.route === route);
    if (match) {
      seen.add(route);
      picked.push(match);
    }
    if (picked.length === 4) return picked;
  }

  for (const item of allCandidates) {
    if (item.route === cleanRoute || seen.has(item.route)) continue;
    seen.add(item.route);
    picked.push(item);
    if (picked.length === 4) break;
  }

  return picked;
}

export const RelatedLegalWorkflowsHub: React.FC<RelatedLegalWorkflowsHubProps> = ({
  currentRoute,
  onNavigateToRoute,
}) => {
  const cleanRoute = currentRoute.replace(/\/+$/, '').toLowerCase() || '/';
  const relatedLinks = selectRelatedWorkflowLinks(cleanRoute);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      data-testid="related-legal-workflows-hub"
      aria-label="Related Legal Workflows"
      className="mt-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-2xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Related Resources</span>
          </div>
          <h2 className="text-xl font-bold text-[#0F172A] mt-1">
            Related Legal Workflows
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-600">
          Client-Side · Zero Server Uploads
        </span>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {relatedLinks.map((item) => (
          <li key={item.route}>
            <a
              href={item.route}
              title={item.title}
              onClick={(e) => handleLink(e, item.route)}
              className="block h-full p-3.5 rounded-xl border bg-[#F8FAFC] border-slate-200 hover:border-[#2563EB]/50 hover:bg-blue-50/30 text-[#0F172A] transition-colors"
            >
              <span className="flex items-center justify-between gap-1 text-xs font-bold">
                <span>{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
              </span>
              <span className="block text-[11px] text-slate-600 mt-1 leading-snug">
                {item.summary}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface HighIntentPresetWorkflowSectionProps {
  route: HighIntentPresetRoute;
}

/**
 * Renders the 500-700 word scannable legal workflow editorial copy and route-matched
 * FAQ accordion/cards below the fold on the 4 high-intent workflow preset routes.
 */
export const HighIntentPresetWorkflowSection: React.FC<
  HighIntentPresetWorkflowSectionProps
> = ({ route }) => {
  const preset = HIGH_INTENT_PRESETS[route];

  return (
    <section
      data-testid="high-intent-preset-editorial"
      aria-label="Legal Workflow Guide and Frequently Asked Questions"
      className="mt-10 space-y-6"
    >
      {/* Active Preset Summary Strip */}
      <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-semibold text-[#0F172A]">
          Active Pre-Configured Settings:
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {preset.presetSummaryChips.map((chip) => (
            <span
              key={chip}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-700"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* "When to use this page" Callout Box & Unique Workflow Example */}
      {(preset.whenToUse || preset.uniqueWorkflowExample) && (
        <div
          data-testid="preset-cluster-differentiation-box"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xs"
        >
          {preset.whenToUse && (
            <div
              data-testid="when-to-use-callout"
              className="p-5 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                When to use this page
              </div>
              <p className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
                {preset.whenToUse}
              </p>
            </div>
          )}

          {preset.uniqueWorkflowExample && (
            <div
              data-testid="unique-workflow-example"
              className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Practitioner Workflow Example
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                {preset.uniqueWorkflowExample.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong className="text-[#0F172A]">Scenario:</strong>{' '}
                {preset.uniqueWorkflowExample.scenario}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong className="text-[#0F172A]">Execution Steps:</strong>{' '}
                {preset.uniqueWorkflowExample.steps}
              </p>
            </div>
          )}

          {preset.clusterCrossLinks && preset.clusterCrossLinks.length > 0 && (
            <div className="pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                Compare Sister Redaction &amp; Metadata Cluster Workflows
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {preset.clusterCrossLinks.map((cl) => (
                  <a
                    key={cl.route}
                    href={cl.route}
                    title={cl.title}
                    className="group p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] transition-colors flex flex-col justify-between gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-[#2563EB] group-hover:underline">
                        {cl.anchorText}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{cl.description}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 500-700 Word Scannable Legal Workflow Editorial */}
      <div className="space-y-5">
        {preset.workflowSections.map((sec) => (
          <div
            key={sec.heading}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-3 shadow-2xs"
          >
            <h2 className="text-xl font-bold text-[#0F172A]">{sec.heading}</h2>
            {sec.paragraphs.map((p) => (
              <p
                key={p.slice(0, 48)}
                className="text-sm sm:text-base text-slate-700 leading-relaxed"
              >
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="pt-1 space-y-2.5">
                {sec.bullets.map((bullet) => (
                  <li
                    key={bullet.slice(0, 40)}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {/* Route-Matched Visible FAQ Section (Synced with QAPage JSON-LD) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Workflow Questions &amp; Compliance Answers</span>
        </div>
        <h2 className="text-xl font-bold text-[#0F172A]">
          Frequently Asked Questions — {preset.h1}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preset.faqs.map((faq) => (
            <div
              key={faq.question}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-[#0F172A]">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
