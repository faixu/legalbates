import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import {
  DEFAULT_BATES_CONFIG,
  DEFAULT_SHRINK_BORDER_PT,
  MAX_BATCH_FILES,
  MAX_SHRINK_BORDER_PT,
  MIN_SHRINK_BORDER_PT,
  clampOpacity,
  clampShrinkBorderPt,
  combineBatesAndExhibitLine,
  computeBatchBatesRanges,
  computeMarginShrinkTransform,
  formatExhibitLabelForBatchIndex,
  reorderBatchItems,
  resolveConfidentialityNoticeText,
  toExcelColumnLabel,
  validateStampPlacementOverlap,
  type BatesConfig,
} from './legalWorkflows';
import {
  applyMarginShrink,
  exportBatesStampedPdf,
  generateBatchProductionCertificatePdf,
} from './pdfEngine';

async function createSamplePdfBytes(pageCount: number, width = 612, height = 792): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i++) {
    const page = doc.addPage([width, height]);
    page.drawText(`Sample legal page ${i + 1}`, { x: 40, y: height - 50, size: 12, font });
  }
  return await doc.save();
}

test('toExcelColumnLabel converts 1-based indexes through Z, AA, AZ, BA, ZZ, and AAA', () => {
  assert.equal(toExcelColumnLabel(1), 'A');
  assert.equal(toExcelColumnLabel(2), 'B');
  assert.equal(toExcelColumnLabel(26), 'Z');
  assert.equal(toExcelColumnLabel(27), 'AA');
  assert.equal(toExcelColumnLabel(28), 'AB');
  assert.equal(toExcelColumnLabel(52), 'AZ');
  assert.equal(toExcelColumnLabel(53), 'BA');
  assert.equal(toExcelColumnLabel(702), 'ZZ');
  assert.equal(toExcelColumnLabel(703), 'AAA');
  assert.equal(toExcelColumnLabel(0), 'A');
});

test('computeMarginShrinkTransform computes exact centered uniform scaling and clamps border size', () => {
  assert.equal(clampShrinkBorderPt(undefined), DEFAULT_SHRINK_BORDER_PT);
  assert.equal(clampShrinkBorderPt(10), MIN_SHRINK_BORDER_PT);
  assert.equal(clampShrinkBorderPt(150), MAX_SHRINK_BORDER_PT);
  assert.equal(clampShrinkBorderPt(50), 50);

  const tx = computeMarginShrinkTransform(612, 792, 50);
  const expectedScale = Math.min((612 - 100) / 612, (792 - 100) / 792);
  assert.equal(tx.marginPt, 50);
  assert.ok(Math.abs(tx.scale - expectedScale) < 1e-9);
  assert.ok(Math.abs(tx.drawW - 612 * expectedScale) < 1e-9);
  assert.ok(Math.abs(tx.drawH - 792 * expectedScale) < 1e-9);
  assert.ok(Math.abs(tx.offsetX - (612 - tx.drawW) / 2) < 1e-9);
  assert.ok(Math.abs(tx.offsetY - (792 - tx.drawH) / 2) < 1e-9);
  assert.ok(tx.offsetX >= 50 - 1e-6);
  assert.ok(tx.offsetY >= 50 - 1e-6);

  // Tiny-page guard prevents negative scale
  const tiny = computeMarginShrinkTransform(40, 40, 96);
  assert.ok(tiny.scale > 0 && tiny.scale < 1);
  assert.ok(tiny.drawW > 0 && tiny.drawH > 0);
});

test('resolveConfidentialityNoticeText handles None, built-in presets, and Custom text', () => {
  assert.equal(resolveConfidentialityNoticeText({ confidentialityPreset: 'None' }), '');
  assert.equal(
    resolveConfidentialityNoticeText({
      confidentialityPreset: "CONFIDENTIAL — ATTORNEY'S EYES ONLY",
    }),
    "CONFIDENTIAL — ATTORNEY'S EYES ONLY"
  );
  assert.equal(
    resolveConfidentialityNoticeText({
      confidentialityPreset: 'Custom...',
      confidentialityCustomText: '  SEALED UNDER RULE 26(c)  ',
    }),
    'SEALED UNDER RULE 26(c)'
  );
  assert.equal(clampOpacity(0.05), 0.2);
  assert.equal(clampOpacity(1.4), 1);
  assert.equal(clampOpacity(0.65), 0.65);
});

