/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable E-E-A-T Author & Technical Reviewer Attribution Component.
 * Supports compact inline bylines for Guide, Pillar Hub, Comparison, and Research pages,
 * plus full bios and Editorial Review Policy panels for About / Trust routes.
 */

import React from 'react';
import { Award, Calendar, CheckCircle2, ExternalLink, FileCheck2, ShieldCheck } from 'lucide-react';
import {
  AUTHOR_PROFILE_ROUTE,
  EDITORIAL_REVIEW_POLICY,
  OFFICIAL_STATUTORY_URLS,
  PRIMARY_AUTHOR,
  TECHNICAL_REVIEWER,
  getEditorialDatesForRoute,
} from '../data/authors';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface AuthorBylineBannerProps {
  variant?: 'compact' | 'full';
  route?: string;
  onNavigateToRoute?: (route: string) => void;
  updatedLabel?: string;
  updatedIso?: string;
  reviewedLabel?: string;
  className?: string;
}

function handleInternalNav(
  e: React.MouseEvent<HTMLAnchorElement>,
  route: string,
  onNavigate?: (r: string) => void
) {
  if (!onNavigate) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  onNavigate(route);
}

export const AuthorBylineBanner: React.FC<AuthorBylineBannerProps> = ({
  variant = 'compact',
  route,
  onNavigateToRoute,
  updatedLabel,
  updatedIso,
  reviewedLabel,
  className = '',
}) => {
  const routeDates = getEditorialDatesForRoute(route, updatedIso);
  const resolvedUpdatedIso = updatedIso || routeDates.updatedIso;
  const resolvedUpdatedLabel = updatedLabel || routeDates.updatedLabel;
  const resolvedReviewedLabel = reviewedLabel || routeDates.reviewedLabel;
  if (variant === 'full') {
    return (
      <section
        data-testid="editorial-trust-full-panel"
        aria-label="Editorial Authorship, Engineering Credentials, and Review Policy"
        className={`max-w-4xl mx-auto space-y-6 ${className}`}
      >
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                  Author &amp; Technical Verification Process
                </h2>
                <p className="text-xs text-[#475569]">
                  Published <time dateTime={routeDates.publishedDateTimeIso} className="font-semibold text-[#0F172A]">{routeDates.publishedLabel}</time> · Last updated:{' '}
                  <time dateTime={routeDates.updatedDateTimeIso} className="font-semibold text-[#0F172A]">{resolvedUpdatedLabel}</time>
                </p>
              </div>
            </div>
            <a
              href="/research/state-of-client-side-pdf-security-2026"
              title={getDescriptiveLinkTitle(
                '/research/state-of-client-side-pdf-security-2026',
                '2026 Client-Side PDF Security Report'
              )}
              onClick={(e) =>
                handleInternalNav(
                  e,
                  '/research/state-of-client-side-pdf-security-2026',
                  onNavigateToRoute
                )
              }
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Read 2026 Client-Side PDF Security Report →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <article id="lead-engineer" className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 scroll-mt-20">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                Primary Author
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                <a
                  href={AUTHOR_PROFILE_ROUTE}
                  title={getDescriptiveLinkTitle(AUTHOR_PROFILE_ROUTE, PRIMARY_AUTHOR.name)}
                  onClick={(e) => handleInternalNav(e, AUTHOR_PROFILE_ROUTE, onNavigateToRoute)}
                  className="hover:text-[#2563EB] hover:underline transition-colors"
                >
                  {PRIMARY_AUTHOR.name}
                </a>
              </h3>
              <p className="text-xs font-semibold text-[#334155]">
                {PRIMARY_AUTHOR.role}
              </p>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {PRIMARY_AUTHOR.bio}
              </p>
              <p className="text-xs text-[#334155] leading-relaxed pt-1 border-t border-slate-200/70">
                <strong className="text-[#0F172A]">Domain Focus:</strong>{' '}
                {PRIMARY_AUTHOR.credentials}
              </p>
              <div className="pt-1">
                <a
                  href={AUTHOR_PROFILE_ROUTE}
                  title={getDescriptiveLinkTitle(AUTHOR_PROFILE_ROUTE, PRIMARY_AUTHOR.name)}
                  onClick={(e) => handleInternalNav(e, AUTHOR_PROFILE_ROUTE, onNavigateToRoute)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  View Author Profile &amp; Published Guides →
                </a>
              </div>
            </article>

            <article id="editorial-review-team" className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 space-y-2 scroll-mt-20">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Verification Process
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">
                {TECHNICAL_REVIEWER.name}
              </h3>
              <p className="text-xs font-semibold text-[#334155]">
                {TECHNICAL_REVIEWER.role}
              </p>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {TECHNICAL_REVIEWER.bio}
              </p>
              <p className="text-xs text-[#334155] leading-relaxed pt-1 border-t border-slate-200/70">
                <strong className="text-[#0F172A]">Verification Scope:</strong>{' '}
                {TECHNICAL_REVIEWER.credentials}
              </p>
            </article>
          </div>

          <div className="p-5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#0F172A]">
                {EDITORIAL_REVIEW_POLICY.heading}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              {EDITORIAL_REVIEW_POLICY.summary}
            </p>
            <ul className="space-y-1.5">
              {EDITORIAL_REVIEW_POLICY.standards.map((std) => (
                <li
                  key={std}
                  className="flex items-start gap-2 text-xs text-[#0F172A] leading-relaxed"
                >
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{std}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-blue-200/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <span className="font-semibold text-[#0F172A]">Primary Government Sources:</span>
              <a
                href={OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2}
                target="_blank"
                rel="noopener noreferrer"
                title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.FRCP_RULE_5_2, 'FRCP Rule 5.2')}
                className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>FRCP Rule 5.2 (uscourts.gov)</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR}
                target="_blank"
                rel="noopener noreferrer"
                title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.HIPAA_SAFE_HARBOR, 'HIPAA Safe Harbor')}
                className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>HIPAA Safe Harbor 45 CFR § 164.514 (hhs.gov)</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902}
                target="_blank"
                rel="noopener noreferrer"
                title={getDescriptiveLinkTitle(OFFICIAL_STATUTORY_URLS.FRE_RULE_901_902, 'FRE 901 & 902')}
                className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>FRE 901 / 902 (uscourts.gov)</span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      data-testid="author-byline-banner"
      className={`p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-left space-y-2 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#0F172A]">
          <span className="font-bold">
            By{' '}
            <a
              href={AUTHOR_PROFILE_ROUTE}
              title={getDescriptiveLinkTitle(AUTHOR_PROFILE_ROUTE, PRIMARY_AUTHOR.name)}
              onClick={(e) => handleInternalNav(e, AUTHOR_PROFILE_ROUTE, onNavigateToRoute)}
              className="text-[#0F172A] underline decoration-slate-300 underline-offset-2 hover:text-[#2563EB] hover:decoration-[#2563EB] transition-colors"
            >
              {PRIMARY_AUTHOR.name}
            </a>
          </span>
          <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
          <span className="text-[#475569]">{PRIMARY_AUTHOR.role}</span>
          <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
          <a
            href="/about"
            title={getDescriptiveLinkTitle('/about', 'About LegalBates')}
            onClick={(e) => handleInternalNav(e, '/about', onNavigateToRoute)}
            className="font-semibold text-[#2563EB] hover:underline"
          >
            Editorial Policy
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          <span>
            Published{' '}
            <time dateTime={routeDates.publishedDateTimeIso} className="font-semibold text-[#0F172A]">
              {routeDates.publishedLabel}
            </time>
            {' · '}Last updated:{' '}
            <time dateTime={routeDates.updatedDateTimeIso} className="font-semibold text-[#0F172A]">
              {resolvedUpdatedLabel}
            </time>
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FileCheck2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
          <span>
            Verified by <strong className="text-[#0F172A]">{TECHNICAL_REVIEWER.name}</strong>
          </span>
        </span>
      </div>
    </div>
  );
};
