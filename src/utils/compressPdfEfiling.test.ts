import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EFILING_COMPRESSION_PRESETS,
  applyGrayscaleToRgbaBuffer,
  buildCompressedPdfFileName,
  computeCompressionSavings,
  computeSafeRenderScale,
  evaluateCourtUploadCap,
  formatFileSizeMb,
  getCompressionPreset,
  validateCompressPdfInput,
} from './compressPdfEfiling';

test('EFILING_COMPRESSION_PRESETS match court filing specifications', () => {
  assert.equal(EFILING_COMPRESSION_PRESETS.length, 3);
  const balanced = getCompressionPreset('balanced');
  assert.equal(balanced.label, 'Balanced Court Filing');
  assert.equal(balanced.dpi, 150);
  assert.equal(balanced.jpegQuality, 0.72);

  const max = getCompressionPreset('max');
  assert.equal(max.label, 'Max Compression');
  assert.equal(max.dpi, 100);
  assert.equal(max.jpegQuality, 0.55);

  const archive = getCompressionPreset('archive');
  assert.equal(archive.label, 'Archive / Exhibit Quality');
  assert.equal(archive.dpi, 200);
  assert.equal(archive.jpegQuality, 0.85);
});

test('validateCompressPdfInput enforces PDF header and 50 MB RAM limit', () => {
  const validHeader = new TextEncoder().encode('%PDF-1.7');
  assert.equal(validateCompressPdfInput('motion.pdf', 5 * 1024 * 1024, validHeader).valid, true);
  assert.equal(validateCompressPdfInput('huge.pdf', 51 * 1024 * 1024, validHeader).valid, false);
  assert.equal(
    validateCompressPdfInput('notes.txt', 1024, new TextEncoder().encode('hello world')).valid,
    false
  );
});

test('computeCompressionSavings calculates saved bytes, percent, and growth flag', () => {
  const shrunk = computeCompressionSavings(20_000_000, 5_000_000);
  assert.equal(shrunk.savedBytes, 15_000_000);
  assert.equal(shrunk.percentSaved, 75);
  assert.equal(shrunk.grewInSize, false);

  const grew = computeCompressionSavings(1_000_000, 1_250_000);
  assert.equal(grew.grewInSize, true);
  assert.equal(grew.percentSaved, -25);
});

test('evaluateCourtUploadCap returns pass/warning state accurately for 10, 25, and 50 MB caps', () => {
  const nineMb = 9 * 1024 * 1024;
  const pass10 = evaluateCourtUploadCap(nineMb, 10);
  assert.equal(pass10.passes, true);
  assert.match(pass10.message, /Pass:/i);

  const twelveMb = 12 * 1024 * 1024;
  const fail10 = evaluateCourtUploadCap(twelveMb, 10);
  assert.equal(fail10.passes, false);
  assert.match(fail10.message, /Over limit:/i);

  const pass25 = evaluateCourtUploadCap(twelveMb, 25);
  assert.equal(pass25.passes, true);

  const fiftyOneMb = 51 * 1024 * 1024;
  const fail50 = evaluateCourtUploadCap(fiftyOneMb, 50);
  assert.equal(fail50.passes, false);
});

test('buildCompressedPdfFileName produces [original]-efiling-compressed.pdf safely', () => {
  assert.equal(
    buildCompressedPdfFileName('Motion_Exhibits.pdf'),
    'Motion_Exhibits-efiling-compressed.pdf'
  );
  assert.equal(
    buildCompressedPdfFileName('Exhibit A: Brief.PDF'),
    'Exhibit A_ Brief-efiling-compressed.pdf'
  );
  assert.equal(buildCompressedPdfFileName('   '), 'document-efiling-compressed.pdf');
});

test('computeSafeRenderScale preserves target DPI for US Letter and clamps oversized posters', () => {
  const letterScale = computeSafeRenderScale(612, 792, 150);
  assert.ok(Math.abs(letterScale - 150 / 72) < 0.001);

  const giantScale = computeSafeRenderScale(5000, 4000, 200);
  assert.ok(5000 * giantScale <= 4096.01);
  assert.ok(4000 * giantScale <= 4096.01);
});

test('applyGrayscaleToRgbaBuffer converts RGB pixels using BT.601 luminance preserving alpha', () => {
  const pixels = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 128]);
  applyGrayscaleToRgbaBuffer(pixels);
  assert.equal(pixels[0], 76);
  assert.equal(pixels[1], 76);
  assert.equal(pixels[2], 76);
  assert.equal(pixels[3], 255);
  assert.equal(pixels[4], 150);
  assert.equal(pixels[5], 150);
  assert.equal(pixels[6], 150);
  assert.equal(pixels[7], 128);
});

test('formatFileSizeMb formats bytes cleanly in KB and MB', () => {
  assert.equal(formatFileSizeMb(512 * 1024), '512.0 KB');
  assert.equal(formatFileSizeMb(12.5 * 1024 * 1024), '12.50 MB');
});
