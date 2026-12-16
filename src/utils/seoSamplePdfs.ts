import type * as PdfLibNamespace from 'pdf-lib';
import {
  clampPaddingDigits,
  formatBatesLabel,
  type BatesConfig,
} from './legalWorkflows';

export interface DefSampleBatchItem {
  id: string;
  fileName: string;
  title: string;
  pageCount: number;
  expectedFirstStamp: string;
  expectedLastStamp: string;
  bytes: Uint8Array;
}

export interface RangeLogEntry {
  documentIndex: number;
  fileName: string;
  title: string;
  pageCount: number;
  firstStamp: string;
  lastStamp: string;
  startSequence: number;
  endSequence: number;
}

export interface SupplementalRangeLogSummary {
  entries: RangeLogEntry[];
  totalPages: number;
  nextStartNumber: number;
  nextSupplementalStamp: string;
}

export interface MetadataFilingCheckReport {
  titleCleared: boolean;
  authorCleared: boolean;
  creatorCleared: boolean;
  producerCleared: boolean;
  datesNeutralized: boolean;
  xmpCleared: boolean;
  pieceInfoCleared: boolean;
  remainingAnnotations: number;
  remainingAttachments: number;
  outlineBookmarkCount: number;
  bookmarksSurvived: boolean;
  searchableCharCount: number | null;
  searchableTextSurvived: boolean | null;
  allQuickCleanupCleared: boolean;
}

async function getPdfLib() {
  return await import('pdf-lib');
}

async function getJSZip() {
  return (await import('jszip')).default;
}

/**
 * Pure TypeScript CRC-32 & Adler-32 + uncompressed DEFLATE PNG builder so
 * mock court exhibits with raster signatures work deterministically in both
 * headless Node unit tests and real browsers without needing HTML5 Canvas.
 */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  const MOD_ADLER = 65521;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % MOD_ADLER;
    b = (b + a) % MOD_ADLER;
  }
  return ((b << 16) | a) >>> 0;
}

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(4 + 4 + data.length + 4);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);
  return out;
}

export function generateScannedSignaturePng(width = 220, height = 64): Uint8Array {
  // RGBA pixel buffer filled with warm paper off-white
  const rowStride = 1 + width * 4;
  const rawScanlines = new Uint8Array(rowStride * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * rowStride;
    rawScanlines[rowStart] = 0; // PNG filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 4;
      rawScanlines[px] = 250;
      rawScanlines[px + 1] = 250;
      rawScanlines[px + 2] = 252;
      rawScanlines[px + 3] = 255;
    }
  }

  const paintDot = (cx: number, cy: number, radius: number, r: number, g: number, b: number) => {
    const minX = Math.max(1, Math.floor(cx - radius));
    const maxX = Math.min(width - 2, Math.ceil(cx + radius));
    const minY = Math.max(1, Math.floor(cy - radius));
    const maxY = Math.min(height - 2, Math.ceil(cy + radius));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= radius * radius) {
          const px = y * rowStride + 1 + x * 4;
          rawScanlines[px] = r;
          rawScanlines[px + 1] = g;
          rawScanlines[px + 2] = b;
          rawScanlines[px + 3] = 255;
        }
      }
    }
  };

  // Draw thin border around scanned signature box
  for (let x = 0; x < width; x++) {
    paintDot(x, 1, 0.7, 180, 188, 200);
    paintDot(x, height - 2, 0.7, 180, 188, 200);
  }
  for (let y = 0; y < height; y++) {
    paintDot(1, y, 0.7, 180, 188, 200);
    paintDot(width - 2, y, 0.7, 180, 188, 200);
  }

  // Draw baseline rule
  for (let x = 14; x < width - 14; x++) {
    paintDot(x, height - 14, 0.6, 148, 163, 184);
  }

  // Draw synthetic handwritten cursive ink strokes (blue-black fountain ink)
  const steps = 320;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 18 + t * (width - 38) + Math.sin(t * 28) * 3.5;
    const wave =
      Math.sin(t * 17) * 10 +
      Math.cos(t * 33) * 4.5 +
      (t < 0.18 ? -10 * Math.sin(t * 18) : 0);
    const y = height * 0.5 + wave * 0.85;
    paintDot(x, y, 1.35, 18, 38, 92);
  }

  // Wrap raw scanlines in RFC 1950 zlib header + stored RFC 1951 deflate blocks + Adler-32
  const maxBlockSize = 65535;
  const blockCount = Math.ceil(rawScanlines.length / maxBlockSize);
  const deflateChunks: Uint8Array[] = [new Uint8Array([0x78, 0x01])];

  for (let b = 0; b < blockCount; b++) {
    const start = b * maxBlockSize;
    const end = Math.min(rawScanlines.length, start + maxBlockSize);
    const slice = rawScanlines.subarray(start, end);
    const len = slice.length;
    const nlen = (~len) & 0xffff;
    const isFinal = b === blockCount - 1 ? 0x01 : 0x00;

    const block = new Uint8Array(5 + len);
    block[0] = isFinal;
    block[1] = len & 0xff;
    block[2] = (len >>> 8) & 0xff;
    block[3] = nlen & 0xff;
    block[4] = (nlen >>> 8) & 0xff;
    block.set(slice, 5);
    deflateChunks.push(block);
  }

  const adlerBytes = new Uint8Array(4);
  new DataView(adlerBytes.buffer).setUint32(0, adler32(rawScanlines), false);
  deflateChunks.push(adlerBytes);

  const idatTotalLen = deflateChunks.reduce((sum, arr) => sum + arr.length, 0);
  const idatPayload = new Uint8Array(idatTotalLen);
  let offset = 0;
  for (const c of deflateChunks) {
    idatPayload.set(c, offset);
    offset += c.length;
  }

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = makePngChunk('IHDR', ihdr);
  const idatChunk = makePngChunk('IDAT', idatPayload);
  const iendChunk = makePngChunk('IEND', new Uint8Array(0));

  const png = new Uint8Array(
    signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length
  );
  let pos = 0;
  for (const part of [signature, ihdrChunk, idatChunk, iendChunk]) {
    png.set(part, pos);
    pos += part.length;
  }
  return png;
}