test('formatExhibitLabelForBatchIndex and combineBatesAndExhibitLine support letters, numbers, and placement', () => {
  assert.equal(
    formatExhibitLabelForBatchIndex({ exhibitLabelEnabled: false }, 0),
    ''
  );
  assert.equal(
    formatExhibitLabelForBatchIndex(
      {
        exhibitLabelEnabled: true,
        exhibitLabelFormat: 'letters',
        exhibitLabelPrefix: 'EXHIBIT ',
        exhibitLabelStartIndex: 1,
      },
      0
    ),
    'EXHIBIT A'
  );
  assert.equal(
    formatExhibitLabelForBatchIndex(
      {
        exhibitLabelEnabled: true,
        exhibitLabelFormat: 'letters',
        exhibitLabelPrefix: 'EXH-',
        exhibitLabelStartIndex: 26,
      },
      1
    ),
    'EXH-AA'
  );
  assert.equal(
    formatExhibitLabelForBatchIndex(
      {
        exhibitLabelEnabled: true,
        exhibitLabelFormat: 'numbers',
        exhibitLabelPrefix: 'Tab ',
        exhibitLabelStartIndex: 5,
      },
      2
    ),
    'Tab 7'
  );

  assert.equal(
    combineBatesAndExhibitLine('EXH-00001', 'EXHIBIT A', 'same-line'),
    'EXHIBIT A | EXH-00001'
  );
  assert.equal(
    combineBatesAndExhibitLine('EXH-00001', 'EXHIBIT A', 'separate-corner'),
    'EXH-00001'
  );
});

test('validateStampPlacementOverlap flags shared corners and ignores same-line Exhibit placement', () => {
  const clean: BatesConfig = {
    ...DEFAULT_BATES_CONFIG,
    alignment: 'bottom-right',
    confidentialityPreset: 'CONFIDENTIAL',
    confidentialityPosition: 'bottom-left',
    exhibitLabelEnabled: true,
    exhibitLabelPlacement: 'separate-corner',
    exhibitLabelCorner: 'top-left',
  };
  assert.equal(validateStampPlacementOverlap(clean).hasOverlap, false);

  const overlapBatesConf: BatesConfig = {
    ...clean,
    confidentialityPosition: 'bottom-right',
  };
  const r1 = validateStampPlacementOverlap(overlapBatesConf);
  assert.equal(r1.hasOverlap, true);
  assert.equal(r1.conflicts[0].corner, 'bottom-right');
  assert.deepEqual(r1.conflicts[0].labels, ['Bates Number', 'Confidentiality Notice']);

  const overlapBatesExh: BatesConfig = {
    ...clean,
    exhibitLabelCorner: 'bottom-right',
  };
  const r2 = validateStampPlacementOverlap(overlapBatesExh);
  assert.equal(r2.hasOverlap, true);
  assert.deepEqual(r2.conflicts[0].labels, ['Bates Number', 'Exhibit Label']);

  const sameLineNoOverlap: BatesConfig = {
    ...overlapBatesExh,
    exhibitLabelPlacement: 'same-line',
  };
  assert.equal(validateStampPlacementOverlap(sameLineNoOverlap).hasOverlap, false);
});

test('reorderBatchItems and computeBatchBatesRanges keep Exhibit labels and Bates ranges continuous', () => {
  const queue = [
    { name: 'Complaint.pdf', pageCount: 5 },
    { name: 'Ledger.pdf', pageCount: 4 },
  ];
  const cfg = {
    prefix: 'EXH-',
    suffix: '',
    startNumber: 1,
    padding: 5,
    exhibitLabelEnabled: true,
    exhibitLabelFormat: 'letters' as const,
    exhibitLabelPrefix: 'EXHIBIT ',
    exhibitLabelStartIndex: 1,
  };

  const before = computeBatchBatesRanges(queue, cfg);
  assert.equal(before[0].exhibitLabel, 'EXHIBIT A');
  assert.equal(before[0].firstStamp, 'EXH-00001');
  assert.equal(before[0].lastStamp, 'EXH-00005');
  assert.equal(before[1].exhibitLabel, 'EXHIBIT B');
  assert.equal(before[1].firstStamp, 'EXH-00006');
  assert.equal(before[1].lastStamp, 'EXH-00009');

  const swapped = reorderBatchItems(queue, 0, 1);
  assert.equal(swapped[0].name, 'Ledger.pdf');
  const after = computeBatchBatesRanges(swapped, cfg);
  assert.equal(after[0].exhibitLabel, 'EXHIBIT A');
  assert.equal(after[0].firstStamp, 'EXH-00001');
  assert.equal(after[0].lastStamp, 'EXH-00004');
  assert.equal(after[1].exhibitLabel, 'EXHIBIT B');
  assert.equal(after[1].firstStamp, 'EXH-00005');
  assert.equal(after[1].lastStamp, 'EXH-00009');
});

