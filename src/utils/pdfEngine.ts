import type * as PdfLibNamespace from 'pdf-lib';
import type * as PdfJsNamespace from 'pdfjs-dist';
import {
  calculateBatesPosition,
  clampOpacity,
  combineBatesAndExhibitLine,
  computeMarginShrinkTransform,
  DEFAULT_METADATA_STRIP_OPTIONS,
  DEFAULT_REDACTION_EXPORT_OPTIONS,
  DEFAULT_SHRINK_BORDER_PT,
  formatBatesLabel,
  getStampColorRgb,
  resolveConfidentialityNoticeText,
  resolveRedactionRenderScale,
  type BatesConfig,
  type ExtractedTextItem,
  type MarginShrinkTransform,
  type MetadataStripOptions,
  type PdfMetadataSnapshot,
  type RedactionBox,
  type RedactionExportOptions,
  type StampAlignment,
  type StampFontFamily,
} from './legalWorkflows';
import {
  calculateExhibitStickerPdfRect,
  formatExhibitStickerSummary,
  getExhibitPartyStyle,
  resolveExhibitStickerDimensionsPt,
  type ExhibitStickerConfig,
} from './exhibitSticker';

let pdfJsLoaderPromise: Promise<typeof PdfJsNamespace> | null = null;
let pdfLibLoaderPromise: Promise<typeof PdfLibNamespace> | null = null;

/**
 * Memoized on-demand loader for pdf-lib (~419KB / 175KB gzip).
 * Defers downloading and parsing pdf-lib until a user actually uploads, samples,
 * or exports a PDF so initial mobile FCP, LCP, and TBT stay fast.
 */
async function getPdfLib(): Promise<typeof PdfLibNamespace> {
  if (!pdfLibLoaderPromise) {
    pdfLibLoaderPromise = import('pdf-lib');
  }
  return pdfLibLoaderPromise;
}

/**
 * Memoized on-demand loader for pdfjs-dist and its web worker.
 * Defers downloading the ~380KB PDF worker until a user actually uploads or previews a PDF,
 * protecting initial LCP, FCP, and INP without affecting live preview latency.
 */
async function getPdfJs(): Promise<typeof PdfJsNamespace> {
  if (!pdfJsLoaderPromise) {
    pdfJsLoaderPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjsMod, workerMod]) => {
      if (!pdfjsMod.GlobalWorkerOptions.workerSrc) {
        pdfjsMod.GlobalWorkerOptions.workerSrc = workerMod.default;
      }
      return pdfjsMod;
    });
  }
  return pdfJsLoaderPromise;
}

export async function loadPdfJsDocument(
  data: Uint8Array
): Promise<PdfJsNamespace.PDFDocumentProxy> {
  const pdfjsLib = await getPdfJs();
  // Pass a copy of Uint8Array so pdfjs worker transfer doesn't detach the caller's buffer
  const cloned = new Uint8Array(data);
  const loadingTask = pdfjsLib.getDocument({
    data: cloned,
  });
  return await loadingTask.promise;
}

export async function extractPdfMetadata(data: Uint8Array): Promise<PdfMetadataSnapshot> {
  const { PDFDocument, PDFName, PDFArray, PDFDict } = await getPdfLib();
  const pdfDoc = await PDFDocument.load(data, { updateMetadata: false });
  const catalog = pdfDoc.catalog;
  const hasXmpStream = catalog.has(PDFName.of('Metadata'));

  let annotationCount = 0;
  try {
    for (const page of pdfDoc.getPages()) {
      const annots = page.node.lookup(PDFName.of('Annots'));
      if (annots instanceof PDFArray) {
        annotationCount += annots.size();
      }
    }
  } catch {
    annotationCount = 0;
  }

  let attachmentCount = 0;
  try {
    const namesDict = catalog.lookup(PDFName.of('Names'));
    if (namesDict instanceof PDFDict) {
      const embeddedFiles = namesDict.lookup(PDFName.of('EmbeddedFiles'));
      if (embeddedFiles instanceof PDFDict) {
        const namesArr = embeddedFiles.lookup(PDFName.of('Names'));
        if (namesArr instanceof PDFArray) {
          attachmentCount = Math.floor(namesArr.size() / 2);
        } else {
          attachmentCount = 1;
        }
      }
    }
  } catch {
    attachmentCount = 0;
  }

  const createDate = pdfDoc.getCreationDate();
  const modDate = pdfDoc.getModificationDate();

  return {
    title: pdfDoc.getTitle() || '(Not set)',
    author: pdfDoc.getAuthor() || '(Not set)',
    subject: pdfDoc.getSubject() || '(Not set)',
    keywords: pdfDoc.getKeywords() || '(Not set)',
    creator: pdfDoc.getCreator() || '(Not set)',
    producer: pdfDoc.getProducer() || '(Not set)',
    creationDate: createDate
      ? createDate.toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
      : '(Not set)',
    modificationDate: modDate
      ? modDate.toISOString().slice(0, 19).replace('T', ' ') + ' UTC'
      : '(Not set)',
    hasXmpStream,
    annotationCount,
    attachmentCount,
  };
}