/**
 * Priority 1: Generates a 3-PDF sample discovery batch carrying continuous DEF- numbering
 * (DEF-000001..DEF-000009), including a scanned footer obstruction on PDF #3 Page 2 so
 * paralegals see why and where to relocate the Bates stamp cleanly.
 */
export async function generateDefDiscoverySampleBatch(): Promise<DefSampleBatchItem[]> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();

  const buildPdf1 = async (): Promise<Uint8Array> => {
    const doc = await PDFDocument.create();
    doc.setTitle('Defendant Initial Disclosures — Vol. 1');
    const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
    const body = await doc.embedFont(StandardFonts.TimesRoman);

    const topics = [
      {
        heading: 'DEFENDANT RULE 26(a)(1) INITIAL DISCLOSURES (PAGE 1 OF 3)',
        lines: [
          'Case Caption: Mercer v. Apex Logistics Corp., Case No. 1:26-cv-02184',
          'Producing Party: Defendant Apex Logistics Corp. | Prefix: DEF- (6-digit padding)',
          '',
          '1. Individuals Likely to Have Discoverable Information:',
          '- Elena Vance, VP of Fleet Operations (custodian of dispatch & routing logs)',
          '- Marcus Chen, Senior Claims Manager (custodian of incident audit trail)',
          '',
          'This 3-page disclosure marks the start of Volume 1 (DEF-000001 through DEF-000003).',
        ],
      },
      {
        heading: 'SCHEDULE OF CUSTODIAL REPOSITORIES (PAGE 2 OF 3)',
        lines: [
          'Document Category A: Dispatch & Routing Logs (Jan 2025 - Dec 2025)',
          'Document Category B: Internal Safety & Compliance Memoranda',
          'Document Category C: Executed Master Logistics Addendum (Faxed Scan)',
          '',
          'Continuous Bates numbering carries straight across from page 1 to page 2 (DEF-000002)',
          'and continues unbroken into the next two PDF files in this sample discovery batch.',
        ],
      },
      {
        heading: 'CERTIFICATION OF INITIAL PRODUCTION (PAGE 3 OF 3)',
        lines: [
          'Submitted pursuant to Federal Rule of Civil Procedure 26(g).',
          'Because this PDF ends at DEF-000003, File 2 (Custodian Emails) automatically begins',
          'at DEF-000004 with zero manual re-entry or numbering gaps.',
        ],
      },
    ];

    for (const pageSpec of topics) {
      const p = doc.addPage([612, 792]);
      p.drawText(pageSpec.heading, { x: 54, y: 720, size: 11.5, font: bold, color: rgb(0.08, 0.1, 0.15) });
      p.drawLine({ start: { x: 54, y: 706 }, end: { x: 558, y: 706 }, thickness: 0.75, color: rgb(0.75, 0.78, 0.84) });
      let y = 674;
      for (const line of pageSpec.lines) {
        p.drawText(line, { x: 54, y, size: 10.5, font: body, color: rgb(0.12, 0.15, 0.2) });
        y -= line === '' ? 14 : 20;
      }
    }
    return await doc.save();
  };

  const buildPdf2 = async (): Promise<Uint8Array> => {
    const doc = await PDFDocument.create();
    doc.setTitle('Custodian Email Compilation — Vol. 1');
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const body = await doc.embedFont(StandardFonts.Helvetica);

    for (let i = 1; i <= 4; i++) {
      const p = doc.addPage([612, 792]);
      p.drawText(`CUSTODIAN EMAIL PRODUCTION — MESSAGE THREAD ${i} OF 4`, {
        x: 54,
        y: 724,
        size: 11,
        font: bold,
        color: rgb(0.08, 0.1, 0.15),
      });
      p.drawLine({ start: { x: 54, y: 710 }, end: { x: 558, y: 710 }, thickness: 0.75, color: rgb(0.75, 0.78, 0.84) });
      const lines = [
        `From: e.vance@apexlogistics.example | Sent: Feb ${10 + i}, 2026 09:1${i} AM`,
        `To: m.chen@apexlogistics.example`,
        `Subject: FW: Route Audit & Addendum Archive (Email Item #${i})`,
        '',
        'Text searchability note: Bates stamping embeds vector Type 1 text into the safe margin,',
        'so original email addresses, dates, and subject keywords stay 100% searchable.',
        `Assigned batch sequence in Volume 1: DEF-${String(3 + i).padStart(6, '0')}.`,
      ];
      let y = 676;
      for (const line of lines) {
        p.drawText(line, { x: 54, y, size: 10, font: body, color: rgb(0.14, 0.17, 0.22) });
        y -= line === '' ? 14 : 19;
      }
    }
    return await doc.save();
  };

  const buildPdf3 = async (): Promise<Uint8Array> => {
    const doc = await PDFDocument.create();
    doc.setTitle('Executed Service Addendum (Scanned Footer Example) — Vol. 1');
    const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
    const body = await doc.embedFont(StandardFonts.TimesRoman);
    const mono = await doc.embedFont(StandardFonts.CourierBold);

    const p1 = doc.addPage([612, 792]);
    p1.drawText('EXECUTED SERVICE ADDENDUM — COVER SHEET (PAGE 1 OF 2)', {
      x: 54,
      y: 720,
      size: 11.5,
      font: bold,
      color: rgb(0.08, 0.1, 0.15),
    });
    p1.drawText('Assigned Bates Number: DEF-000008 (Final PDF of Sample Discovery Batch)', {
      x: 54,
      y: 682,
      size: 10.5,
      font: body,
      color: rgb(0.12, 0.15, 0.2),
    });

    const p2 = doc.addPage([612, 792]);
    p2.drawText('SCANNED EXECUTION SHEET — OBSTRUCTED FOOTER DEMO (PAGE 2 OF 2)', {
      x: 54,
      y: 720,
      size: 11.5,
      font: bold,
      color: rgb(0.08, 0.1, 0.15),
    });
    p2.drawText(
      'Notice the dark scanned fax transmission stamp occupying the bottom-right footer below.',
      { x: 54, y: 682, size: 10.5, maxWidth: 504, font: body, color: rgb(0.12, 0.15, 0.2) }
    );
    p2.drawText(
      'Move your Bates stamp to Top-Right (36pt safe margin) or normalize margins',
      { x: 54, y: 660, size: 10.5, maxWidth: 504, font: body, color: rgb(0.12, 0.15, 0.2) }
    );
    p2.drawText(
      'so DEF-000009 clears the scanned footer banner cleanly.',
      { x: 54, y: 641, size: 10.5, maxWidth: 504, font: body, color: rgb(0.12, 0.15, 0.2) }
    );

    // Draw dark scanned fax footer bar blocking bottom-right corner
    p2.drawRectangle({
      x: 340,
      y: 18,
      width: 245,
      height: 36,
      color: rgb(0.12, 0.14, 0.18),
    });
    p2.drawText("SCAN FAX FOOTER · REC'D 02/19/26 P.02", {
      x: 350,
      y: 31,
      size: 9,
      font: mono,
      color: rgb(0.95, 0.96, 0.98),
    });

    return await doc.save();
  };

  const [bytes1, bytes2, bytes3] = await Promise.all([buildPdf1(), buildPdf2(), buildPdf3()]);

  return [
    {
      id: 'def-batch-01',
      fileName: 'DEF-01-Initial-Disclosures.pdf',
      title: 'Defendant Rule 26(a)(1) Initial Disclosures',
      pageCount: 3,
      expectedFirstStamp: 'DEF-000001',
      expectedLastStamp: 'DEF-000003',
      bytes: bytes1,
    },
    {
      id: 'def-batch-02',
      fileName: 'DEF-02-Custodian-Emails.pdf',
      title: 'Custodian Email Production Set',
      pageCount: 4,
      expectedFirstStamp: 'DEF-000004',
      expectedLastStamp: 'DEF-000007',
      bytes: bytes2,
    },
    {
      id: 'def-batch-03',
      fileName: 'DEF-03-Executed-Addendum.pdf',
      title: 'Executed Service Addendum (Scanned Footer Page 2)',
      pageCount: 2,
      expectedFirstStamp: 'DEF-000008',
      expectedLastStamp: 'DEF-000009',
      bytes: bytes3,
    },
  ];
}

