import * as pdfjsLib from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';

export interface RedactionMatch {
  id: string;
  text: string;
  pattern: string;
  pageIndex: number;
  bbox: { x: number; y: number; width: number; height: number }[];
}

export interface SearchPattern {
  id: string;
  regex: RegExp;
  label: string;
}

/**
 * Search for text patterns in a PDF and return matches with bounding boxes
 * @param scale - The viewport scale to use for coordinate calculation (should match preview render scale)
 */
export async function searchTextInPDF(
  file: File,
  patterns: SearchPattern[],
  scale: number = 1.0
): Promise<RedactionMatch[]> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdfDoc = await loadingTask.promise;
  const matches: RedactionMatch[] = [];

  for (let pageIndex = 0; pageIndex < pdfDoc.numPages; pageIndex++) {
    const page = await pdfDoc.getPage(pageIndex + 1);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale });

    // Group text items by proximity to handle wrapped text
    const textItems = textContent.items as TextItem[];

    // Build full text with position tracking
    let fullText = '';
    const charPositions: { charIndex: number; item: TextItem }[] = [];

    textItems.forEach(item => {
      const startIndex = fullText.length;
      fullText += item.str + ' ';
      for (let i = 0; i < item.str.length; i++) {
        charPositions.push({ charIndex: startIndex + i, item });
      }
      // Space
      charPositions.push({ charIndex: startIndex + item.str.length, item });
    });

    // Search for each pattern
    for (const pattern of patterns) {
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      let match;
      while ((match = regex.exec(fullText)) !== null) {
        const matchText = match[0];
        const startCharIndex = match.index;
        const endCharIndex = match.index + matchText.length - 1;

        // Find bounding boxes for the matched text
        const bbox = getBBoxForMatch(charPositions, startCharIndex, endCharIndex, viewport, scale);

        if (bbox.length > 0) {
          matches.push({
            id: `${pattern.id}-${pageIndex}-${match.index}`,
            text: matchText,
            pattern: pattern.label,
            pageIndex,
            bbox,
          });
        }

        // Prevent infinite loop for zero-width matches
        if (match[0].length === 0) break;
      }
    }
  }

  return matches;
}

/**
 * Get bounding boxes for a text match by finding the text items that contain the matched characters
 */
function getBBoxForMatch(
  charPositions: { charIndex: number; item: any }[],
  startCharIndex: number,
  endCharIndex: number,
  viewport: any,
  scale: number
): { x: number; y: number; width: number; height: number }[] {
  const matchedItems = new Set<any>();

  for (let i = startCharIndex; i <= endCharIndex && i < charPositions.length; i++) {
    const cp = charPositions[i];
    if (cp && cp.item) {
      matchedItems.add(cp.item);
    }
  }

  const bboxes: { x: number; y: number; width: number; height: number }[] = [];

  matchedItems.forEach(item => {
    if (item.transform && item.transform.length >= 6) {
      // PDF.js text item transform: [a, b, c, d, e, f]
      // e, f are in text space (PDF points, 1/72 inch)
      // Need to transform to viewport pixel space
      const [a, b, c, d, e, f] = item.transform;

      // Convert to viewport coordinates: text points * scale = viewport pixels
      const x = e * scale;
      const y = viewport.height - (f * scale); // Flip Y: PDF bottom-left -> viewport top-left

      // Estimate width/height from font size (fontSize is in points, scale to viewport pixels)
      const fontSize = (item.fontSize || 12) * scale;
      const width = (item.width || matchWidth(item)) * scale;
      const height = fontSize * 1.2; // Add some padding

      bboxes.push({ x, y: y - height, width, height });
    }
  });

  // Merge overlapping/adjacent bboxes on the same line
  return mergeBBoxes(bboxes);
}

/**
 * Estimate text width from text item
 */
function matchWidth(item: any): number {
  if (item.width) return item.width;
  // Fallback: estimate from string length and font size
  const fontSize = item.fontSize || 12;
  return (item.str?.length || 0) * fontSize * 0.6;
}

/**
 * Merge overlapping or adjacent bounding boxes
 */
function mergeBBoxes(bboxes: { x: number; y: number; width: number; height: number }[]): { x: number; y: number; width: number; height: number }[] {
  if (bboxes.length <= 1) return bboxes;

  // Sort by y (top to bottom), then x (left to right)
  bboxes.sort((a, b) => a.y - b.y || a.x - b.x);

  const merged: typeof bboxes = [];
  let current = { ...bboxes[0] };

  for (let i = 1; i < bboxes.length; i++) {
    const next = bboxes[i];

    // Check if on same line (y overlap) and close horizontally
    const yOverlap = !(current.y + current.height < next.y || next.y + next.height < current.y);
    const xGap = next.x - (current.x + current.width);

    if (yOverlap && xGap < 20) { // Merge if on same line and close
      current.width = Math.max(current.x + current.width, next.x + next.width) - current.x;
      current.height = Math.max(current.height, next.height);
      current.y = Math.min(current.y, next.y);
    } else {
      merged.push(current);
      current = { ...next };
    }
  }

  merged.push(current);
  return merged;
}

/**
 * Convert matches to redaction boxes format for the redaction engine
 */
export function matchesToRedactionBoxes(matches: RedactionMatch[]): Array<{
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex: number;
  type: string;
}> {
  return matches.flatMap(match =>
    match.bbox.map(bbox => ({
      x: bbox.x,
      y: bbox.y,
      width: bbox.width,
      height: bbox.height,
      pageIndex: match.pageIndex,
      type: `text-${match.pattern.toLowerCase().replace(/\s+/g, '-')}`,
    }))
  );
}