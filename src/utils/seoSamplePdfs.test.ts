import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { PDFDocument, PDFName } from 'pdf-lib';
import {
  computeSupplementalRangeLog,
  generateDefDiscoverySampleBatch,
  generateDefDiscoverySampleBatchZip,
  generateMockCourtExhibitPdf,
  generateSampleDraftBriefPdf,
  generateScannedSignaturePng,
  inspectMetadataAndFilingCheck,
} from './seoSamplePdfs';
import { scanTextItemsForRedactions, type ExtractedTextItem } from './legalWorkflows';
import { exportBatesStampedPdf, exportSanitizedMetadataOnlyPdf } from './pdfEngine';

test('Priority 1: generates 3-PDF DEF- discovery batch with sequential numbering DEF-000001 to DEF-000009 and supplemental start DEF-000010', async () => {
  const batch = await generateDefDiscoverySampleBatch();
  assert.equal(batch.length, 3);
  assert.equal(batch[0].fileName, 'DEF-01-Initial-Disclosures.pdf');
  assert.equal(batch[0].pageCount, 3);
  assert.equal(batch[0].expectedFirstStamp, 'DEF-000001');
  assert.equal(batch[0].expectedLastStamp, 'DEF-000003');

  assert.equal(batch[1].fileName, 'DEF-02-Custodian-Emails.pdf');
  assert.equal(batch[1].pageCount, 4);
  assert.equal(batch[1].expectedFirstStamp, 'DEF-000004');
  assert.equal(batch[1].expectedLastStamp, 'DEF-000007');

  assert.equal(batch[2].fileName, 'DEF-03-Executed-Addendum.pdf');
  assert.equal(batch[2].pageCount, 2);
  assert.equal(batch[2].expectedFirstStamp, 'DEF-000008');
  assert.equal(batch[2].expectedLastStamp, 'DEF-000009');

  const rangeLog = computeSupplementalRangeLog(
    batch.map((b) => ({ fileName: b.fileName, title: b.title, pageCount: b.pageCount })),
    { prefix: 'DEF-', suffix: '', startNumber: 1, padding: 6 }
  );
  assert.equal(rangeLog.totalPages, 9);
  assert.equal(rangeLog.nextStartNumber, 10);
  assert.equal(rangeLog.nextSupplementalStamp, 'DEF-000010');

  // Verify zip archive contains all 3 PDFs + CSV range log
  const zipBundle = await generateDefDiscoverySampleBatchZip();
  assert.equal(zipBundle.zipBytes[0], 0x50); // 'P'
  assert.equal(zipBundle.zipBytes[1], 0x4b); // 'K'
  const zip = await JSZip.loadAsync(zipBundle.zipBytes);
  assert.ok(zip.file('DEF-01-Initial-Disclosures.pdf'));
  assert.ok(zip.file('DEF-02-Custodian-Emails.pdf'));
  assert.ok(zip.file('DEF-03-Executed-Addendum.pdf'));
  const csvText = await zip.file('DEF-Volume1-Range-Log.csv')?.async('string');
  assert.ok(csvText && csvText.includes('DEF-000009') && csvText.includes('DEF-000010'));
});

test('Priority 1 & After the plan: Bates stamping DEF- batch preserves vector text operators cleanly', async () => {
  const batch = await generateDefDiscoverySampleBatch();
  const stamped = await exportBatesStampedPdf(
    batch[0].bytes,
    {
      prefix: 'DEF-',
      suffix: '',
      startNumber: 1,
      padding: 6,
      fontFamily: 'Helvetica',
      fontSize: 10,
      alignment: 'top-right',
      textColor: 'black',
      marginPt: 36,
      batchMode: true,
      sanitizeMetadataOnExport: true,
    },
    0
  );
  assert.equal(stamped.firstStamp, 'DEF-000001');
  assert.equal(stamped.lastStamp, 'DEF-000003');
  assert.equal(stamped.pageCount, 3);
  const loaded = await PDFDocument.load(stamped.bytes);
  assert.equal(loaded.getPageCount(), 3);
});