export function computeSupplementalRangeLog(
  files: Array<{ fileName: string; title?: string; pageCount: number }>,
  config: Pick<BatesConfig, 'prefix' | 'suffix' | 'startNumber' | 'padding'>
): SupplementalRangeLogSummary {
  const safeStart = Math.max(0, Math.floor(config.startNumber || 1));
  const safePadding = clampPaddingDigits(config.padding);
  let cursorOffset = 0;

  const entries: RangeLogEntry[] = files.map((file, idx) => {
    const safePages = Math.max(1, Math.floor(file.pageCount));
    const startOffset = cursorOffset;
    const endOffset = cursorOffset + safePages - 1;
    cursorOffset += safePages;

    return {
      documentIndex: idx + 1,
      fileName: file.fileName,
      title: file.title || file.fileName,
      pageCount: safePages,
      firstStamp: formatBatesLabel(
        { prefix: config.prefix, suffix: config.suffix, startNumber: safeStart, padding: safePadding },
        startOffset
      ),
      lastStamp: formatBatesLabel(
        { prefix: config.prefix, suffix: config.suffix, startNumber: safeStart, padding: safePadding },
        endOffset
      ),
      startSequence: safeStart + startOffset,
      endSequence: safeStart + endOffset,
    };
  });

  const nextStartNumber = safeStart + cursorOffset;
  const nextSupplementalStamp = formatBatesLabel(
    { prefix: config.prefix, suffix: config.suffix, startNumber: safeStart, padding: safePadding },
    cursorOffset
  );

  return {
    entries,
    totalPages: cursorOffset,
    nextStartNumber,
    nextSupplementalStamp,
  };
}

