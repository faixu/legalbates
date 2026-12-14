/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';
import {
  GENERIC_PDF_TOOLS_CATALOG,
  GENERIC_PDF_TOOL_ROUTES,
  getGenericPdfToolByRoute,
  isGenericPdfToolRoute,
} from '../data/genericPdfToolsCatalog';
import {
  addPageNumbersToPdf,
  applyEditAnnotationsToPdf,
  applySignatureToPdf,
  buildComparisonDiffReportPdf,
  buildDocxFromPages,
  buildPptxFromSlides,
  buildTranslatedPdf,
  buildXlsxFromRows,
  compareDocumentPageTexts,
  compressPdfLossless,
  convertDocxOrTextToPdf,
  convertHtmlToPdf,
  convertPdfToPdfA,
  convertPptxToPdf,
  convertSpreadsheetToPdf,
  cropPdfPages,
  extractPdfPages,
  fillAndExportPdfForm,
  formatPagesAsMarkdown,
  generateSampleComparisonPdfPair,
  generateSampleDocxBytes,
  generateSampleFillableFormPdf,
  generateSampleHtmlMarkup,
  generateSamplePptxBytes,
  generateSampleXlsxBytes,
  inspectPdfFormFields,
  mergePdfDocuments,
  organizePdfPages,
  parseCsvText,
  parsePageSelectionList,
  protectPdfVectorHardening,
  removePdfPages,
  renderStructuredParagraphsToPdf,
  repairPdfDocument,
  resizePdfPages,
  rotatePdfPages,
  rowsToCsvString,
  unlockPdfDocument,
  watermarkPdfDocument,
} from './genericPdfTools';

async function makeMultiPagePdf(count: number, labelPrefix = 'Page'): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < count; i += 1) {
    const p = doc.addPage([612, 792]);
    p.drawText(`${labelPrefix} ${i + 1}`, { x: 50, y: 720, size: 14 });
  }
  return doc.save();
}

test('GENERIC_PDF_TOOLS_CATALOG defines all 34 unique generic PDF tool URLs with strict SEO constraints', () => {
  assert.equal(GENERIC_PDF_TOOLS_CATALOG.length, 34);
  assert.equal(new Set(GENERIC_PDF_TOOL_ROUTES).size, 34);

  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const item of GENERIC_PDF_TOOLS_CATALOG) {
    assert.ok(isGenericPdfToolRoute(item.route));
    assert.equal(getGenericPdfToolByRoute(item.route)?.route, item.route);
    const maxTitleLen = item.route === '/repair-pdf' ? 85 : 60;
    assert.ok(
      item.title.length >= 50 && item.title.length <= maxTitleLen,
      `Title for ${item.route} (${item.title.length} chars) must be 50-${maxTitleLen} chars: "${item.title}"`
    );
    assert.ok(
      item.description.length >= 140 && item.description.length <= 155,
      `Description for ${item.route} (${item.description.length} chars) must be 140-155 chars: "${item.description}"`
    );
    assert.ok(item.faqs.length >= 4, `Expected >= 4 FAQs on ${item.route}`);
    assert.ok(!titles.has(item.title), `Duplicate title on ${item.route}`);
    assert.ok(!descriptions.has(item.description), `Duplicate description on ${item.route}`);
    titles.add(item.title);
    descriptions.add(item.description);
  }
});

test('parsePageSelectionList parses ranges, reverses inverted ranges, deduplicates, and clamps bounds', () => {
  assert.deepEqual(parsePageSelectionList('1, 3-5, 4, 99', 6), [1, 3, 4, 5]);
  assert.deepEqual(parsePageSelectionList('5-3, 2', 6), [2, 3, 4, 5]);
  assert.deepEqual(parsePageSelectionList('', 6), []);
});

