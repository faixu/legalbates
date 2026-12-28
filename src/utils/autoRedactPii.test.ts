import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAutoRedactedFileName,
  buildCustomSearchRegex,
  detectPiiMatchesInTextItems,
  groupMatchesByPage,
  summarizeMatchCounts,
  validateAutoRedactPdfInput,
} from './autoRedactPii';
import type { ExtractedTextItem } from './legalWorkflows';

test('validateAutoRedactPdfInput accepts valid PDFs and rejects non-PDF, oversized, and bad headers', () => {
  assert.equal(validateAutoRedactPdfInput('discovery.pdf', 1024, new Uint8Array([0x25, 0x50, 0x44, 0x46])).valid, true);
  assert.equal(validateAutoRedactPdfInput('notes.docx', 1024).valid, false);
  assert.equal(validateAutoRedactPdfInput('empty.pdf', 0).valid, false);
  assert.equal(validateAutoRedactPdfInput('huge.pdf', 51 * 1024 * 1024).valid, false);
  assert.equal(validateAutoRedactPdfInput('fake.pdf', 1024, new Uint8Array([0x50, 0x4b, 0x03, 0x04])).valid, false);
});

test('detectPiiMatchesInTextItems detects SSN, phone, email, date, credit card, and custom keyword/regex', () => {
  const sampleItems: ExtractedTextItem[] = [
    {
      text: 'Client SSN: 123-45-6789 | Phone: (415) 555-0192',
      page: 1,
      x: 0.1,
      y: 0.2,
      width: 0.7,
      height: 0.025,
    },
    {
      text: 'Email: counsel@example.org DOB 04/18/1982',
      page: 1,
      x: 0.1,
      y: 0.28,
      width: 0.65,
      height: 0.025,
    },
    {
      text: 'Card 4111-1111-1111-1111 Matter ACME-99',
      page: 2,
      x: 0.1,
      y: 0.15,
      width: 0.6,
      height: 0.025,
    },
  ];

  const { matches, error } = detectPiiMatchesInTextItems(sampleItems, {
    enabledPatternIds: ['ssn', 'phone', 'email', 'date', 'credit_card'],
    customQuery: 'ACME-\\d+',
    customIsRegex: true,
    customCaseSensitive: false,
  });

  assert.equal(error, undefined);
  const foundTexts = matches.map((m) => m.matchedText);
  assert.ok(foundTexts.includes('123-45-6789'));
  assert.ok(foundTexts.includes('(415) 555-0192'));
  assert.ok(foundTexts.includes('counsel@example.org'));
  assert.ok(foundTexts.includes('04/18/1982'));
  assert.ok(foundTexts.includes('4111-1111-1111-1111'));
  assert.ok(foundTexts.includes('ACME-99'));

  const groups = groupMatchesByPage(matches);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].page, 1);
  assert.equal(groups[1].page, 2);

  // Verify toggling a match off updates approved count
  matches[0].enabled = false;
  const summary = summarizeMatchCounts(matches);
  assert.equal(summary.total, 6);
  assert.equal(summary.approved, 5);
});

test('buildCustomSearchRegex handles literal escaping, case sensitivity, and invalid regex safely', () => {
  const literal = buildCustomSearchRegex('Account #12 (old)', false, false);
  assert.equal(literal.error, undefined);
  assert.ok(literal.regex?.test('account #12 (old)'));

  const sensitive = buildCustomSearchRegex('Secret', false, true);
  assert.equal(sensitive.regex?.test('secret'), false);
  assert.equal(sensitive.regex?.test('Secret'), true);

  const invalid = buildCustomSearchRegex('[unclosed', true, false);
  assert.equal(invalid.regex, null);
  assert.ok(invalid.error);

  const emptyMatch = buildCustomSearchRegex('a*', true, false);
  assert.equal(emptyMatch.regex, null);
  assert.ok(emptyMatch.error);
});

test('buildAutoRedactedFileName appends -auto-redacted.pdf cleanly', () => {
  assert.equal(buildAutoRedactedFileName('Exhibit_A.PDF'), 'Exhibit_A-auto-redacted.pdf');
  assert.equal(buildAutoRedactedFileName('brief'), 'brief-auto-redacted.pdf');
});