export async function generateDefDiscoverySampleBatchZip(): Promise<{
  zipBytes: Uint8Array;
  fileName: string;
  batch: DefSampleBatchItem[];
  rangeLog: SupplementalRangeLogSummary;
}> {
  const batch = await generateDefDiscoverySampleBatch();
  const rangeLog = computeSupplementalRangeLog(
    batch.map((b) => ({ fileName: b.fileName, title: b.title, pageCount: b.pageCount })),
    { prefix: 'DEF-', suffix: '', startNumber: 1, padding: 6 }
  );

  const JSZip = await getJSZip();
  const zip = new JSZip();
  for (const item of batch) {
    zip.file(item.fileName, item.bytes);
  }

  const csvHeader = 'File Order,File Name,Pages,Start Bates,End Bates,Next Supplemental Start';
  const csvRows = rangeLog.entries.map((entry, idx) =>
    [
      entry.documentIndex,
      entry.fileName,
      entry.pageCount,
      entry.firstStamp,
      entry.lastStamp,
      idx === rangeLog.entries.length - 1 ? rangeLog.nextSupplementalStamp : '',
    ].join(',')
  );
  zip.file('DEF-Volume1-Range-Log.csv', [csvHeader, ...csvRows].join('\n'));

  const zipBytes = await zip.generateAsync({ type: 'uint8array' });
  return {
    zipBytes,
    fileName: 'LegalBates-DEF-Sample-Batch.zip',
    batch,
    rangeLog,
  };
}

