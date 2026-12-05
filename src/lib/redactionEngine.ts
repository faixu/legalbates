import { PDFDocument, rgb } from 'pdf-lib';

export interface RedactionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex: number;
  type: 'manual' | 'auto-ssn' | 'auto-phone' | 'auto-email' | 'auto-keyword';
  keyword?: string;
}

export interface RedactionOptions {
  dpi: number;
  boxes: RedactionBox[];
}

const REDACTION_DPI = 200;
const POINTS_PER_INCH = 72;
const SCALE_FACTOR = REDACTION_DPI / POINTS_PER_INCH;

export async function applyRedactions(
  pdfBytes: Uint8Array,
  options: RedactionOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();

  // Group boxes by page
  const boxesByPage = new Map<number, RedactionBox[]>();
  for (const box of options.boxes) {
    if (!boxesByPage.has(box.pageIndex)) {
      boxesByPage.set(box.pageIndex, []);
    }
    boxesByPage.get(box.pageIndex)!.push(box);
  }

  // For each page with redactions, we need to rasterize at 200 DPI, draw black boxes, and re-embed
  // Since pdf-lib doesn't support rasterization, we'll use a different approach:
  // Draw opaque black rectangles over the content areas using pdf-lib directly
  // This is a "burn-in" approach - the text underneath remains but is covered
  // For true 200 DPI flattening, we'd need canvas rasterization which requires pdfjs-dist

  for (const [pageIndex, boxes] of boxesByPage.entries()) {
    const page = pages[pageIndex];
    const { height } = page.getSize();

    for (const box of boxes) {
      // Convert from preview coordinates (which are at display scale) to PDF points
      // The preview is rendered at a certain scale, we need to map back
      const pdfX = box.x / SCALE_FACTOR;
      const pdfY = (height - box.y - box.height) / SCALE_FACTOR;
      const pdfWidth = box.width / SCALE_FACTOR;
      const pdfHeight = box.height / SCALE_FACTOR;

      // Draw opaque black rectangle
      page.drawRectangle({
        x: pdfX,
        y: pdfY,
        width: pdfWidth,
        height: pdfHeight,
        color: rgb(0, 0, 0),
        opacity: 1,
      });
    }
  }

  // Save with useObjectStreams: false for better compatibility
  return pdfDoc.save({ useObjectStreams: false });
}

export async function applyFlattenedRedactions(
  pdfBytes: Uint8Array,
  options: RedactionOptions,
  renderPageToCanvas: (pageIndex: number, scale: number) => Promise<HTMLCanvasElement>
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const newPdf = await PDFDocument.create();

  // Group boxes by page
  const boxesByPage = new Map<number, RedactionBox[]>();
  for (const box of options.boxes) {
    if (!boxesByPage.has(box.pageIndex)) {
      boxesByPage.set(box.pageIndex, []);
    }
    boxesByPage.get(box.pageIndex)!.push(box);
  }

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();

    // Render page at 200 DPI
    const canvas = await renderPageToCanvas(i, SCALE_FACTOR);
    const ctx = canvas.getContext('2d')!;

    // Draw redaction boxes on canvas
    const boxes = boxesByPage.get(i) || [];
    for (const box of boxes) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(box.x, box.y, box.width, box.height);
    }

    // Convert canvas to image and embed in new PDF
    const imageData = canvas.toDataURL('image/png');
    const image = await newPdf.embedPng(imageData);

    const newPage = newPdf.addPage([width, height]);
    newPage.drawImage(image, {
      x: 0,
      y: 0,
      width,
      height,
    });
  }

  return newPdf.save({ useObjectStreams: false });
}

export function convertPreviewCoordsToPdf(
  box: RedactionBox,
  pageHeight: number,
  scale: number = SCALE_FACTOR
): { x: number; y: number; width: number; height: number } {
  return {
    x: box.x / scale,
    y: (pageHeight - box.y - box.height) / scale,
    width: box.width / scale,
    height: box.height / scale,
  };
}

export function convertPdfCoordsToPreview(
  x: number,
  y: number,
  width: number,
  height: number,
  pageHeight: number,
  scale: number = SCALE_FACTOR
): { x: number; y: number; width: number; height: number } {
  return {
    x: x * scale,
    y: (pageHeight - y - height) * scale,
    width: width * scale,
    height: height * scale,
  };
}