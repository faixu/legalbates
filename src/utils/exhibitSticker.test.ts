import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import {
  DEFAULT_EXHIBIT_STICKER_CONFIG,
  EXHIBIT_PARTY_PRESETS,
  EXHIBIT_PARTY_STYLES,
  calculateExhibitStickerPdfRect,
  formatExhibitStickerSummary,
  getExhibitPartyStyle,
  resolveExhibitStampStyle,
  resolveExhibitStickerDimensionsPt,
  type ExhibitStickerConfig,
} from './exhibitSticker';
import { exportExhibitStickerPdf } from './pdfEngine';

test('Exhibit Sticker party palettes & One-Click Presets match Nordic court color tokens', () => {
  assert.equal(EXHIBIT_PARTY_STYLES.PLAINTIFF.dropdownLabel, "PLAINTIFF'S");
  assert.equal(EXHIBIT_PARTY_STYLES.PLAINTIFF.headerHex, '#D97706');
  assert.equal(EXHIBIT_PARTY_STYLES.PLAINTIFF.bodyHex, '#FFFBEB');

  assert.equal(EXHIBIT_PARTY_STYLES.DEFENDANT.dropdownLabel, "DEFENDANT'S");
  assert.equal(EXHIBIT_PARTY_STYLES.DEFENDANT.headerHex, '#1E3A8A');

  assert.equal(EXHIBIT_PARTY_STYLES.JOINT.dropdownLabel, 'JOINT');
  assert.equal(EXHIBIT_PARTY_STYLES.JOINT.headerHex, '#047857');

  assert.equal(EXHIBIT_PARTY_STYLES.COURT.dropdownLabel, 'COURT');
  assert.equal(EXHIBIT_PARTY_STYLES.COURT.headerHex, '#0F172A');

  assert.equal(getExhibitPartyStyle('COURT').headerText, 'COURT');

  assert.equal(EXHIBIT_PARTY_PRESETS.length, 4);
  const defendantPreset = EXHIBIT_PARTY_PRESETS.find((p) => p.party === 'DEFENDANT');
  assert.ok(defendantPreset);
  assert.equal(defendantPreset.exhibitId, 'EXHIBIT 1');
  assert.equal(defendantPreset.headerHex, '#1E3A8A');
  assert.equal(resolveExhibitStampStyle(DEFAULT_EXHIBIT_STICKER_CONFIG), 'classic-box');
});

test('calculateExhibitStickerPdfRect positions Bottom Right, Bottom Left, Top Right and custom dragged coords safely', () => {
  const pageW = 612;
  const pageH = 792;
  const stickerW = 152;
  const stickerH = 68;

  const br = calculateExhibitStickerPdfRect(pageW, pageH, stickerW, stickerH, 'bottom-right', 28);
  assert.equal(br.x, 612 - 152 - 28);
  assert.equal(br.y, 28);

  const bl = calculateExhibitStickerPdfRect(pageW, pageH, stickerW, stickerH, 'bottom-left', 28);
  assert.equal(bl.x, 28);
  assert.equal(bl.y, 28);

  const tr = calculateExhibitStickerPdfRect(pageW, pageH, stickerW, stickerH, 'top-right', 28);
  assert.equal(tr.x, 612 - 152 - 28);
  assert.equal(tr.y, 792 - 68 - 28);

  // Custom dragged position is converted from top-left normalized to pdf-lib bottom-left and clamped
  const custom = calculateExhibitStickerPdfRect(pageW, pageH, stickerW, stickerH, 'bottom-right', 28, {
    xNorm: 0.25,
    yNorm: 0.25,
  });
  assert.equal(custom.x, Number((0.25 * 612).toFixed(2)));
  assert.equal(custom.y, Number((792 - 0.25 * 792 - 68).toFixed(2)));

  // Out-of-bounds custom drag clamps neatly inside page bounds
  const clamped = calculateExhibitStickerPdfRect(pageW, pageH, stickerW, stickerH, 'bottom-right', 28, {
    xNorm: 0.99,
    yNorm: 0.99,
  });
  assert.equal(clamped.x, 612 - 152 - 8);
  assert.equal(clamped.y, 8);
});

test('resolveExhibitStickerDimensionsPt & formatExhibitStickerSummary reflect optional docket caption', () => {
  const withDocket = resolveExhibitStickerDimensionsPt(DEFAULT_EXHIBIT_STICKER_CONFIG);
  const compact = resolveExhibitStickerDimensionsPt({
    ...DEFAULT_EXHIBIT_STICKER_CONFIG,
    showDocketNo: false,
  });
  assert.ok(withDocket.height > compact.height);
  assert.equal(
    formatExhibitStickerSummary(DEFAULT_EXHIBIT_STICKER_CONFIG),
    'PLAINTIFF EXHIBIT A · Case No. 2:26-cv-01489'
  );
  assert.equal(
    formatExhibitStickerSummary({ ...DEFAULT_EXHIBIT_STICKER_CONFIG, showDocketNo: false }),
    'PLAINTIFF EXHIBIT A'
  );
});

test('exportExhibitStickerPdf burns both classic-box and clean-vector exhibit stamps onto PDF pages with pdf-lib', async () => {
  const doc = await PDFDocument.create();
  doc.addPage([612, 792]);
  doc.addPage([612, 792]);
  const srcBytes = await doc.save();

  const configAll: ExhibitStickerConfig = {
    party: 'DEFENDANT',
    exhibitId: 'EXHIBIT 1',
    docketNo: 'Case No. 2:26-cv-01489',
    showDocketNo: true,
    position: 'bottom-left',
    stampStyle: 'classic-box',
    applyToAllPages: true,
    customCoords: null,
  };
  const resultAll = await exportExhibitStickerPdf(srcBytes, configAll);
  assert.equal(resultAll.pageCount, 2);
  assert.equal(resultAll.stampedPages, 2);
  assert.ok(resultAll.bytes.length > srcBytes.length);

  const loadedAll = await PDFDocument.load(resultAll.bytes);
  assert.equal(loadedAll.getPageCount(), 2);

  // Clean vector transparent stamp style
  const resultCleanVector = await exportExhibitStickerPdf(srcBytes, {
    ...configAll,
    stampStyle: 'clean-vector',
  });
  assert.equal(resultCleanVector.stampedPages, 2);
  assert.equal(resultCleanVector.pageCount, 2);
  const loadedClean = await PDFDocument.load(resultCleanVector.bytes);
  assert.equal(loadedClean.getPageCount(), 2);

  // Page 1 only mode
  const resultPageOne = await exportExhibitStickerPdf(srcBytes, {
    ...configAll,
    applyToAllPages: false,
  });
  assert.equal(resultPageOne.stampedPages, 1);
  assert.ok(resultPageOne.bytes.length < resultAll.bytes.length);
});
