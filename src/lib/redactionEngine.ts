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
  renderPageToCanvas: (pageIndex: number, scale: number) => Promise<HTMLCanvasElement>,
  previewScale: number = 1.5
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

  // Scale factor to convert from preview canvas coordinates to 200 DPI canvas coordinates
  const previewToRasterScale = SCALE_FACTOR / previewScale;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();

    // Render page at 200 DPI
    const canvas = await renderPageToCanvas(i, SCALE_FACTOR);
    const ctx = canvas.getContext('2d')!;

    // Draw redaction boxes on canvas - convert coordinates from preview scale to 200 DPI scale
    const boxes = boxesByPage.get(i) || [];
    for (const box of boxes) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(
        box.x * previewToRasterScale,
        box.y * previewToRasterScale,
        box.width * previewToRasterScale,
        box.height * previewToRasterScale
      );
    }

    // Convert canvas to image and embed in new PDF
    // Use blob instead of data URL to avoid memory issues with large images
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create blob from canvas'));
      }, 'image/png');
    });

    const arrayBuffer = await blob.arrayBuffer();
    const image = await newPdf.embedPng(new Uint8Array(arrayBuffer));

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