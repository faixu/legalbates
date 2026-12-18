/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Official Google Favorites (Preferred Sources) & Channel Connections widget.
 * Renders the async Google publisher.js button alongside accessible links to
 * LegalBates reference workflows in Nordic Editorial styling.
 */

import React from 'react';
import { BookmarkCheck, Youtube, ExternalLink } from 'lucide-react';
import { getDescriptiveLinkTitle } from '../data/linkTitles';

interface GoogleFavoritesCardProps {
  heading?: string;
  description?: string;
  onNavigateToRoute?: (route: string) => void;
  compact?: boolean;
}

export const GoogleFavoritesCard: React.FC<GoogleFavoritesCardProps> = ({
  heading = 'Follow LegalBates in Google Search & Channels',
  description = 'Save LegalBates as a Preferred Source in Google or follow our engineering repository and video walkthroughs for FRCP, HIPAA, and browser-RAM updates.',
  onNavigateToRoute,
  compact = false,
}) => {
  const youtubeUrl = 'https://youtube.com/shorts/How2JmGHaRA?feature=share';
  const youtubeTitle = getDescriptiveLinkTitle(youtubeUrl, 'LegalBates on YouTube');
  const authorTitle = getDescriptiveLinkTitle('/author/faisal-hassan-dar', 'Author Profile');

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (!onNavigateToRoute) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside
      data-testid="google-favorites-widget"
      aria-label={heading}
      className={`rounded-2xl border border-slate-200 bg-[#F8FAFC] ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      } flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left`}
    >
      <div className="space-y-1.5 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
          <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Preferred Source &amp; Channel Connections</span>
        </div>
        <h2 className="text-sm sm:text-base font-bold text-[#0F172A]">{heading}</h2>
        <p className="text-xs text-[#475569] leading-relaxed">{description}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-semibold">
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={youtubeTitle}
            aria-label={youtubeTitle}
            className="inline-flex items-center gap-1 text-[#1D4ED8] hover:underline"
          >
            <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
            <span>YouTube Walkthrough</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <a
            href="/author/faisal-hassan-dar"
            title={authorTitle}
            onClick={(e) => handleNav(e, '/author/faisal-hassan-dar')}
            className="text-slate-700 hover:text-[#1D4ED8] hover:underline"
          >
            Engineer Profile &amp; Source Code
          </a>
        </div>
      </div>

      <div className="shrink-0 flex flex-col items-start sm:items-end gap-1.5">
        <div
          className="min-h-[36px] inline-flex items-center"
          {...({
            'google-favorites-btn': '',
            'data-theme': 'light',
            'data-lang': 'en',
            'data-label': 'source',
          } as Record<string, string>)}
        />
        <span className="text-[11px] text-slate-500">
          Powered by Google Search Favorites
        </span>
      </div>
    </aside>
  );
};