export function sanitizePdfLibDocumentMetadata(
  pdfDoc: PdfLibNamespace.PDFDocument,
  pdfNameCtor?: typeof PdfLibNamespace.PDFName,
  options?: Partial<MetadataStripOptions>
): void {
  const opts: MetadataStripOptions = {
    ...DEFAULT_METADATA_STRIP_OPTIONS,
    ...options,
  };

  if (opts.stripDocumentInfo) {
    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setCreator('');
    pdfDoc.setProducer('');
    pdfDoc.setCreationDate(new Date(0));
    pdfDoc.setModificationDate(new Date(0));
  }

  if (opts.stripXmp) {
    try {
      if (pdfNameCtor) {
        pdfDoc.catalog.delete(pdfNameCtor.of('Metadata'));
        pdfDoc.catalog.delete(pdfNameCtor.of('PieceInfo'));
      } else {
        for (const [key] of pdfDoc.catalog.entries()) {
          const keyStr = key.asString();
          if (keyStr === '/Metadata' || keyStr === '/PieceInfo') {
            pdfDoc.catalog.delete(key);
          }
        }
      }
    } catch {
      // Catalog keys removed if present
    }
  }

  if (opts.stripAnnotations) {
    try {
      for (const page of pdfDoc.getPages()) {
        if (pdfNameCtor) {
          page.node.delete(pdfNameCtor.of('Annots'));
        } else {
          for (const [key] of page.node.entries()) {
            if (key.asString() === '/Annots') {
              page.node.delete(key);
            }
          }
        }
      }
    } catch {
      // Page annotations removed if present
    }
  }

  if (opts.stripAttachments) {
    try {
      if (pdfNameCtor) {
        const namesObj = pdfDoc.catalog.lookup(pdfNameCtor.of('Names'));
        if (namesObj && 'delete' in namesObj && typeof namesObj.delete === 'function') {
          (namesObj as PdfLibNamespace.PDFDict).delete(pdfNameCtor.of('EmbeddedFiles'));
        }
      }
    } catch {
      // Embedded file attachments removed if present
    }
  }
}

export async function extractPdfTextItems(
  pdfProxy: PdfJsNamespace.PDFDocumentProxy
): Promise<ExtractedTextItem[]> {
  const extracted: ExtractedTextItem[] = [];

  for (let pageNum = 1; pageNum <= pdfProxy.numPages; pageNum++) {
    const page = await pdfProxy.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.0 });
    const textContent = await page.getTextContent();

    interface RawLineGroup {
      text: string;
      tx: number;
      ty: number;
      endX: number;
      height: number;
    }

    const lineGroups: RawLineGroup[] = [];

    for (const rawItem of textContent.items) {
      if (!('str' in rawItem) || !rawItem.str.trim()) continue;

      const tx = rawItem.transform[4];
      const ty = rawItem.transform[5];
      const itemWidth = rawItem.width || Math.max(12, rawItem.str.length * 6);
      const itemHeight = Math.abs(rawItem.height || rawItem.transform[3] || 11);

      const prevGroup = lineGroups[lineGroups.length - 1];
      if (prevGroup && Math.abs(prevGroup.ty - ty) < 2.5 && tx >= prevGroup.tx) {
        const gap = tx - prevGroup.endX;
        const separator =
          gap > 2 && !prevGroup.text.endsWith(' ') && !rawItem.str.startsWith(' ') ? ' ' : '';
        prevGroup.text += separator + rawItem.str;
        prevGroup.endX = Math.max(prevGroup.endX, tx + itemWidth);
        prevGroup.height = Math.max(prevGroup.height, itemHeight);
      } else {
        lineGroups.push({
          text: rawItem.str,
          tx,
          ty,
          endX: tx + itemWidth,
          height: itemHeight,
        });
      }
    }

    for (const group of lineGroups) {
      const totalWidth = Math.max(12, group.endX - group.tx);
      const normX = Math.max(0, Math.min(1, group.tx / viewport.width));
      const topY = viewport.height - group.ty - group.height * 0.85;
      const normY = Math.max(0, Math.min(1, topY / viewport.height));
      const normW = Math.max(0.01, Math.min(1 - normX, totalWidth / viewport.width));
      const normH = Math.max(0.012, Math.min(1 - normY, (group.height * 1.15) / viewport.height));

      extracted.push({
        text: group.text,
        page: pageNum,
        x: normX,
        y: normY,
        width: normW,
        height: normH,
      });
    }
  }

  return extracted;
}

export interface SearchableTextVerificationReport {
  totalChars: number;
  searchablePageCount: number;
  totalPages: number;
  pages: Array<{
    page: number;
    charCount: number;
    hasSearchableText: boolean;
  }>;
}

export async function verifySearchableTextInPdfBytes(
  pdfBytes: Uint8Array
): Promise<SearchableTextVerificationReport> {
  const proxy = await loadPdfJsDocument(pdfBytes);
  const items = await extractPdfTextItems(proxy);
  const charByPage = new Map<number, number>();
  for (let p = 1; p <= proxy.numPages; p++) {
    charByPage.set(p, 0);
  }
  for (const item of items) {
    const cleanLen = item.text.replace(/\s+/g, '').length;
    charByPage.set(item.page, (charByPage.get(item.page) || 0) + cleanLen);
  }
  const pages = Array.from(charByPage.entries()).map(([page, charCount]) => ({
    page,
    charCount,
    hasSearchableText: charCount > 0,
  }));
  const totalChars = pages.reduce((acc, p) => acc + p.charCount, 0);
  const searchablePageCount = pages.filter((p) => p.hasSearchableText).length;
  return {
    totalChars,
    searchablePageCount,
    totalPages: proxy.numPages,
    pages,
  };
}

async function resolveStandardFont(
  pdfDoc: PdfLibNamespace.PDFDocument,
  family: StampFontFamily,
  StandardFonts: typeof PdfLibNamespace.StandardFonts
): Promise<PdfLibNamespace.PDFFont> {
  switch (family) {
    case 'Times-Roman':
      return await pdfDoc.embedFont(StandardFonts.TimesRoman);
    case 'Courier':
      return await pdfDoc.embedFont(StandardFonts.Courier);
    case 'Helvetica':
    default:
      return await pdfDoc.embedFont(StandardFonts.Helvetica);
  }
}

