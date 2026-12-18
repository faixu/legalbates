/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * WhoHowWhySection.tsx
 * Nordic Editorial light-mode component presenting clear E-E-A-T transparency:
 * - Who: Named human engineering authorship (Faisal Hassan Dar & Verification Team).
 * - How: Reproducible testing against synthetic PDF fixtures & .gov authorities.
 * - Why: Client confidentiality under ABA Model Rule 1.6 & zero-upload privacy.
 */

import React from 'react';
import {
  ArrowRight,
  CheckCircle,
  ExternalLink,
  FileCode,
  HeartHandshake,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  AUTHOR_PROFILE_ROUTE,
  PRIMARY_AUTHOR,
  TECHNICAL_REVIEWER,
  WHO_HOW_WHY_FRAMEWORK,
} from '../data/authors';
import { PEOPLE_FIRST_DISCLOSURE } from '../data/peopleFirstBenchmarks';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface WhoHowWhySectionProps {
  className?: string;
  onNavigateToRoute?: (route: string) => void;
  compact?: boolean;
}

export const WhoHowWhySection: React.FC<WhoHowWhySectionProps> = ({
  className = '',
  onNavigateToRoute,
  compact = false,
}) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (!onNavigateToRoute) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      data-testid="who-how-why-section"
      aria-label="Editorial Transparency: Who, How, and Why"
      className={`bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden ${className}`}
    >
      <div className="border-b border-slate-200 bg-slate-50/75 p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#047857] text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>People-First Content Standards</span>
          </div>
          <span className="text-xs text-slate-700 font-medium">
            Google Search Central E-E-A-T Self-Assessment
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          {WHO_HOW_WHY_FRAMEWORK.heading}
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          {WHO_HOW_WHY_FRAMEWORK.intro}
        </p>
      </div>

      <div className="p-6 sm:p-7 space-y-6">
        {/* 3 Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* WHO */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Who Created This</span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">{PRIMARY_AUTHOR.name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Authored and engineered by founder {PRIMARY_AUTHOR.name}. Client-side PDF pipelines
                are maintained with automated regression suites by {TECHNICAL_REVIEWER.name}.
                Content is never published by autonomous AI bots.
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <a
                href={AUTHOR_PROFILE_ROUTE}
                title={getDescriptiveLinkTitle(AUTHOR_PROFILE_ROUTE, 'View Faisal Hassan Dar author profile')}
                onClick={(e) => handleNav(e, AUTHOR_PROFILE_ROUTE)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:text-blue-800 transition-colors"
              >
                <span>View Author Profile &amp; Bio</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* HOW */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#047857]">
                <FileCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>How It Was Tested</span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">Reproducible Lab Methodology</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {PEOPLE_FIRST_DISCLOSURE.howStatement}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <a
                href="/about"
                title={getDescriptiveLinkTitle('/about', 'Read our editorial testing policy on about page')}
                onClick={(e) => handleNav(e, '/about')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] hover:text-emerald-800 transition-colors"
              >
                <span>Editorial &amp; Testing Policy</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* WHY */}
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                <HeartHandshake className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Why We Built This</span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">Zero-Upload Client Confidentiality</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {PEOPLE_FIRST_DISCLOSURE.whyStatement}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <a
                href="/privacy"
                title={getDescriptiveLinkTitle('/privacy', 'Review zero-upload privacy architecture')}
                onClick={(e) => handleNav(e, '/privacy')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:text-purple-800 transition-colors"
              >
                <span>Zero-Upload Privacy Policy</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Primary Statutory Authorities */}
        {!compact && (
          <div className="border-t border-slate-200 pt-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide">
              <Scale className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Official Government &amp; Bar Association Primary Authorities</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {PEOPLE_FIRST_DISCLOSURE.statutoryCitations.map((cite) => (
                <a
                  key={cite.name}
                  href={cite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg p-2.5 text-xs transition-colors flex flex-col justify-between"
                  title={`Open official statutory source: ${cite.name}`}
                >
                  <span className="font-medium text-[#0F172A] leading-tight mb-1 flex items-start justify-between gap-1">
                    <span>{cite.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                  </span>
                  <span className="text-[10px] text-slate-600">{cite.authority}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
