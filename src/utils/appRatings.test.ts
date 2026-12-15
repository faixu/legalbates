import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendVoteToSummary,
  buildAggregateRatingSchema,
  computeRatingSummaryFromVotes,
  EMPTY_APP_RATING_SUMMARY,
  validateStarRating,
} from './appRatings';

test('validateStarRating accepts only integers 1..5', () => {
  for (const valid of [1, 2, 3, 4, 5]) {
    assert.equal(validateStarRating(valid), true);
  }
  for (const invalid of [0, 6, -1, 4.5, '5', null, undefined, NaN]) {
    assert.equal(validateStarRating(invalid), false);
  }
});

test('computeRatingSummaryFromVotes calculates accurate rounded average and distribution', () => {
  const empty = computeRatingSummaryFromVotes([]);
  assert.deepEqual(empty, EMPTY_APP_RATING_SUMMARY);

  const summary = computeRatingSummaryFromVotes([5, 5, 4, 5, 4]);
  assert.equal(summary.ratingCount, 5);
  assert.equal(summary.ratingValue, 4.6);
  assert.equal(summary.bestRating, '5');
  assert.equal(summary.worstRating, '1');
  assert.deepEqual(summary.distribution, { 1: 0, 2: 0, 3: 0, 4: 2, 5: 3 });
});

test('appendVoteToSummary increments distribution and recalculates ratingValue accurately', () => {
  const first = appendVoteToSummary(EMPTY_APP_RATING_SUMMARY, 5);
  assert.equal(first.ratingCount, 1);
  assert.equal(first.ratingValue, 5);

  const second = appendVoteToSummary(first, 4);
  assert.equal(second.ratingCount, 2);
  assert.equal(second.ratingValue, 4.5);
  assert.deepEqual(second.distribution, { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1 });
});

test('buildAggregateRatingSchema omits AggregateRating when ratingCount is 0 and emits valid schema when >= 1', () => {
  assert.equal(buildAggregateRatingSchema(EMPTY_APP_RATING_SUMMARY), undefined);
  assert.equal(buildAggregateRatingSchema(null), undefined);

  const populated = computeRatingSummaryFromVotes([5, 5, 4]);
  const schema = buildAggregateRatingSchema(populated);
  assert.deepEqual(schema, {
    '@type': 'AggregateRating',
    ratingValue: '4.7',
    ratingCount: 3,
    bestRating: '5',
    worstRating: '1',
  });
});