/**
 * Embeds a source PDF page into a new blank page of identical dimensions inside `outDoc`,
 * uniformly scaled and centered inside a clean white border zone of `marginPt` points.
 * Prevents stamps, exhibit labels, or confidentiality legends from overlapping page content.
 */
export async function applyMarginShrink(
  outDoc: PdfLibNamespace.PDFDocument,
  srcPage: PdfLibNamespace.PDFPage,
  marginPt: number = DEFAULT_SHRINK_BORDER_PT
): Promise<{ page: PdfLibNamespace.PDFPage; transform: MarginShrinkTransform }> {
  const { width: origWidth, height: origHeight } = srcPage.getSize();
  const transform = computeMarginShrinkTransform(origWidth, origHeight, marginPt);
  const embedded = await outDoc.embedPage(srcPage);
  const targetPage = outDoc.addPage([origWidth, origHeight]);

  targetPage.drawPage(embedded, {
    x: transform.offsetX,
    y: transform.offsetY,
    width: transform.drawW,
    height: transform.drawH,
  });

  return { page: targetPage, transform };
}

function calculateStampPositionInBand(
  pageWidth: number,
  pageHeight: number,
  textWidth: number,
  fontSize: number,
  alignment: StampAlignment,
  marginPt: number,
  shrinkTransform: MarginShrinkTransform | null
): { x: number; y: number } {
  if (!shrinkTransform) {
    return calculateBatesPosition(pageWidth, pageHeight, textWidth, fontSize, alignment, marginPt);
  }

  const horizontalInset = Math.max(14, Math.min(28, shrinkTransform.offsetX * 0.5));
  let x = horizontalInset;
  if (alignment.endsWith('center')) {
    x = (pageWidth - textWidth) / 2;
  } else if (alignment.endsWith('right')) {
    x = pageWidth - horizontalInset - textWidth;
  }

  const borderBand = Math.max(fontSize + 4, shrinkTransform.offsetY);
  const y = alignment.startsWith('top')
    ? pageHeight - (borderBand + fontSize) / 2
    : (borderBand - fontSize) / 2;

  return {
    x: Math.max(8, Math.min(pageWidth - textWidth - 8, x)),
    y: Math.max(6, Math.min(pageHeight - fontSize - 6, y)),
  };
}

export interface ExportBatesOptions {
  exhibitLabel?: string;
}

export async function exportBatesStampedPdf(
  sourceBytes: Uint8Array,
  config: BatesConfig,
  startingOffset = 0,
  options?: ExportBatesOptions
): Promise<{
  bytes: Uint8Array;
  firstStamp: string;
  lastStamp: string;
  pageCount: number;
  shrunkForMargin: boolean;
}> {
  const { PDFDocument, PDFName, StandardFonts, rgb } = await getPdfLib();
  const srcDoc = await PDFDocument.load(sourceBytes);
  const srcPages = srcDoc.getPages();

  const shouldShrink = Boolean(config.shrinkPageForMargin);
  const pdfDoc = shouldShrink ? await PDFDocument.create() : srcDoc;

  const font = await resolveStandardFont(pdfDoc, config.fontFamily, StandardFonts);
  const noticeFontFamily = config.confidentialityFontFamily ?? config.fontFamily;
  const noticeFont =
    noticeFontFamily === config.fontFamily
      ? font
      : await resolveStandardFont(pdfDoc, noticeFontFamily, StandardFonts);

  const stampColor = getStampColorRgb(config.textColor);
  const stampRgb = rgb(stampColor.r, stampColor.g, stampColor.b);

  const noticeTextRaw = resolveConfidentialityNoticeText(config);
  const noticeTextSafe = noticeTextRaw ? toSafeWinAnsiText(noticeTextRaw) : '';
  const noticeFontSize = Math.max(8, Math.min(20, config.confidentialityFontSize ?? Math.max(8, config.fontSize - 1)));
  const noticeOpacity = clampOpacity(config.confidentialityOpacity);
  const noticePosition: StampAlignment = config.confidentialityPosition ?? 'bottom-left';

  const rawExhibitLabel = (options?.exhibitLabel ?? '').trim();
  const exhibitLabelSafe = rawExhibitLabel ? toSafeWinAnsiText(rawExhibitLabel) : '';
  const exhibitPlacement = config.exhibitLabelPlacement ?? 'separate-corner';
  const exhibitCorner: StampAlignment = config.exhibitLabelCorner ?? 'top-left';

  let firstStamp = '';
  let lastStamp = '';

  for (let idx = 0; idx < srcPages.length; idx++) {
    const srcPage = srcPages[idx];
    let targetPage = srcPage;
    let shrinkTransform: MarginShrinkTransform | null = null;

    if (shouldShrink) {
      const shrunk = await applyMarginShrink(
        pdfDoc,
        srcPage,
        config.shrinkBorderPt ?? DEFAULT_SHRINK_BORDER_PT
      );
      targetPage = shrunk.page;
      shrinkTransform = shrunk.transform;
    }

    const baseBatesLabel = formatBatesLabel(config, startingOffset + idx);
    if (idx === 0) firstStamp = baseBatesLabel;
    if (idx === srcPages.length - 1) lastStamp = baseBatesLabel;

    const primaryLabel = toSafeWinAnsiText(
      combineBatesAndExhibitLine(baseBatesLabel, exhibitLabelSafe, exhibitPlacement)
    );

    const { width, height } = targetPage.getSize();
    const batesWidth = font.widthOfTextAtSize(primaryLabel, config.fontSize);
    const batesPos = calculateStampPositionInBand(
      width,
      height,
      batesWidth,
      config.fontSize,
      config.alignment,
      config.marginPt,
      shrinkTransform
    );

    targetPage.drawText(primaryLabel, {
      x: batesPos.x,
      y: batesPos.y,
      size: config.fontSize,
      font,
      color: stampRgb,
    });

    // Separate-corner Exhibit label (when enabled and not combined on the Bates line)
    if (exhibitLabelSafe && exhibitPlacement === 'separate-corner') {
      const exhWidth = font.widthOfTextAtSize(exhibitLabelSafe, config.fontSize);
      const exhPos = calculateStampPositionInBand(
        width,
        height,
        exhWidth,
        config.fontSize,
        exhibitCorner,
        config.marginPt,
        shrinkTransform
      );
      targetPage.drawText(exhibitLabelSafe, {
        x: exhPos.x,
        y: exhPos.y,
        size: config.fontSize,
        font,
        color: stampRgb,
      });
    }

    // Confidentiality legend (independent corner, font, size & opacity)
    if (noticeTextSafe) {
      const noticeWidth = noticeFont.widthOfTextAtSize(noticeTextSafe, noticeFontSize);
      const noticePos = calculateStampPositionInBand(
        width,
        height,
        noticeWidth,
        noticeFontSize,
        noticePosition,
        config.marginPt,
        shrinkTransform
      );
      targetPage.drawText(noticeTextSafe, {
        x: noticePos.x,
        y: noticePos.y,
        size: noticeFontSize,
        font: noticeFont,
        color: stampRgb,
        opacity: noticeOpacity,
      });
    }
  }

  if (config.sanitizeMetadataOnExport) {
    sanitizePdfLibDocumentMetadata(pdfDoc, PDFName);
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes,
    firstStamp,
    lastStamp,
    pageCount: srcPages.length,
    shrunkForMargin: shouldShrink,
  };
}

