import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PLEADING_PAPER_CONFIG,
  buildPleadingPaperFileName,
  clampPleadingPageCount,
  computePleadingPaperLayout,
  generatePleadingPaperPdf,
  splitAttorneyBlockLines,
} from './pleadingPaper';

test('computePleadingPaperLayout produces California double rule 28-line and Federal 26/28-line geometry', () => {
  const ca = computePleadingPaperLayout({ presetId: 'ca-28' });
  assert.equal(ca.pageWidthPt, 612);
  assert.equal(ca.pageHeightPt, 792);
  assert.equal(ca.lineCount, 28);
  assert.ok(ca.leftRuleInnerX !== null && ca.leftRuleInnerX > ca.leftRuleOuterX);
  assert.equal(ca.lineBaselinesFromTopPt.length, 28);

  const fed28 = computePleadingPaperLayout({ presetId: 'fed-28' });
  assert.equal(fed28.leftRuleInnerX, null);
  assert.equal(fed28.lineCount, 28);

  const fed26 = computePleadingPaperLayout({ presetId: 'fed-26' });
  assert.equal(fed26.lineCount, 26);
  assert.equal(fed26.lineBaselinesFromTopPt.length, 26);
});

test('clampPleadingPageCount enforces 1 to 25 blank pages', () => {
  assert.equal(clampPleadingPageCount(0), 1);
  assert.equal(clampPleadingPageCount(-3), 1);
  assert.equal(clampPleadingPageCount(5.6), 6);
  assert.equal(clampPleadingPageCount(99), 25);
});

test('splitAttorneyBlockLines formats name, bar number, multiline address, phone, and email', () => {
  const lines = splitAttorneyBlockLines({
    ...DEFAULT_PLEADING_PAPER_CONFIG,
    attorneyName: 'Jane Doe, Esq.',
    barNumber: '123456',
    address: '100 Main St\nSuite 400\nSan Francisco, CA 94105',
    phone: '(415) 555-0100',
    email: 'jdoe@firm.example',
  });
  assert.equal(lines[0], 'Jane Doe, Esq. (SBN 123456)');
  assert.equal(lines.length, 6);
});

test('generatePleadingPaperPdf creates a valid multi-page vector PDF in Node', async () => {
  const bytes = await generatePleadingPaperPdf({
    ...DEFAULT_PLEADING_PAPER_CONFIG,
    attorneyName: 'Jane Doe, Esq.',
    barNumber: '987654',
    plaintiff: 'ACME Corp.',
    defendant: 'Beta LLC',
    caseNumber: '26-CV-00412',
    documentTitle: 'Motion to Compel Discovery',
    footerTitle: 'Motion to Compel',
    pageCount: 3,
  });

  assert.ok(bytes.byteLength > 1000);
  const header = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  assert.equal(header, '%PDF');

  const fileName = buildPleadingPaperFileName({
    ...DEFAULT_PLEADING_PAPER_CONFIG,
    documentTitle: 'Motion to Compel Discovery',
  });
  assert.equal(fileName, 'motion-to-compel-discovery-ca-28.pdf');
});
