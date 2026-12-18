/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Dedicated Author ProfilePage component (/author/faisal-hassan-dar) aligned with
 * Google Search Central ProfilePage structured data guidelines.
 */

import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  ExternalLink,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  AUTHOR_PROFILE_ROUTE,
  EDITORIAL_REVIEW_POLICY,
  OFFICIAL_STATUTORY_URLS,
  PRIMARY_AUTHOR,
  TECHNICAL_REVIEWER,
  getEditorialDatesForRoute,
} from '../data/authors';
import { GUIDE_HUB_ARTICLES } from '../data/seoRoutesRegistry';
import { RESEARCH_REPORT_CONTENT, RESEARCH_REPORT_ROUTE } from '../data/researchReport';
import { getDescriptiveLinkTitle } from '../data/linkTitles';
import { ToolBreadcrumbs } from './InternalLinkingSection';

interface AuthorProfilePageProps {
  onNavigateToRoute: (route: string) => void;
}

export const AuthorProfilePage: React.FC<AuthorProfilePageProps> = ({
  onNavigateToRoute,
}) => {
  const profileDates = getEditorialDatesForRoute(AUTHOR_PROFILE_ROUTE);

  const handleInternalNav = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publishedWorks = [
    {
      route: RESEARCH_REPORT_ROUTE,
      title: RESEARCH_REPORT_CONTENT.h1,
      badge: '2026 Engineering Report',
      summary: RESEARCH_REPORT_CONTENT.subtitle,
      dates: getEditorialDatesForRoute(RESEARCH_REPORT_ROUTE),
    },
    {
      route: '/guides/bates-numbering-best-practices',
      title: 'Bates Numbering Best Practices for Litigation & Discovery',
      badge: 'Standards Guide',
      summary:
        'Prefix conventions, 6–8 digit zero-padding rules, 36pt CM/ECF safe margins, and Confidential / AEO protective legends.',
      dates: getEditorialDatesForRoute('/guides/bates-numbering-best-practices'),
    },
    ...GUIDE_HUB_ARTICLES.map((art) => ({
      route: `/guides/${art.slug}`,
      title: art.title,
      badge: art.categoryBadge,
      summary: art.summary,
      dates: getEditorialDatesForRoute(`/guides/${art.slug}`, art.dateModified),
    })),
  ];

  return (
    <article
      data-testid="author-profile-page"
      className="max-w-4xl mx-auto space-y-8 pb-8"
    >
      <ToolBreadcrumbs route={AUTHOR_PROFILE_ROUTE} onNavigate={onNavigateToRoute} />

      {/* Author Identity Hero */}
      <header className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-semibold">
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Author Profile · @{PRIMARY_AUTHOR.alternateName}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight leading-tight">
              {PRIMARY_AUTHOR.name}
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-700">
              {PRIMARY_AUTHOR.role}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://github.com/faixu"
              target="_blank"
              rel="noopener noreferrer"
              title="Faisal Hassan Dar on GitHub"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>GitHub (@faixu)</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/faixu/legal-pdf-tools"
              target="_blank"
              rel="noopener noreferrer"
              title="LegalBates Source Repository on GitHub"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span>LegalBates Repo</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://youtube.com/shorts/How2JmGHaRA?feature=share"
              target="_blank"
              rel="noopener noreferrer"
              title="LegalBates on YouTube"
              aria-label="LegalBates on YouTube"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span>YouTube</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://x.com/legalbates"
              target="_blank"
              rel="noopener noreferrer"
              title="LegalBates on X"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span>X (@legalbates)</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/company/legal-pdf-tools"
              target="_blank"
              rel="noopener noreferrer"
              title="LegalBates on LinkedIn"
              aria-label="LegalBates on LinkedIn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.instagram.com/legalpdftools/"
              target="_blank"
              rel="noopener noreferrer"
              title="LegalBates on Instagram"
              aria-label="LegalBates on Instagram"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] transition-colors"
            >
              <span>Instagram</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {PRIMARY_AUTHOR.bio}
        </p>

        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
          <strong className="text-[#0F172A]">Technical Focus:</strong> {PRIMARY_AUTHOR.credentials}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>
              Profile created{' '}
              <time dateTime={profileDates.publishedDateTimeIso} className="font-semibold text-[#0F172A]">
                {profileDates.publishedLabel}
              </time>
              {' · '}Last updated:{' '}
              <time dateTime={profileDates.updatedDateTimeIso} className="font-semibold text-[#0F172A]">
                {profileDates.updatedLabel}
              </time>
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold text-[#0F172A]">
              {publishedWorks.length} Published Guides &amp; Reports
            </span>
            <a
              href="/about"
              title={getDescriptiveLinkTitle('/about', 'About LegalBates')}
              onClick={(e) => handleInternalNav(e, '/about')}
              className="font-semibold text-[#2563EB] hover:underline"
            >
              About LegalBates
            </a>
            <a
              href="/contact"
              title={getDescriptiveLinkTitle('/contact', 'Contact LegalBates')}
              onClick={(e) => handleInternalNav(e, '/contact')}
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Contact
            </a>
          </div>
        </div>
      </header>

      {/* Published Guides & Technical Research (Synced 1:1 with ProfilePage.hasPart) */}
      <section
        data-testid="author-published-works"
        aria-labelledby="author-published-works-heading"
        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            <h2 id="author-published-works-heading" className="text-xl font-bold text-[#0F172A]">
              Published Legal PDF Guides &amp; Engineering Research ({publishedWorks.length})
            </h2>
          </div>
          <a
            href="/guides"
            title={getDescriptiveLinkTitle('/guides', 'Legal PDF Guides')}
            onClick={(e) => handleInternalNav(e, '/guides')}
            className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
          >
            <span>All Practice Guides</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publishedWorks.map((work) => (
            <div
              key={work.route}
              className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-3 hover:border-[#2563EB]/60 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  {work.badge}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
                  <a
                    href={work.route}
                    title={getDescriptiveLinkTitle(work.route, work.title)}
                    onClick={(e) => handleInternalNav(e, work.route)}
                    className="hover:text-[#2563EB] hover:underline"
                  >
                    {work.title}
                  </a>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {work.summary}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span>Updated {work.dates.updatedLabel}</span>
                <a
                  href={work.route}
                  title={getDescriptiveLinkTitle(work.route, work.title)}
                  onClick={(e) => handleInternalNav(e, work.route)}
                  className="font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial Verification Standards */}
      <section
        aria-labelledby="author-verification-heading"
        className="bg-blue-50/60 border border-blue-200 rounded-2xl p-6 space-y-3"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          <h2 id="author-verification-heading" className="text-base font-bold text-[#0F172A]">
            {EDITORIAL_REVIEW_POLICY.heading} ({TECHNICAL_REVIEWER.name})
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {EDITORIAL_REVIEW_POLICY.summary}
        </p>
        <ul className="space-y-1.5">
          {EDITORIAL_REVIEW_POLICY.standards.map((std) => (
            <li key={std} className="flex items-start gap-2 text-xs text-[#0F172A] leading-relaxed">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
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
            <span>HIPAA Safe Harbor (hhs.gov)</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>
    </article>
  );
};