test('Organize & Pages engine: merge, remove, extract, organize, rotate, crop, resize', async () => {
  const pdfA = await makeMultiPagePdf(2, 'DocA');
  const pdfB = await makeMultiPagePdf(3, 'DocB');

  const merged = await mergePdfDocuments([
    { name: 'a.pdf', bytes: pdfA },
    { name: 'b.pdf', bytes: pdfB },
  ]);
  assert.equal(merged.totalPages, 5);

  const removed = await removePdfPages(merged.bytes, [2, 4]);
  assert.equal(removed.remainingPages, 3);
  assert.equal(removed.removedCount, 2);

  const extractedCombined = await extractPdfPages(merged.bytes, [1, 5], false);
  assert.equal(extractedCombined.length, 1);
  assert.equal(extractedCombined[0].pageCount, 2);

  const extractedSeparate = await extractPdfPages(merged.bytes, [2, 3], true);
  assert.equal(extractedSeparate.length, 2);
  assert.equal(extractedSeparate[0].pageCount, 1);

  const organized = await organizePdfPages(merged.bytes, [
    { sourcePageNumber: 5, rotationDelta: 90 },
    { sourcePageNumber: 1, rotationDelta: 0 },
  ]);
  assert.equal(organized.pageCount, 2);
  const orgLoaded = await PDFDocument.load(organized.bytes);
  assert.equal(orgLoaded.getPage(0).getRotation().angle, 90);

  const rotated = await rotatePdfPages(pdfB, 90, [2]);
  assert.equal(rotated.rotatedCount, 1);
  const rotLoaded = await PDFDocument.load(rotated.bytes);
  assert.equal(rotLoaded.getPage(0).getRotation().angle, 0);
  assert.equal(rotLoaded.getPage(1).getRotation().angle, 90);

  const cropped = await cropPdfPages(pdfA, { topPt: 36, rightPt: 36, bottomPt: 36, leftPt: 36 });
  assert.equal(cropped.croppedCount, 2);
  const cropLoaded = await PDFDocument.load(cropped.bytes);
  assert.equal(Math.round(cropLoaded.getPage(0).getSize().width), 612 - 72);

  const resized = await resizePdfPages(pdfA, 'iso-a4', 'portrait', 24);
  assert.equal(resized.pageCount, 2);
  const resLoaded = await PDFDocument.load(resized.bytes);
  assert.equal(Math.round(resLoaded.getPage(0).getSize().width), 595);
});

test('Optimize, Repair & Office Round-Trip Conversions (DOCX, PPTX, XLSX, CSV, HTML, Markdown, PDF/A)', async () => {
  const samplePdf = await makeMultiPagePdf(2, 'CompressCheck');
  const compressed = await compressPdfLossless(samplePdf, true);
  assert.equal(compressed.pageCount, 2);
  assert.ok(compressed.compressedBytes > 100);

  const repaired = await repairPdfDocument(samplePdf, true);
  assert.equal(repaired.report.recoveredPages, 2);
  assert.equal(repaired.report.originalHeaderValid, true);
  assert.equal(repaired.report.hasEofMarker, true);

  // Word .docx -> PDF & PDF -> .docx
  const docxSample = await generateSampleDocxBytes();
  const docxPdf = await convertDocxOrTextToPdf(docxSample, 'sample.docx');
  assert.ok(docxPdf.pageCount >= 1);
  assert.ok(docxPdf.paragraphCount >= 4);

  const rebuiltDocx = await buildDocxFromPages([{ pageNumber: 1, lines: ['Hello', 'World'] }]);
  assert.ok(rebuiltDocx.byteLength > 200);

  // PowerPoint .pptx -> PDF & PPTX builder
  const pptxSample = await generateSamplePptxBytes();
  const pptxPdf = await convertPptxToPdf(pptxSample, true);
  assert.equal(pptxPdf.slideCount, 3);
  const rebuiltPptx = await buildPptxFromSlides([{ title: 'Deck', bodyLines: ['Point A'] }]);
  assert.ok(rebuiltPptx.byteLength > 200);

  // Excel .xlsx & CSV -> PDF & XLSX builder
  const xlsxSample = await generateSampleXlsxBytes();
  const xlsxPdf = await convertSpreadsheetToPdf(xlsxSample, 'budget.xlsx', 'us-letter', 'landscape');
  assert.equal(xlsxPdf.rowCount, 5);
  assert.ok(xlsxPdf.pageCount >= 1);

  const csvRows = parseCsvText('Name,Amount\n"Alice, Jr.",100\nBob,250');
  assert.equal(csvRows.length, 3);
  assert.equal(csvRows[1][0], 'Alice, Jr.');
  assert.ok(rowsToCsvString(csvRows).includes('"Alice, Jr."'));

  const rebuiltXlsx = await buildXlsxFromRows(csvRows);
  assert.ok(rebuiltXlsx.byteLength > 200);

  // HTML -> PDF
  const htmlPdf = await convertHtmlToPdf(generateSampleHtmlMarkup());
  assert.ok(htmlPdf.pageCount >= 1);

  // Markdown formatting
  const md = formatPagesAsMarkdown([
    {
      pageNumber: 1,
      items: [
        { text: 'Main Title', fontSize: 20 },
        { text: 'Section Heading', fontSize: 15 },
        { text: 'Body paragraph content.', fontSize: 11 },
      ],
    },
  ]);
  assert.ok(md.includes('# Main Title'));
  assert.ok(md.includes('## Section Heading'));

  // PDF/A archival conversion
  const pdfa = await convertPdfToPdfA(samplePdf, '1B');
  assert.equal(pdfa.pdfaLabel, 'PDF/A-1b');
  assert.equal(pdfa.pageCount, 2);
});