function toSafeWinAnsiText(value: string): string {
  return value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\xFF]/g, '');
}

export async function exportExhibitStickerPdf(
  sourceBytes: Uint8Array,
  config: ExhibitStickerConfig
): Promise<{ bytes: Uint8Array; stickerSummary: string; stampedPages: number; pageCount: number }> {
  const { PDFDocument, PDFName, StandardFonts, rgb } = await getPdfLib();
  const pdfDoc = await PDFDocument.load(sourceBytes);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);
  const pages = pdfDoc.getPages();

  const partyStyle = getExhibitPartyStyle(config.party);
  const stampStyle = config.stampStyle === 'clean-vector' ? 'clean-vector' : 'classic-box';
  const { width: stickerW, height: stickerH } = resolveExhibitStickerDimensionsPt(config);
  const headerBarHeight = 17;
  const headerLabel = toSafeWinAnsiText(partyStyle.headerText);
  const exhibitTitle = toSafeWinAnsiText((config.exhibitId || 'EXHIBIT A').trim() || 'EXHIBIT A');
  const docketCaption =
    config.showDocketNo && config.docketNo.trim()
      ? toSafeWinAnsiText(config.docketNo.trim())
      : '';

  const targetPages = config.applyToAllPages ? pages : pages.slice(0, 1);

  for (const page of targetPages) {
    const { width: pageW, height: pageH } = page.getSize();
    const { x, y } = calculateExhibitStickerPdfRect(
      pageW,
      pageH,
      stickerW,
      stickerH,
      config.position,
      28,
      config.customCoords
    );

    const accentColor = rgb(partyStyle.rgbHeader.r, partyStyle.rgbHeader.g, partyStyle.rgbHeader.b);

    if (stampStyle === 'clean-vector') {
      // Clean Vector Exhibit Stamp: transparent background + double-rule court stamp frame
      page.drawRectangle({
        x,
        y,
        width: stickerW,
        height: stickerH,
        borderColor: accentColor,
        borderWidth: 1.75,
      });
      page.drawRectangle({
        x: x + 3,
        y: y + 3,
        width: stickerW - 6,
        height: stickerH - 6,
        borderColor: accentColor,
        borderWidth: 0.6,
      });

      const headerY = y + stickerH - headerBarHeight;
      const headerFontSize = 8;
      const headerTextW = boldFont.widthOfTextAtSize(headerLabel, headerFontSize);
      page.drawText(headerLabel, {
        x: x + (stickerW - headerTextW) / 2,
        y: headerY + 4.5,
        size: headerFontSize,
        font: boldFont,
        color: accentColor,
      });

      page.drawLine({
        start: { x: x + 8, y: headerY },
        end: { x: x + stickerW - 8, y: headerY },
        thickness: 0.75,
        color: accentColor,
      });

      let titleFontSize = 15;
      while (titleFontSize > 9 && boldFont.widthOfTextAtSize(exhibitTitle, titleFontSize) > stickerW - 18) {
        titleFontSize -= 0.5;
      }
      const titleW = boldFont.widthOfTextAtSize(exhibitTitle, titleFontSize);
      const titleY = docketCaption ? y + 23 : y + 14;
      page.drawText(exhibitTitle, {
        x: x + (stickerW - titleW) / 2,
        y: titleY,
        size: titleFontSize,
        font: boldFont,
        color: accentColor,
      });

      if (docketCaption) {
        let docketFontSize = 8;
        while (docketFontSize > 6 && monoFont.widthOfTextAtSize(docketCaption, docketFontSize) > stickerW - 16) {
          docketFontSize -= 0.5;
        }
        const docketW = monoFont.widthOfTextAtSize(docketCaption, docketFontSize);
        page.drawText(docketCaption, {
          x: x + (stickerW - docketW) / 2,
          y: y + 8,
          size: docketFontSize,
          font: monoFont,
          color: rgb(71 / 255, 85 / 255, 105 / 255),
        });
      }
    } else {
      // Classic Bordered Sticker: tinted card fill & crisp 2pt border matching party color
      page.drawRectangle({
        x,
        y,
        width: stickerW,
        height: stickerH,
        color: rgb(partyStyle.rgbBody.r, partyStyle.rgbBody.g, partyStyle.rgbBody.b),
        borderColor: accentColor,
        borderWidth: 2,
      });

      // Top solid party header bar
      const headerY = y + stickerH - headerBarHeight;
      page.drawRectangle({
        x,
        y: headerY,
        width: stickerW,
        height: headerBarHeight,
        color: accentColor,
      });

      const headerFontSize = 8.5;
      const headerTextW = boldFont.widthOfTextAtSize(headerLabel, headerFontSize);
      page.drawText(headerLabel, {
        x: x + (stickerW - headerTextW) / 2,
        y: headerY + 5,
        size: headerFontSize,
        font: boldFont,
        color: rgb(1, 1, 1),
      });

      // Center bold black title (#0F172A)
      let titleFontSize = 15;
      while (titleFontSize > 9 && boldFont.widthOfTextAtSize(exhibitTitle, titleFontSize) > stickerW - 18) {
        titleFontSize -= 0.5;
      }
      const titleW = boldFont.widthOfTextAtSize(exhibitTitle, titleFontSize);
      const titleY = docketCaption ? y + 23 : y + 14;
      page.drawText(exhibitTitle, {
        x: x + (stickerW - titleW) / 2,
        y: titleY,
        size: titleFontSize,
        font: boldFont,
        color: rgb(15 / 255, 23 / 255, 42 / 255),
      });

      // Bottom subtle monospace caption (#475569)
      if (docketCaption) {
        let docketFontSize = 8;
        while (docketFontSize > 6 && monoFont.widthOfTextAtSize(docketCaption, docketFontSize) > stickerW - 14) {
          docketFontSize -= 0.5;
        }
        const docketW = monoFont.widthOfTextAtSize(docketCaption, docketFontSize);
        page.drawText(docketCaption, {
          x: x + (stickerW - docketW) / 2,
          y: y + 8,
          size: docketFontSize,
          font: monoFont,
          color: rgb(71 / 255, 85 / 255, 105 / 255),
        });
      }
    }
  }

  sanitizePdfLibDocumentMetadata(pdfDoc, PDFName);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    bytes,
    stickerSummary: formatExhibitStickerSummary(config),
    stampedPages: targetPages.length,
    pageCount: pages.length,
  };
}

