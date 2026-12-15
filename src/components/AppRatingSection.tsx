import React, { useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import {
  formatRatingValue,
  type AppRatingSummary,
  type StarRating,
} from '../utils/appRatings';

interface AppRatingSectionProps {
  summary: AppRatingSummary;
  userVote: StarRating | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmitRating: (stars: StarRating) => void;
}

const STAR_OPTIONS: readonly StarRating[] = [1, 2, 3, 4, 5];

export const AppRatingSection: React.FC<AppRatingSectionProps> = ({
  summary,
  userVote,
  isSubmitting,
  errorMessage,
  onSubmitRating,
}) => {
  const [selectedStars, setSelectedStars] = useState<StarRating | null>(userVote);
  const [hoveredStars, setHoveredStars] = useState<StarRating | null>(null);

  const activeStars = hoveredStars ?? selectedStars ?? 0;
  const hasRatings = summary.ratingCount > 0;
  const formattedAverage = formatRatingValue(summary.ratingValue);
  const countLabel =
    summary.ratingCount === 1
      ? '1 user rating'
      : `${summary.ratingCount} user ratings`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStars || isSubmitting || userVote !== null) return;
    onSubmitRating(selectedStars);
  };

  return (
    <section
      aria-labelledby="practitioner-ratings-heading"
      data-testid="app-rating-section"
      className="space-y-6"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-600">
          Practitioner Feedback
        </p>
        <h2
          id="practitioner-ratings-heading"
          className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1"
        >
          User Ratings
        </h2>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Live Rating Readout (Synchronized 1:1 with WebApplication AggregateRating JSON-LD) */}
        <div className="md:col-span-5 space-y-2 md:border-r md:border-zinc-200 md:pr-6">
          {hasRatings ? (
            <>
              <div className="flex items-baseline gap-2.5">
                <span
                  data-testid="app-rating-value"
                  className="text-3xl font-semibold tracking-tight text-zinc-950 font-mono tabular-nums"
                >
                  {formattedAverage}
                </span>
                <span className="text-sm text-zinc-600 font-mono tabular-nums">
                  / 5
                </span>
              </div>
              <div
                className="flex items-center gap-1"
                aria-label={`Average rating ${formattedAverage} out of 5 stars`}
              >
                {STAR_OPTIONS.map((star) => {
                  const filled = star <= Math.round(summary.ratingValue);
                  return (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        filled
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-zinc-300'
                      }`}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>
              <p
                data-testid="app-rating-count"
                className="text-xs text-zinc-600 tabular-nums"
              >
                Based on {countLabel} submitted by LegalBates users.
              </p>
            </>
          ) : (
            <>
              <p
                data-testid="app-rating-empty"
                className="text-base font-semibold text-zinc-950"
              >
                No user ratings yet
              </p>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Used LegalBates on a real filing, redaction, or discovery batch?
                Submit an honest 1–5 star rating to help fellow legal professionals.
              </p>
            </>
          )}
        </div>

        {/* Interactive Rating Submission Form */}
        <div className="md:col-span-7">
          {userVote !== null ? (
            <div
              data-testid="app-rating-confirmation"
              className="flex items-start gap-2.5 text-sm text-zinc-800"
            >
              <CheckCircle2
                className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-zinc-950">
                  Thank you for rating LegalBates ({userVote}/5)
                </p>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Your rating is now reflected in the live community average above.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-zinc-900">
                  Rate your experience with LegalBates
                </span>
                <div
                  role="group"
                  aria-label="Choose a star rating from 1 to 5"
                  className="flex items-center gap-1.5"
                  onMouseLeave={() => setHoveredStars(null)}
                >
                  {STAR_OPTIONS.map((star) => {
                    const isHighlighted = star <= activeStars;
                    const isSelected = selectedStars === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} out of 5 stars`}
                        aria-pressed={isSelected}
                        onMouseEnter={() => setHoveredStars(star)}
                        onFocus={() => setHoveredStars(star)}
                        onBlur={() => setHoveredStars(null)}
                        onClick={() => setSelectedStars(star)}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-200 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            isHighlighted
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-zinc-400'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                  {selectedStars !== null && (
                    <span className="ml-2 text-xs font-mono text-zinc-700 tabular-nums">
                      {selectedStars} / 5 selected
                    </span>
                  )}
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs text-red-700">
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!selectedStars || isSubmitting}
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-zinc-950 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-600 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                >
                  {isSubmitting ? 'Saving rating…' : 'Submit rating'}
                </button>
                <span className="text-xs text-zinc-600">
                  No account required · Stored anonymously
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
