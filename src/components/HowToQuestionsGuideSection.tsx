/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive Legal PDF How-To Questions Explorer rendered on
 * /guides/legal-pdf-how-to-questions with category filtering, search,
 * step-by-step instructions, and direct tool launch links.
 */

import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, Search } from 'lucide-react';
import {
  HOW_TO_QUESTIONS_CATALOG,
  HOW_TO_QUESTION_CATEGORIES,
  type HowToQuestionCategory,
} from '../data/howToQuestionsCatalog';

interface HowToQuestionsGuideSectionProps {
  onNavigateToRoute: (route: string) => void;
}

export const HowToQuestionsGuideSection: React.FC<HowToQuestionsGuideSectionProps> = ({
  onNavigateToRoute,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | HowToQuestionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HOW_TO_QUESTIONS_CATALOG.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.steps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      data-testid="how-to-questions-explorer"
      aria-label={`${HOW_TO_QUESTIONS_CATALOG.length} Legal PDF How-To Questions and Step-by-Step Answers`}
      className="max-w-4xl mx-auto bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Practitioner Q&amp;A Knowledge Index</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
            Browse All {HOW_TO_QUESTIONS_CATALOG.length} Legal PDF How-To Questions ({filteredQuestions.length} Shown)
          </h2>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Filter ${HOW_TO_QUESTIONS_CATALOG.length} questions (e.g., SSN, CM/ECF)...`}
            aria-label={`Filter ${HOW_TO_QUESTIONS_CATALOG.length} legal PDF how-to questions`}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#F8FAFC] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="group"
        aria-label="Filter questions by legal PDF category"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
            selectedCategory === 'All'
              ? 'bg-[#2563EB] text-white border-[#2563EB]'
              : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#2563EB]'
          }`}
        >
          All ({HOW_TO_QUESTIONS_CATALOG.length})
        </button>
        {HOW_TO_QUESTION_CATEGORIES.map((category) => {
          const count = HOW_TO_QUESTIONS_CATALOG.filter((item) => item.category === category).length;
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#2563EB]'
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0F172A]">
            No questions matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Reset filter to view all {HOW_TO_QUESTIONS_CATALOG.length} questions
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((item) => (
            <article
              key={item.id}
              id={`qa-${item.number}`}
              data-testid={`how-to-question-${item.number}`}
              className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  <span>Q{String(item.number).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                </span>
                <a
                  href={item.toolRoute}
                  title={item.toolTitle}
                  onClick={(e) => handleRouteClick(e, item.toolRoute)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline"
                >
                  <span>{item.toolLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">{item.question}</h3>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {item.shortAnswer}
              </p>
              <ol className="space-y-1.5 pt-1">
                {item.steps.map((stepText, idx) => (
                  <li
                    key={stepText}
                    className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#0F172A]">Step {idx + 1}:</strong> {stepText}
                    </span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