/**
 * Attaches genuine PDF Outlines (clickable bookmarks) to a pdf-lib PDFDocument.
 */
function attachBookmarksToPdfLibDoc(
  pdfDoc: PdfLibNamespace.PDFDocument,
  bookmarks: Array<{ title: string; pageIndex: number }>,
  pdfLib: typeof PdfLibNamespace
): void {
  const { PDFName, PDFNumber, PDFString } = pdfLib;
  const pages = pdfDoc.getPages();
  if (pages.length === 0 || bookmarks.length === 0) return;

  const outlinesDict = pdfDoc.context.obj({});
  const outlinesRef = pdfDoc.context.register(outlinesDict);
  const itemRefs: PdfLibNamespace.PDFRef[] = [];

  for (const bm of bookmarks) {
    const safeIdx = Math.max(0, Math.min(pages.length - 1, bm.pageIndex));
    const destArr = pdfDoc.context.obj([pages[safeIdx].ref, PDFName.of('Fit')]);
    const itemDict = pdfDoc.context.obj({
      Title: PDFString.of(bm.title),
      Parent: outlinesRef,
      Dest: destArr,
    });
    itemRefs.push(pdfDoc.context.register(itemDict));
  }

  for (let i = 0; i < itemRefs.length; i++) {
    const dict = pdfDoc.context.lookup(itemRefs[i]) as PdfLibNamespace.PDFDict;
    if (i > 0) dict.set(PDFName.of('Prev'), itemRefs[i - 1]);
    if (i < itemRefs.length - 1) dict.set(PDFName.of('Next'), itemRefs[i + 1]);
  }

  outlinesDict.set(PDFName.of('Type'), PDFName.of('Outlines'));
  outlinesDict.set(PDFName.of('First'), itemRefs[0]);
  outlinesDict.set(PDFName.of('Last'), itemRefs[itemRefs.length - 1]);
  outlinesDict.set(PDFName.of('Count'), PDFNumber.of(itemRefs.length));

  pdfDoc.catalog.set(PDFName.of('Outlines'), outlinesRef);
  pdfDoc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
}

/**
 * Priority 2: Generates a sample motion brief with an internal draft title,
 * exposed Document Info keys, a real catalog /Metadata XMP XML stream, clickable
 * /Outlines bookmarks, and searchable vector text so paralegals can verify
 * metadata cleanup AND confirm bookmarks/searchable text survive export.
 */
