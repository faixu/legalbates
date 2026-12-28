import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBatesProductionLogCsv,
  buildProductionLogFileName,
  calculateSequentialBatesRows,
  detectBatesTokensInText,
  escapeCsvCell,
} from './batesProductionLog';

test('calculateSequentialBatesRows sequences Start/End Bates across multiple files cleanly', () => {
  const rows = calculateSequentialBatesRows(
    [
      { id: '1', fileName: 'complaint.pdf', pageCount: 4, sizeBytes: 12000 },
      { id: '2', fileName: 'exhibit_a.pdf', pageCount: 1, sizeBytes: 4000 },
      { id: '3', fileName: 'emails.pdf', pageCount: 10, sizeBytes: 50000 },
    ],
    { prefix: 'PROD-', startNumber: 1, padding: 6 }
  );

  assert.equal(rows.length, 3);
  assert.equal(rows[0].docId, 'DOC-0001');
  assert.equal(rows[0].startBates, 'PROD-000001');
  assert.equal(rows[0].endBates, 'PROD-000004');
  assert.equal(rows[1].startBates, 'PROD-000005');
  assert.equal(rows[1].endBates, 'PROD-000005');
  assert.equal(rows[2].startBates, 'PROD-000006');
  assert.equal(rows[2].endBates, 'PROD-000015');
});

test('calculateSequentialBatesRows prefers detected Bates stamps when enabled', () => {
  const rows = calculateSequentialBatesRows(
    [
      {
        id: '1',
        fileName: 'stamped.pdf',
        pageCount: 3,
        sizeBytes: 1000,
        detectedStartBates: 'PLTF-000101',
        detectedEndBates: 'PLTF-000103',
      },
    ],
    { prefix: 'PROD-', startNumber: 1, padding: 6 },
    true
  );

  assert.equal(rows[0].startBates, 'PLTF-000101');
  assert.equal(rows[0].endBates, 'PLTF-000103');
  assert.equal(rows[0].notes, 'Auto-detected from PDF text');
});

test('detectBatesTokensInText finds standard litigation Bates patterns', () => {
  const tokens = detectBatesTokensInText(
    'Header text PROD-000042 body text DEF_00123 and PLTF-00009-CONF'
  );
  assert.deepEqual(tokens, ['PROD-000042', 'DEF_00123', 'PLTF-00009-CONF']);
});

test('buildBatesProductionLogCsv emits UTF-8 BOM, RFC-4180 escaping, and CRLF line endings', () => {
  assert.equal(escapeCsvCell('Contract, "Final"'), '"Contract, ""Final"""');

  const csv = buildBatesProductionLogCsv([
    {
      id: '1',
      docId: 'DOC-0001',
      fileName: 'Exhibit, A.pdf',
      startBates: 'PROD-000001',
      endBates: 'PROD-000003',
      pageCount: 3,
      confidentiality: "Attorneys' Eyes Only",
      notes: 'Redacted "SSN"',
    },
  ]);

  assert.ok(csv.startsWith('\uFEFFDoc ID,Filename,Start Bates,End Bates,Page Count,Confidentiality Designation,Notes\r\n'));
  assert.ok(csv.includes('"Exhibit, A.pdf"'));
  assert.ok(csv.includes('"Redacted ""SSN"""'));
  assert.ok(csv.includes("Attorneys' Eyes Only"));
});

test('buildProductionLogFileName produces dated CSV name', () => {
  const fileName = buildProductionLogFileName(new Date('2026-12-28T12:00:00Z'));
  assert.equal(fileName, 'bates-production-log-2026-12-28.csv');
});