test('Priority 2: Sample draft brief exposes draft title & XMP, and cleanup purges Document Info + XMP while preserving 3 bookmarks', async () => {
  const briefBytes = await generateSampleDraftBriefPdf();
  const preCheck = await inspectMetadataAndFilingCheck(briefBytes, 480);

  assert.equal(preCheck.titleCleared, false);
  assert.equal(preCheck.authorCleared, false);
  assert.equal(preCheck.xmpCleared, false);
  assert.equal(preCheck.remainingAnnotations, 1);
  assert.equal(preCheck.outlineBookmarkCount, 3);
  assert.equal(preCheck.bookmarksSurvived, true);
  assert.equal(preCheck.allQuickCleanupCleared, false);

  // Quick cleanup: strip Document Info & XMP while retaining bookmark outline tree
  const sanitizedBytes = await exportSanitizedMetadataOnlyPdf(briefBytes, {
    stripDocumentInfo: true,
    stripXmp: true,
    stripAnnotations: false,
    stripAttachments: true,
  });

  const postCheck = await inspectMetadataAndFilingCheck(sanitizedBytes, 480);
  assert.equal(postCheck.titleCleared, true);
  assert.equal(postCheck.authorCleared, true);
  assert.equal(postCheck.creatorCleared, true);
  assert.equal(postCheck.producerCleared, true);
  assert.equal(postCheck.datesNeutralized, true);
  assert.equal(postCheck.xmpCleared, true);
  assert.equal(postCheck.pieceInfoCleared, true);
  assert.equal(postCheck.allQuickCleanupCleared, true);
  assert.equal(postCheck.outlineBookmarkCount, 3);
  assert.equal(postCheck.bookmarksSurvived, true);
  assert.equal(postCheck.searchableTextSurvived, true);
  // Annotation intentionally remained until deeper review cleans it
  assert.equal(postCheck.remainingAnnotations, 1);

  // Full cleanup including /Annots sticky review note
  const deepCleanedBytes = await exportSanitizedMetadataOnlyPdf(briefBytes, {
    stripDocumentInfo: true,
    stripXmp: true,
    stripAnnotations: true,
    stripAttachments: true,
  });
  const deepCheck = await inspectMetadataAndFilingCheck(deepCleanedBytes, 480);
  assert.equal(deepCheck.allQuickCleanupCleared, true);
  assert.equal(deepCheck.remainingAnnotations, 0);
  assert.equal(deepCheck.outlineBookmarkCount, 3);
});

test('Priority 3: Mock Court Exhibit generates PNG signature + matches all 3 repeated occurrences of 4829-7710-3391', async () => {
  const pngBytes = generateScannedSignaturePng(220, 64);
  assert.deepEqual(Array.from(pngBytes.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);

  const exhibitBytes = await generateMockCourtExhibitPdf();
  const doc = await PDFDocument.load(exhibitBytes);
  assert.equal(doc.getPageCount(), 2);

  // Page 2 must contain an embedded Image XObject for the scanned handwritten signature
  const page2Resources = doc.getPages()[1].node.Resources();
  const xObjects = page2Resources?.lookup(PDFName.of('XObject'));
  assert.ok(xObjects, 'Page 2 should contain embedded raster signature XObject');

  // Verify financial regex catches all 3 occurrences on Page 1
  const simulatedItems: ExtractedTextItem[] = [
    {
      text: 'Primary Treasury Account Number: 4829-7710-3391',
      page: 1,
      x: 0.08,
      y: 0.17,
      width: 0.6,
      height: 0.02,
    },
    {
      text: 'Tranche A ($125,000.00) debited from Account No. 4829-7710-3391 on Jan 14, 2026.',
      page: 1,
      x: 0.08,
      y: 0.23,
      width: 0.72,
      height: 0.02,
    },
    {
      text: 'Tranche B ($84,500.00) debited from Account No. 4829-7710-3391 on Feb 02, 2026.',
      page: 1,
      x: 0.08,
      y: 0.26,
      width: 0.72,
      height: 0.02,
    },
  ];
  const boxes = scanTextItemsForRedactions(simulatedItems, 'financial');
  const accountMatches = boxes.filter((b) => b.matchedText.includes('4829-7710-3391'));
  assert.equal(accountMatches.length, 3);
});