export async function generateSampleDraftBriefPdf(): Promise<Uint8Array> {
  const pdfLib = await getPdfLib();
  const { PDFDocument, PDFName, PDFString, StandardFonts, rgb } = pdfLib;
  const doc = await PDFDocument.create();

  // Internal draft metadata that must be stripped before court filing
  doc.setTitle('INTERNAL DRAFT v4 - Smith Summary Judgment - Check Weak Damages Argument');
  doc.setAuthor('k.henderson@mercerlaw.internal');
  doc.setSubject('Privilege Strategy Draft — Do Not Serve Opposing Counsel');
  doc.setKeywords(['Internal Draft v4', 'Settlement Floor 450k', 'Attorney Work Product']);
  doc.setCreator('Microsoft Word for Microsoft 365 (MacBook Pro)');
  doc.setProducer('Adobe Acrobat Pro 24.0.1 (Macintosh)');
  doc.setCreationDate(new Date('2026-11-18T16:42:00Z'));
  doc.setModificationDate(new Date('2026-12-09T21:14:33Z'));

  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const body = await doc.embedFont(StandardFonts.TimesRoman);

  const pageSpecs = [
    {
      title: 'I. PRELIMINARY STATEMENT',
      lines: [
        'UNITED STATES DISTRICT COURT — MOTION FOR SUMMARY JUDGMENT (PLAINTIFF SMITH)',
        'This 3-page filing draft contains hidden internal Word/Acrobat drafting properties:',
        '- Internal Draft Title inside /Info and XMP <dc:title>',
        '- Associate email inside /Author and XMP <dc:creator>',
        '- Embedded clickable Bookmarks (/Outlines) and searchable vector body text.',
      ],
    },
    {
      title: 'II. STATEMENT OF UNDISPUTED MATERIAL FACTS',
      lines: [
        '1. On March 4, 2025, Defendant executed the Master Supply Agreement attached as Exhibit A.',
        '2. Payment invoices numbered INV-8841 through INV-8849 remain unpaid in full.',
        '3. Filing Verification Rule: Stripping Document Info and XMP metadata removes hidden',
        'draft titles and author names without breaking CM/ECF bookmarks or text searchability.',
      ],
    },
    {
      title: 'III. CONCLUSION & CERTIFICATE OF COMPLIANCE',
      lines: [
        'For the foregoing reasons, Plaintiff respectfully requests partial summary judgment.',
        'Post-export check: Verify Document Info & XMP read clean while 3 Outlines bookmarks',
        'and 100% of searchable vector brief text remain intact before uploading to CM/ECF.',
      ],
    },
  ];

  pageSpecs.forEach((spec) => {
    const p = doc.addPage([612, 792]);
    p.drawText(spec.title, { x: 64, y: 716, size: 12, font: bold, color: rgb(0.08, 0.1, 0.15) });
    p.drawLine({ start: { x: 64, y: 702 }, end: { x: 548, y: 702 }, thickness: 0.75, color: rgb(0.76, 0.8, 0.85) });
    let y = 670;
    for (const line of spec.lines) {
      p.drawText(line, { x: 64, y, size: 10.5, font: body, color: rgb(0.12, 0.14, 0.18) });
      y -= 22;
    }
  });

  // Embed real catalog-level XMP XML stream (/Metadata)
  const xmpXml = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/">
      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">INTERNAL DRAFT v4 - Smith Summary Judgment - Check Weak Damages Argument</rdf:li></rdf:Alt></dc:title>
      <dc:creator><rdf:Seq><rdf:li>k.henderson@mercerlaw.internal</rdf:li></rdf:Seq></dc:creator>
      <xmp:CreatorTool>Microsoft Word for Microsoft 365 (Internal Draft)</xmp:CreatorTool>
      <pdf:Producer>Adobe Acrobat Pro 24.0.1 (Macintosh)</pdf:Producer>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

  const xmpStream = doc.context.flateStream(xmpXml, {
    Type: PDFName.of('Metadata'),
    Subtype: PDFName.of('XML'),
  });
  const xmpRef = doc.context.register(xmpStream);
  doc.catalog.set(PDFName.of('Metadata'), xmpRef);

  // Add one /Annots sticky-note annotation on page 1 so deeper inspection detects it cleanly
  const firstPage = doc.getPages()[0];
  const noteDict = doc.context.obj({
    Type: PDFName.of('Annot'),
    Subtype: PDFName.of('Text'),
    Rect: [520, 690, 540, 710],
    Contents: PDFString.of('Internal Partner Review Note: Verify damages exhibit citation before filing.'),
  });
  const noteRef = doc.context.register(noteDict);
  firstPage.node.set(PDFName.of('Annots'), doc.context.obj([noteRef]));

  // Attach 3 clickable PDF Outlines bookmarks
  attachBookmarksToPdfLibDoc(
    doc,
    [
      { title: 'I. Preliminary Statement', pageIndex: 0 },
      { title: 'II. Statement of Undisputed Facts', pageIndex: 1 },
      { title: 'III. Conclusion & Compliance', pageIndex: 2 },
    ],
    pdfLib
  );

  return await doc.save();
}