export async function exportSanitizedMetadataOnlyPdf(
  sourceBytes: Uint8Array,
  options?: Partial<MetadataStripOptions>
): Promise<Uint8Array> {
  const { PDFDocument, PDFName } = await getPdfLib();
  const pdfDoc = await PDFDocument.load(sourceBytes);
  sanitizePdfLibDocumentMetadata(pdfDoc, PDFName, options);
  return await pdfDoc.save({ useObjectStreams: true });
}

export async function exportPermanentlyRedactedPdf(
  sourceBytes: Uint8Array,
  redactions: RedactionBox[],
  onProgress?: (currentPage: number, totalPages: number) => void,
  options?: Partial<RedactionExportOptions>
): Promise<{ bytes: Uint8Array; appliedCount: number; pageCount: number }> {
  const [{ PDFDocument, PDFName }, pdfProxy] = await Promise.all([
    getPdfLib(),
    loadPdfJsDocument(sourceBytes),
  ]);
  const outDoc = await PDFDocument.create();
  const activeBoxes = redactions.filter((r) => r.enabled);
  const resolvedOpts: RedactionExportOptions = {
    ...DEFAULT_REDACTION_EXPORT_OPTIONS,
    ...options,
  };
  let appliedCount = 0;

  for (let pageNum = 1; pageNum <= pdfProxy.numPages; pageNum++) {
    onProgress?.(pageNum, pdfProxy.numPages);
    const page = await pdfProxy.getPage(pageNum);
    const baseViewport = page.getViewport({ scale: 1.0 });
    const renderScale = resolveRedactionRenderScale(
      resolvedOpts.dpi,
      baseViewport.width,
      baseViewport.height
    );
    const hiViewport = page.getViewport({ scale: renderScale });

    const offscreen = document.createElement('canvas');
    offscreen.width = Math.floor(hiViewport.width);
    offscreen.height = Math.floor(hiViewport.height);
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize 2D rendering context for high-DPI flattening.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);

    await page.render({
      canvasContext: ctx,
      viewport: hiViewport,
      canvas: offscreen,
    }).promise;

    // Burn permanent opaque redaction rectangles directly into the rasterized pixel buffer
    const pageBoxes = activeBoxes.filter((b) => b.page === pageNum);
    const isWhiteout = resolvedOpts.fillColor === '#FFFFFF';
    const labelText = resolvedOpts.codeLabel !== 'None' ? resolvedOpts.codeLabel : '';

    for (const box of pageBoxes) {
      const rx = box.x * offscreen.width;
      const ry = box.y * offscreen.height;
      const rw = box.width * offscreen.width;
      const rh = box.height * offscreen.height;
      ctx.fillStyle = resolvedOpts.fillColor;
      ctx.fillRect(rx, ry, rw, rh);
      if (isWhiteout) {
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = Math.max(1.5, renderScale * 0.6);
        ctx.strokeRect(rx, ry, rw, rh);
      }
      if (labelText && rw >= 36 && rh >= 16) {
        const fontSizePx = Math.max(10, Math.min(Math.floor(rh * 0.52), Math.floor(rw / (labelText.length * 0.72)), 26));
        ctx.fillStyle = isWhiteout ? '#09090B' : '#FFFFFF';
        ctx.font = `600 ${fontSizePx}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, rx + rw / 2, ry + rh / 2, Math.max(12, rw - 8));
      }
      appliedCount++;
    }

    const pngDataUrl = offscreen.toDataURL('image/png');
    const pngImage = await outDoc.embedPng(pngDataUrl);
    const newPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
    newPage.drawImage(pngImage, {
      x: 0,
      y: 0,
      width: baseViewport.width,
      height: baseViewport.height,
    });
  }

  sanitizePdfLibDocumentMetadata(outDoc, PDFName);
  const bytes = await outDoc.save({ useObjectStreams: true });
  return {
    bytes,
    appliedCount,
    pageCount: pdfProxy.numPages,
  };
}

export async function generateSampleLegalPdf(): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('In re Apex Holdings Litigation — Discovery & Clinical Exhibit Bundle');
  pdfDoc.setAuthor('Vance, Mercer & Lindqvist LLP');
  pdfDoc.setSubject('Confidential Civil Discovery Production & HIPAA Medical Exhibit');
  pdfDoc.setKeywords(['Discovery', 'Exhibit A', 'Escrow', 'HIPAA', 'PII']);
  pdfDoc.setCreator('LegalBates Document Preparation Suite v2.4');
  pdfDoc.setProducer('Acrobat Distiller 24.0 (Macintosh)');
  pdfDoc.setCreationDate(new Date('2026-02-14T14:22:10Z'));
  pdfDoc.setModificationDate(new Date('2026-03-01T09:15:44Z'));

  const serifFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);

  // PAGE 1: Court Exhibit & Deponent PII (SSN, Aadhaar, Email, Phone)
  const page1 = pdfDoc.addPage([612, 792]);
  page1.drawText('UNITED STATES DISTRICT COURT — SOUTHERN DISTRICT OF NEW YORK', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page1.drawText('Case No. 1:26-cv-04819-JSR | STIPULATED DISCOVERY EXHIBIT & DEPOSITION RECORD', {
    x: 54,
    y: 700,
    size: 10,
    font: serifFont,
    color: rgb(0.25, 0.28, 0.34),
  });
  page1.drawLine({
    start: { x: 54, y: 688 },
    end: { x: 558, y: 688 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  const p1Lines = [
    '1. DEPONENT IDENTIFICATION & PERSONAL IDENTIFIABLE INFORMATION (PII)',
    'Deponent Legal Name: Julian Mercer, Senior Managing Director',
    'Social Security Number (US SSN): 452-89-3104',
    'Secondary National Verification (Aadhaar 12-Digit): 4829 1930 5512',
    'Primary Counsel Contact Email: j.mercer@chenlaw-litigation.org',
    'Custodian Direct Telephone: (212) 555-0194',
    '',
    '2. STIPULATION REGARDING AUTHENTICITY AND CONFIDENTIALITY',
    'Counsel for Plaintiffs and Defendants hereby stipulate that the attached schedules',
    'constitute authentic business records produced pursuant to Rule 34 of the Federal',
    'Rules of Civil Procedure. Any unredacted personal identifiers, tax identification',
    'numbers, or clinical records must be permanently flattened prior to public filing.',
    '',
    '3. CUSTODIAL CHAIN OF CUSTODY LOG',
    'Collected by Forensic Examiner: Astrid Lindqvist (alindqvist@nordicforensics.se)',
    'Emergency Compliance Hotline: +1-415-555-0148',
    'Backup Tax / SSN Identifier on Schedule K-1: 319-44-8207',
  ];

  let yCursor = 656;
  for (const line of p1Lines) {
    const isHeader = line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.');
    page1.drawText(line, {
      x: 54,
      y: yCursor,
      size: isHeader ? 11 : 10.5,
      font: isHeader ? serifBold : serifFont,
      color: rgb(0.1, 0.12, 0.16),
    });
    yCursor -= line === '' ? 14 : 21;
  }

  // PAGE 2: Financial Wire Schedule (Account, Routing, SWIFT, IBAN)
  const page2 = pdfDoc.addPage([612, 792]);
  page2.drawText('SCHEDULE B — INTERNATIONAL ESCROW & WIRE SETTLEMENT LEDGER', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page2.drawText('CONFIDENTIAL FINANCIAL PRODUCTION — SUBJECT TO PROTECTIVE ORDER', {
    x: 54,
    y: 700,
    size: 10,
    font: serifFont,
    color: rgb(0.25, 0.28, 0.34),
  });
  page2.drawLine({
    start: { x: 54, y: 688 },
    end: { x: 558, y: 688 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  const p2Lines = [
    '1. DOMESTIC ESCROW DISBURSEMENT ACCOUNT',
    'Beneficiary Institution: JPMorgan Chase Private Bank, N.A.',
    'Account Number: 8849201145',
    'ABA Routing Number: 021000021',
    'SWIFT / BIC Identifier: SWIFT: CHASUS33XXX',
    '',
    '2. EUROPEAN COUNTERPARTY SETTLEMENT VAULT',
    'Clearing Institution: Skandinaviska Enskilda Banken (Stockholm)',
    'IBAN String: DE89370400440532013000',
    'Secondary Reserve IBAN: GB29NWBK60161331926819',
    'Correspondent SWIFT Code: BIC: ESSESESSXXX',
    'Secondary Custody Account No: 4401992831',
    'ABA Routing: 026009593',
    '',
    '3. AUDITOR CERTIFICATION NOTE',
    'All account numbers, routing digits, SWIFT codes, and IBAN coordinates listed',
    'above are designated for financial redaction prior to public court docketing.',
  ];

  yCursor = 656;
  for (const line of p2Lines) {
    const isHeader = line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.');
    page2.drawText(line, {
      x: 54,
      y: yCursor,
      size: isHeader ? 11 : 10.5,
      font: isHeader ? serifBold : monoFont,
      color: rgb(0.1, 0.12, 0.16),
    });
    yCursor -= line === '' ? 14 : 21;
  }

  // PAGE 3: HIPAA Safe Harbor 18 Identifiers Medical Record Exhibit
  const page3 = pdfDoc.addPage([612, 792]);
  page3.drawText('EXHIBIT C — CLINICAL RECORD & HIPAA SAFE HARBOR REVIEW SHEET', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page3.drawText('PROTECTED HEALTH INFORMATION (45 CFR § 164.514(b)(2) SAFE HARBOR)', {
    x: 54,
    y: 700,
    size: 10,
    font: serifFont,
    color: rgb(0.25, 0.28, 0.34),
  });
  page3.drawLine({
    start: { x: 54, y: 688 },
    end: { x: 558, y: 688 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  const p3Lines = [
    '1. PATIENT DEMOGRAPHICS & CLINICAL IDENTIFIERS',
    'Patient Name: Clara Vance',
    'Date of Birth: 04/19/1978',
    'Admission Date: 11/14/2025 | Discharge Date: 11/22/2025',
    'Medical Record Number (MRN): MRN: MRN-994021-B',
    'Health Plan Beneficiary Number: Medicare: MBR-7721094',
    'Patient Social Security No: 518-32-9041',
    '',
    '2. DEVICE, CONTACT & TELEMETRY IDENTIFIERS',
    'Implanted Cardiac Device Serial: Device SN: ICD-883920-X',
    'Patient Contact Telephone: (617) 555-0182',
    'Patient Portal Email: clara.vance78@bostonhealth.org',
    'Remote Telemetry Gateway IP: 192.168.42.118',
    '',
    '3. SAFE HARBOR DE-IDENTIFICATION ATTESTATION',
    'Pursuant to 45 CFR 164.514(b), all 18 PHI identifiers including names, dates',
    'more specific than year, MRNs, beneficiary numbers, and device serials must be',
    'permanently removed and raster-flattened before production.',
  ];

  yCursor = 656;
  for (const line of p3Lines) {
    const isHeader = line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.');
    page3.drawText(line, {
      x: 54,
      y: yCursor,
      size: isHeader ? 11 : 10.5,
      font: isHeader ? serifBold : serifFont,
      color: rgb(0.1, 0.12, 0.16),
    });
    yCursor -= line === '' ? 14 : 21;
  }

  // PAGE 4: Privilege & Production Certification Sheet
  const page4 = pdfDoc.addPage([612, 792]);
  page4.drawText('EXHIBIT D — PRODUCTION CERTIFICATION & PRIVILEGE REVIEW SUMMARY', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page4.drawText('FRCP RULE 26(b)(5) & LOCAL CIVIL RULE 5.2 COMPLIANCE ATTESTATION', {
    x: 54,
    y: 700,
    size: 10,
    font: serifFont,
    color: rgb(0.25, 0.28, 0.34),
  });
  page4.drawLine({
    start: { x: 54, y: 688 },
    end: { x: 558, y: 688 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  const p4Lines = [
    '1. PRODUCTION SCOPE & BATES SEQUENCE AUDIT',
    'Bundle Title: In re Apex Holdings Litigation — Sample 4-Page Litigation Bundle',
    'Document Components: Page 1 (Deponent PII), Page 2 (Escrow Ledger), Page 3 (HIPAA PHI),',
    'and Page 4 (Certification & Chain-of-Custody Attestation).',
    '',
    '2. CLIENT-SIDE VERIFICATION & METADATA SANITIZATION',
    'Prior to CM/ECF docketing or opposing counsel exchange, counsel verifies that all',
    'sequential Bates identifiers sit within safe 32pt margins, all redacted regions are',
    'permanently raster-flattened at 300 DPI, and hidden Author/Creator/XMP streams are purged.',
    '',
    '3. ATTESTATION OF PRODUCING COUNSEL',
    'Prepared by: Litigation Support Desk (litigation.desk@vance-mercer-llp.org)',
    'Verification Desk Phone: (212) 555-0167 | Matter Reference: APEX-2026-04819',
    'Dated: March 14, 2026 — Executed locally without third-party cloud transmission.',
  ];

  yCursor = 656;
  for (const line of p4Lines) {
    const isHeader = line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.');
    page4.drawText(line, {
      x: 54,
      y: yCursor,
      size: isHeader ? 11 : 10.5,
      font: isHeader ? serifBold : serifFont,
      color: rgb(0.1, 0.12, 0.16),
    });
    yCursor -= line === '' ? 14 : 21;
  }

  return await pdfDoc.save();
}

export async function generateSecondaryDiscoveryPdf(): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('Supplemental Custodial Production — Exhibit B Emails & Wire Confirmations');
  pdfDoc.setAuthor('Forensic Discovery Archive');
  pdfDoc.setCreator('Relativity Export Utility');
  pdfDoc.setProducer('PDFium Engine');

  const serifFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const page1 = pdfDoc.addPage([612, 792]);
  page1.drawText('SUPPLEMENTAL DISCOVERY PRODUCTION — CUSTODIAL MEMORANDUM (VOL. II)', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page1.drawLine({
    start: { x: 54, y: 706 },
    end: { x: 558, y: 706 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  const lines1 = [
    'Custodian: Henrik Lindqvist | Production Volume: PROD-VOL-002',
    'Custodian Tax / SSN Reference: 624-58-1920',
    'Custodian Direct Email: h.lindqvist@stockholm-escrow.se',
    'Escrow Settlement Account Number: 9930184421',
    'Correspondent ABA Routing: 021000021',
    '',
    'This supplemental production volume follows immediately in sequence after the',
    'primary litigation exhibit bundle to verify continuous cross-document Bates',
    'stamping across multi-file eDiscovery batches.',
  ];
  let y = 672;
  for (const line of lines1) {
    page1.drawText(line, { x: 54, y, size: 10.5, font: serifFont, color: rgb(0.1, 0.12, 0.16) });
    y -= line === '' ? 14 : 21;
  }

  const page2 = pdfDoc.addPage([612, 792]);
  page2.drawText('SUPPLEMENTAL PRODUCTION — CUSTODIAL VERIFICATION SIGNATURE PAGE', {
    x: 54,
    y: 720,
    size: 12,
    font: serifBold,
    color: rgb(0.08, 0.1, 0.14),
  });
  page2.drawText(
    'Attested under penalty of perjury pursuant to 28 U.S.C. § 1746. Verified Date: 03/12/2026.',
    { x: 54, y: 685, size: 10.5, font: serifFont, color: rgb(0.1, 0.12, 0.16) }
  );

  return await pdfDoc.save();
}

export async function generateBatchProductionCertificatePdf(
  ranges: Array<{
    fileName: string;
    pageCount: number;
    firstStamp: string;
    lastStamp: string;
    exhibitLabel?: string;
  }>,
  config: BatesConfig
): Promise<Uint8Array> {
  const { PDFDocument, PDFName, StandardFonts, rgb } = await getPdfLib();
  const pdfDoc = await PDFDocument.create();
  const serifFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const monoFont = await pdfDoc.embedFont(StandardFonts.Courier);

  let page = pdfDoc.addPage([612, 792]);
  page.drawText('LEGALBATES — CERTIFICATE OF BATES PRODUCTION & CHAIN OF CUSTODY', {
    x: 54,
    y: 725,
    size: 12,
    font: serifBold,
    color: rgb(0.07, 0.09, 0.15),
  });
  const activeNotice = resolveConfidentialityNoticeText(config);
  const marginNote = config.shrinkPageForMargin
    ? `Margin Shrink: ${config.shrinkBorderPt ?? DEFAULT_SHRINK_BORDER_PT}pt`
    : 'Margin Shrink: Off';
  page.drawText(
    toSafeWinAnsiText(
      `Generated UTC: ${new Date().toISOString().slice(0, 19).replace('T', ' ')} | Alignment: ${config.alignment} | Font: ${config.fontFamily} ${config.fontSize}pt | ${marginNote}`
    ),
    { x: 54, y: 704, size: 8.5, font: serifFont, color: rgb(0.3, 0.34, 0.4) }
  );
  if (activeNotice) {
    page.drawText(
      toSafeWinAnsiText(
        `Confidentiality Legend: ${activeNotice} (${config.confidentialityPosition ?? 'bottom-left'})`
      ),
      { x: 54, y: 691, size: 8.5, font: serifFont, color: rgb(0.3, 0.34, 0.4) }
    );
  }
  page.drawLine({
    start: { x: 54, y: activeNotice ? 682 : 692 },
    end: { x: 558, y: activeNotice ? 682 : 692 },
    thickness: 0.75,
    color: rgb(0.75, 0.78, 0.82),
  });

  let y = activeNotice ? 658 : 662;
  const totalPages = ranges.reduce((acc, r) => acc + r.pageCount, 0);
  page.drawText(
    `Total Documents Produced: ${ranges.length}   |   Aggregate Pages Stamped: ${totalPages}   |   Metadata Stripped: ${
      config.sanitizeMetadataOnExport ? 'YES (Info + XMP Purged)' : 'NO'
    }`,
    { x: 54, y, size: 10, font: serifBold, color: rgb(0.1, 0.12, 0.16) }
  );
  y -= 28;

  ranges.forEach((item, idx) => {
    if (y < 76) {
      page = pdfDoc.addPage([612, 792]);
      y = 740;
    }
    const exhSuffix = item.exhibitLabel ? `  [${item.exhibitLabel}]` : '';
    page.drawText(
      toSafeWinAnsiText(`${String(idx + 1).padStart(2, '0')}. ${item.fileName} (${item.pageCount} pages)${exhSuffix}`),
      { x: 54, y, size: 10, font: serifBold, color: rgb(0.1, 0.12, 0.16) }
    );
    y -= 15;
    page.drawText(
      toSafeWinAnsiText(`    Bates Sequence Range: ${item.firstStamp}  -->  ${item.lastStamp}`),
      {
        x: 54,
        y,
        size: 9.5,
        font: monoFont,
        color: rgb(0.2, 0.24, 0.3),
      }
    );
    y -= 22;
  });

  sanitizePdfLibDocumentMetadata(pdfDoc, PDFName);
  return await pdfDoc.save({ useObjectStreams: true });
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}