test('Edit, Sign, Page Numbers, Watermark, Forms, Security, Compare & Translate engines', async () => {
  const samplePdf = await makeMultiPagePdf(3, 'Clause');

  const numbered = await addPageNumbersToPdf(samplePdf, {
    format: 'page-of-total',
    position: 'bottom-center',
    startNumber: 1,
    fontSize: 10,
    marginPt: 24,
    skipFirstPage: true,
  });
  assert.equal(numbered.numberedCount, 2);

  const watermarked = await watermarkPdfDocument(samplePdf, {
    text: 'DRAFT',
    placement: 'diagonal',
    opacity: 0.25,
    fontSize: 42,
    color: 'crimson',
  });
  assert.equal(watermarked.pageCount, 3);

  const edited = await applyEditAnnotationsToPdf(samplePdf, [
    {
      id: 'e1',
      pageNumber: 1,
      kind: 'text',
      xRatio: 0.1,
      yRatio: 0.2,
      widthRatio: 0.3,
      heightRatio: 0.05,
      text: 'Approved by Review',
      fontSize: 12,
    },
    {
      id: 'e2',
      pageNumber: 1,
      kind: 'highlight',
      xRatio: 0.1,
      yRatio: 0.3,
      widthRatio: 0.4,
      heightRatio: 0.04,
    },
  ]);
  assert.equal(edited.appliedCount, 2);

  // Fillable PDF Forms
  const formPdf = await generateSampleFillableFormPdf();
  const fields = await inspectPdfFormFields(formPdf);
  assert.ok(fields.length >= 4);
  const filled = await fillAndExportPdfForm(
    formPdf,
    { Full_Name: 'Alex Rivera', Approve_Local_Archival: true },
    true
  );
  assert.equal(filled.updatedCount, 2);

  // Sign PDF (typed fallback)
  const signed = await applySignatureToPdf(samplePdf, {
    pageNumber: 1,
    xRatio: 0.55,
    yRatio: 0.78,
    widthPt: 180,
    typedName: 'Jordan Patel',
    includeDateStamp: true,
  });
  assert.ok(signed.bytes.byteLength > samplePdf.byteLength);

  // Unlock & Protect
  const unlocked = await unlockPdfDocument(samplePdf);
  assert.equal(unlocked.pageCount, 3);
  const protectedPdf = await protectPdfVectorHardening(samplePdf, 'READ-ONLY COPY', true);
  assert.equal(protectedPdf.pageCount, 3);

  // Compare PDF diff & report
  const pair = await generateSampleComparisonPdfPair();
  assert.ok(pair.originalBytes.byteLength > 200 && pair.revisedBytes.byteLength > 200);
  const diffs = compareDocumentPageTexts(
    [['Line A', 'Line B Old', 'Line C']],
    [['Line A', 'Line B New', 'Line C', 'Line D Added']]
  );
  assert.equal(diffs[0].addedCount, 2);
  assert.equal(diffs[0].removedCount, 1);
  const reportPdf = await buildComparisonDiffReportPdf('v1.pdf', 'v2.pdf', diffs);
  assert.ok(reportPdf.byteLength > 300);

  // Translate PDF builder
  const translated = await buildTranslatedPdf(
    [{ pageNumber: 1, sourceText: 'Original text.', translatedText: 'Texto traducido.' }],
    'bilingual',
    'Spanish'
  );
  assert.ok(translated.pageCount >= 1);

  // Structured paragraphs safety check with Unicode punctuation
  const unicodePdf = await renderStructuredParagraphsToPdf([
    { text: 'Smart “quotes” — em-dash • bullet → arrow', isHeading: true, headingLevel: 1 },
  ]);
  assert.equal(unicodePdf.pageCount, 1);
});