export function countPdfOutlines(
  pdfDoc: PdfLibNamespace.PDFDocument,
  pdfLib: typeof PdfLibNamespace
): number {
  const { PDFDict, PDFName } = pdfLib;
  try {
    const outlines = pdfDoc.catalog.lookup(PDFName.of('Outlines'));
    if (!(outlines instanceof PDFDict)) return 0;

    const first = outlines.get(PDFName.of('First'));
    if (!first) return 0;

    let count = 0;
    const visited = new Set<unknown>();
    let currentRef: unknown = first;
    while (currentRef && !visited.has(currentRef)) {
      visited.add(currentRef);
      const node = pdfDoc.context.lookup(currentRef as PdfLibNamespace.PDFRef);
      if (!(node instanceof PDFDict)) break;
      count += 1;
      currentRef = node.get(PDFName.of('Next'));
    }
    return count;
  } catch {
    return 0;
  }
}

export async function inspectMetadataAndFilingCheck(
  pdfBytes: Uint8Array,
  searchableCharCount: number | null = null
): Promise<MetadataFilingCheckReport> {
  const pdfLib = await getPdfLib();
  const { PDFArray, PDFDict, PDFDocument, PDFName } = pdfLib;
  const doc = await PDFDocument.load(pdfBytes, { updateMetadata: false });

  const title = (doc.getTitle() || '').trim();
  const author = (doc.getAuthor() || '').trim();
  const creator = (doc.getCreator() || '').trim();
  const producer = (doc.getProducer() || '').trim();
  const cDate = doc.getCreationDate();
  const mDate = doc.getModificationDate();

  const titleCleared = title === '';
  const authorCleared = author === '';
  const creatorCleared = creator === '';
  const producerCleared = producer === '';
  const datesNeutralized =
    (!cDate || cDate.getTime() === 0) && (!mDate || mDate.getTime() === 0);

  const xmpCleared = !doc.catalog.has(PDFName.of('Metadata'));
  const pieceInfoCleared = !doc.catalog.has(PDFName.of('PieceInfo'));

  let remainingAnnotations = 0;
  for (const page of doc.getPages()) {
    const annots = page.node.lookup(PDFName.of('Annots'));
    if (annots instanceof PDFArray) {
      remainingAnnotations += annots.size();
    }
  }

  let remainingAttachments = 0;
  const names = doc.catalog.lookup(PDFName.of('Names'));
  if (names instanceof PDFDict) {
    const embedded = names.lookup(PDFName.of('EmbeddedFiles'));
    if (embedded instanceof PDFDict) {
      const arr = embedded.lookup(PDFName.of('Names'));
      remainingAttachments = arr instanceof PDFArray ? Math.floor(arr.size() / 2) : 1;
    }
  }

  const outlineBookmarkCount = countPdfOutlines(doc, pdfLib);
  const bookmarksSurvived = outlineBookmarkCount > 0;
  const searchableTextSurvived =
    searchableCharCount === null ? null : searchableCharCount > 0;

  return {
    titleCleared,
    authorCleared,
    creatorCleared,
    producerCleared,
    datesNeutralized,
    xmpCleared,
    pieceInfoCleared,
    remainingAnnotations,
    remainingAttachments,
    outlineBookmarkCount,
    bookmarksSurvived,
    searchableCharCount,
    searchableTextSurvived,
    allQuickCleanupCleared:
      titleCleared &&
      authorCleared &&
      creatorCleared &&
      producerCleared &&
      datesNeutralized &&
      xmpCleared &&
      pieceInfoCleared,
  };
}

/**
 * Priority 3: Generates a 2-page Mock Court Exhibit (Exhibit-C-Wire-Authorization.pdf):
 * - Page 1: Searchable digital text containing a repeated financial account number (4829-7710-3391)
 *   appearing 3 times so pattern scanning stages all 3 boxes automatically.
 * - Page 2: Authorization page featuring an embedded scanned/raster handwritten PNG signature
 *   so regex text scans skip it and require drawing a manual blackout box before 300-DPI export.
 */
