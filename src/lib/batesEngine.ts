import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

export interface BatesConfig {
  prefix: string;
  suffix: string;
  startNumber: number;
  zeroPadding: number;
  position: BatesPosition;
  fontSize: number;
  color: string;
}

export type BatesPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface BatesResult {
  pdfBytes: Uint8Array;
  pageCount: number;
}

const POSITION_OFFSETS: Record<BatesPosition, { x: number; y: number; align: 'left' | 'center' | 'right' }> = {
  'top-left': { x: 36, y: 36, align: 'left' },
  'top-center': { x: 0.5, y: 36, align: 'center' },
  'top-right': { x: -36, y: 36, align: 'right' },
  'bottom-left': { x: 36, y: 36, align: 'left' },
  'bottom-center': { x: 0.5, y: 36, align: 'center' },
  'bottom-right': { x: -36, y: 36, align: 'right' },
};

const HEX_TO_RGB = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
};

export async function applyBatesNumbering(
  pdfBytes: Uint8Array,
  config: BatesConfig
): Promise<BatesResult> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const [r, g, b] = HEX_TO_RGB(config.color);

  let currentNumber = config.startNumber;

  for (const page of pages) {
    const { width, height } = page.getSize();
    const { x: offsetX, y: offsetY, align } = POSITION_OFFSETS[config.position];

    const batesText = `${config.prefix}${String(currentNumber).padStart(config.zeroPadding, '0')}${config.suffix}`;
    const textWidth = font.widthOfTextAtSize(batesText, config.fontSize);

    let x: number;
    if (align === 'center') {
      x = width / 2 - textWidth / 2;
    } else if (align === 'right') {
      x = width + offsetX - textWidth;
    } else {
      x = offsetX;
    }

    let y: number;
    if (config.position.startsWith('top')) {
      y = height - offsetY - config.fontSize;
    } else {
      y = offsetY;
    }

    page.drawText(batesText, {
      x,
      y,
      size: config.fontSize,
      font,
      color: rgb(r / 255, g / 255, b / 255),
      rotate: degrees(0),
    });

    currentNumber++;
  }

  const outputBytes = await pdfDoc.save({ useObjectStreams: false });
  return { pdfBytes: outputBytes, pageCount: pages.length };
}

export function generatePreviewBatesText(config: BatesConfig, pageIndex: number): string {
  const number = config.startNumber + pageIndex;
  return `${config.prefix}${String(number).padStart(config.zeroPadding, '0')}${config.suffix}`;
}