test('applyMarginShrink and exportBatesStampedPdf preserve page dimensions and sanitize em-dash confidentiality notice', async () => {
  const sourceBytes = await createSamplePdfBytes(3, 612, 792);

  // Direct helper check
  const srcDoc = await PDFDocument.load(sourceBytes);
  const outDoc = await PDFDocument.create();
  const shrunk = await applyMarginShrink(outDoc, srcDoc.getPages()[0], 50);
  const shrunkSize = shrunk.page.getSize();
  assert.equal(shrunkSize.width, 612);
  assert.equal(shrunkSize.height, 792);
  assert.equal(shrunk.transform.marginPt, 50);
  assert.ok(shrunk.transform.scale < 1);

  // Full export pipeline with all 3 new features enabled
  const exported = await exportBatesStampedPdf(
    sourceBytes,
    {
      ...DEFAULT_BATES_CONFIG,
      prefix: 'EXH-',
      startNumber: 1,
      padding: 5,
      alignment: 'bottom-right',
      shrinkPageForMargin: true,
      shrinkBorderPt: 50,
      confidentialityPreset: "CONFIDENTIAL — ATTORNEY'S EYES ONLY",
      confidentialityPosition: 'bottom-left',
      confidentialityFontFamily: 'Helvetica',
      confidentialityFontSize: 9,
      confidentialityOpacity: 0.75,
      exhibitLabelEnabled: true,
      exhibitLabelPlacement: 'separate-corner',
      exhibitLabelCorner: 'top-left',
      sanitizeMetadataOnExport: true,
    },
    0,
    { exhibitLabel: 'EXHIBIT A' }
  );

  assert.equal(exported.shrunkForMargin, true);
  assert.equal(exported.pageCount, 3);
  assert.equal(exported.firstStamp, 'EXH-00001');
  assert.equal(exported.lastStamp, 'EXH-00003');
  assert.ok(exported.bytes.byteLength > 500);

  const verifiedDoc = await PDFDocument.load(exported.bytes);
  assert.equal(verifiedDoc.getPageCount(), 3);
  const size0 = verifiedDoc.getPage(0).getSize();
  assert.equal(size0.width, 612);
  assert.equal(size0.height, 792);
});

test('generateBatchProductionCertificatePdf paginates cleanly for MAX_BATCH_FILES (100) documents', async () => {
  assert.equal(MAX_BATCH_FILES, 100);
  const queue = Array.from({ length: MAX_BATCH_FILES }, (_, i) => ({
    name: `Doc_${String(i + 1).padStart(3, '0')}.pdf`,
    pageCount: 2,
  }));
  const cfg: BatesConfig = {
    ...DEFAULT_BATES_CONFIG,
    prefix: 'EXH-',
    padding: 5,
    shrinkPageForMargin: true,
    shrinkBorderPt: 50,
    confidentialityPreset: "CONFIDENTIAL — ATTORNEY'S EYES ONLY",
    exhibitLabelEnabled: true,
    exhibitLabelFormat: 'letters',
    exhibitLabelPrefix: 'EXHIBIT ',
    exhibitLabelStartIndex: 1,
  };
  const ranges = computeBatchBatesRanges(queue, cfg);
  assert.equal(ranges[0].exhibitLabel, 'EXHIBIT A');
  assert.equal(ranges[25].exhibitLabel, 'EXHIBIT Z');
  assert.equal(ranges[26].exhibitLabel, 'EXHIBIT AA');
  assert.equal(ranges[99].lastStamp, 'EXH-00200');

  const certBytes = await generateBatchProductionCertificatePdf(ranges, cfg);
  const certDoc = await PDFDocument.load(certBytes);
  assert.ok(certDoc.getPageCount() >= 4, `Expected multi-page certificate, got ${certDoc.getPageCount()}`);
});