export async function generateMockCourtExhibitPdf(): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  const doc = await PDFDocument.create();
  doc.setTitle('Exhibit C — Wire Transfer Authorization (Mock Court Exhibit)');

  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const body = await doc.embedFont(StandardFonts.TimesRoman);
  const mono = await doc.embedFont(StandardFonts.Courier);

  // Page 1: Repeated searchable account number 4829-7710-3391
  const p1 = doc.addPage([612, 792]);
  p1.drawText('COURT EXHIBIT C — WIRE AUTHORIZATION & ESCROW SCHEDULE (PAGE 1)', {
    x: 54,
    y: 720,
    size: 11.5,
    font: bold,
    color: rgb(0.08, 0.1, 0.15),
  });
  p1.drawLine({ start: { x: 54, y: 706 }, end: { x: 558, y: 706 }, thickness: 0.75, color: rgb(0.75, 0.78, 0.84) });

  const p1Lines = [
    '1. ORIGINATING OPERATING ACCOUNT (SUBJECT TO FRCP RULE 5.2 REDACTION)',
    'Primary Treasury Account Number: 4829-7710-3391',
    'Bank Institution: First Republic Commercial Clearing | Transfer Ref: WIRE-2026-091',
    '',
    '2. DISBURSEMENT LEDGER SUMMARY',
    'Tranche A ($125,000.00) debited from Account No. 4829-7710-3391 on Jan 14, 2026.',
    'Tranche B ($84,500.00) debited from Account No. 4829-7710-3391 on Feb 02, 2026.',
    '',
    'Redaction Note: Automated pattern scanning detects all three masked ledger',
    'entries above on Page 1, whereas the scanned handwritten signature on Page 2',
    'is an embedded raster image requiring a manual blackout rectangle.',
  ];
  let y = 674;
  for (const line of p1Lines) {
    const useMono = line.includes('4829-7710-3391');
    p1.drawText(line, {
      x: 54,
      y,
      size: 10.5,
      maxWidth: 504,
      font: useMono ? mono : body,
      color: rgb(0.1, 0.13, 0.18),
    });
    y -= line === '' ? 14 : 21;
  }

  // Page 2: Vector attestation text + embedded raster PNG signature (no selectable text inside image)
  const p2 = doc.addPage([612, 792]);
  p2.drawText('COURT EXHIBIT C — EXECUTED SIGNATORY PAGE (PAGE 2)', {
    x: 54,
    y: 720,
    size: 11.5,
    font: bold,
    color: rgb(0.08, 0.1, 0.15),
  });
  p2.drawLine({ start: { x: 54, y: 706 }, end: { x: 558, y: 706 }, thickness: 0.75, color: rgb(0.75, 0.78, 0.84) });

  p2.drawText('Authorized Signatory Attestation (Scanned Signature Image Below):', {
    x: 54,
    y: 668,
    size: 10.5,
    font: bold,
    color: rgb(0.12, 0.14, 0.18),
  });
  p2.drawText(
    'Because the handwritten signature below is an embedded raster PNG image with zero PDF text',
    { x: 54, y: 642, size: 10, maxWidth: 504, font: body, color: rgb(0.22, 0.25, 0.32) }
  );
  p2.drawText(
    'characters, automated regex scans skip it. Drag a manual box over the signature box before export.',
    { x: 54, y: 624, size: 10, maxWidth: 504, font: body, color: rgb(0.22, 0.25, 0.32) }
  );

  const pngBytes = generateScannedSignaturePng(220, 64);
  const sigImg = await doc.embedPng(pngBytes);
  p2.drawImage(sigImg, {
    x: 54,
    y: 520,
    width: 220,
    height: 64,
  });
  p2.drawText('Handwritten Signatory Graphic (Raster Image — Manual Redaction Required)', {
    x: 54,
    y: 502,
    size: 9,
    font: body,
    color: rgb(0.32, 0.36, 0.42),
  });

  return await doc.save();
}
