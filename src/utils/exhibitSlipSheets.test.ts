import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import {
  US_LETTER_HEIGHT_PT,
  US_LETTER_WIDTH_PT,
  generateStandaloneSlipSheetsPdf,
  insertSlipSheetBeforeExhibitPdf,
} from './exhibitSlipSheets';

test('generateStandaloneSlipSheetsPdf creates 8.5x11 US Letter slip sheets for EXHIBIT A, B, C and strips metadata', async () => {
  const res = await generateStandaloneSlipSheetsPdf([
    {
      exhibitId: 'EXHIBIT A',
      description: 'Signed Master Services Agreement',
      caseCaption: 'Smith v. Acme Corp.',
      docketNo: 'Case No. 2:26-cv-01489',
    },
    {
      exhibitId: 'EXHIBIT B',
      description: 'Escrow Wire Confirmation',
      caseCaption: 'Smith v. Acme Corp.',
      docketNo: 'Case No. 2:26-cv-01489',
    },
    {
      exhibitId: 'EXHIBIT C',
      description: 'Board Audit Committee Minutes',
    },
  ]);

  assert.equal(res.pageCount, 3);
  const loaded = await PDFDocument.load(res.bytes);
  assert.equal(loaded.getPageCount(), 3);
  const firstSize = loaded.getPage(0).getSize();
  assert.equal(firstSize.width, US_LETTER_WIDTH_PT);
  assert.equal(firstSize.height, US_LETTER_HEIGHT_PT);
  assert.equal(loaded.getAuthor() || '', '');
  assert.equal(loaded.getCreator() || '', '');
});

test('insertSlipSheetBeforeExhibitPdf prepends US Letter slip sheet before uploaded exhibit pages', async () => {
  const srcDoc = await PDFDocument.create();
  srcDoc.addPage([612, 792]);
  srcDoc.addPage([612, 792]);
  const srcBytes = await srcDoc.save();

  const merged = await insertSlipSheetBeforeExhibitPdf(srcBytes, {
    exhibitId: 'EXHIBIT A',
    description: 'Confidential Settlement Ledger',
    caseCaption: 'Acme Corp. v. Horizon LLC',
    docketNo: 'Case No. 2:26-cv-01489',
  });

  assert.equal(merged.pageCount, 3);
  const loaded = await PDFDocument.load(merged.bytes);
  assert.equal(loaded.getPageCount(), 3);
  assert.equal(loaded.getPage(0).getSize().width, US_LETTER_WIDTH_PT);
  assert.equal(loaded.getPage(0).getSize().height, US_LETTER_HEIGHT_PT);
});
