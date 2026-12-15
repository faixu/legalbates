/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Shared, honest user rating model & Schema.org AggregateRating builder.
 * Never fabricates ratings: AggregateRating is emitted ONLY when ratingCount >= 1
 * and always stays synchronized 1:1 with the visible rating UI.
 */

export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface AppRatingSummary {
  ratingValue: number;
  ratingCount: number;
  bestRating: '5';
  worstRating: '1';
  distribution: Record<StarRating, number>;
}

export const EMPTY_APP_RATING_SUMMARY: AppRatingSummary = {
  ratingValue: 0,
  ratingCount: 0,
  bestRating: '5',
  worstRating: '1',
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

export function validateStarRating(value: unknown): value is StarRating {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export function computeRatingSummaryFromVotes(votes: number[]): AppRatingSummary {
  const distribution: Record<StarRating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;
  let count = 0;

  for (const vote of votes) {
    if (validateStarRating(vote)) {
      distribution[vote] += 1;
      sum += vote;
      count += 1;
    }
  }

  if (count === 0) {
    return {
      ratingValue: 0,
      ratingCount: 0,
      bestRating: '5',
      worstRating: '1',
      distribution,
    };
  }

  const average = Math.round((sum / count) * 10) / 10;
  return {
    ratingValue: average,
    ratingCount: count,
    bestRating: '5',
    worstRating: '1',
    distribution,
  };
}

export function appendVoteToSummary(
  current: AppRatingSummary,
  stars: StarRating
): AppRatingSummary {
  const nextDist: Record<StarRating, number> = {
    1: current.distribution[1] || 0,
    2: current.distribution[2] || 0,
    3: current.distribution[3] || 0,
    4: current.distribution[4] || 0,
    5: current.distribution[5] || 0,
  };
  nextDist[stars] += 1;

  const totalCount =
    nextDist[1] + nextDist[2] + nextDist[3] + nextDist[4] + nextDist[5];
  const weightedSum =
    nextDist[1] * 1 +
    nextDist[2] * 2 +
    nextDist[3] * 3 +
    nextDist[4] * 4 +
    nextDist[5] * 5;
  const average = totalCount > 0 ? Math.round((weightedSum / totalCount) * 10) / 10 : 0;

  return {
    ratingValue: average,
    ratingCount: totalCount,
    bestRating: '5',
    worstRating: '1',
    distribution: nextDist,
  };
}

export function isValidAppRatingSummary(value: unknown): value is AppRatingSummary {
  if (!value || typeof value !== 'object') return false;
  const rec = value as Record<string, unknown>;
  if (
    typeof rec.ratingValue !== 'number' ||
    typeof rec.ratingCount !== 'number' ||
    !Number.isInteger(rec.ratingCount) ||
    rec.ratingCount < 0
  ) {
    return false;
  }
  if (rec.ratingCount > 0 && (rec.ratingValue < 1 || rec.ratingValue > 5)) {
    return false;
  }
  return Boolean(rec.distribution && typeof rec.distribution === 'object');
}

export function formatRatingValue(ratingValue: number): string {
  return ratingValue.toFixed(1);
}

/**
 * Builds a valid Schema.org AggregateRating node strictly when real ratings exist
 * (ratingCount >= 1). Returns undefined when no ratings exist so invalid 0-count
 * or fabricated AggregateRating blocks are never emitted.
 */
export function buildAggregateRatingSchema(
  summary?: AppRatingSummary | null
): Record<string, unknown> | undefined {
  if (
    !summary ||
    !Number.isInteger(summary.ratingCount) ||
    summary.ratingCount < 1 ||
    typeof summary.ratingValue !== 'number' ||
    summary.ratingValue < 1 ||
    summary.ratingValue > 5
  ) {
    return undefined;
  }

  return {
    '@type': 'AggregateRating',
    ratingValue: formatRatingValue(summary.ratingValue),
    ratingCount: summary.ratingCount,
    bestRating: summary.bestRating || '5',
    worstRating: summary.worstRating || '1',
  };
}
