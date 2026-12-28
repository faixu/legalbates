/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure pattern-matching and bounding-box utilities for Regex Pattern Auto-Redaction.
 * Runs 100% client-side in browser RAM with zero network uploads.
 */

import {
  MAX_PDF_FILE_SIZE_BYTES,
  type ExtractedTextItem,
  type RedactionBox,
  type RedactionCategory,
} from './legalWorkflows';

export type AutoRedactPatternId =
  | 'ssn'
  | 'phone'
  | 'email'
  | 'date'
  | 'credit_card'
  | 'custom';

export interface AutoRedactPatternPreset {
  id: Exclude<AutoRedactPatternId, 'custom'>;
  label: string;
  example: string;
  category: RedactionCategory;
  description: string;
  regexSource: string;
  flags: string;
}

export const AUTO_REDACT_PATTERN_PRESETS: readonly AutoRedactPatternPreset[] = [
  {
    id: 'ssn',
    label: 'Social Security Numbers',
    example: '123-45-6789',
    category: 'ssn_pii',
    description: 'Matches standard 9-digit SSNs separated by hyphens or spaces.',
    regexSource: '\\b\\d{3}[-\\s]\\d{2}[-\\s]\\d{4}\\b',
    flags: 'g',
  },
  {
    id: 'phone',
    label: 'Phone Numbers',
    example: '(555) 234-5678 / +1 555-234-5678',
    category: 'ssn_pii',
    description: 'Matches US and international phone formats with country or area codes.',
    regexSource:
      '(?:\\+\\d{1,3}[\\s.-]?)?(?:\\(\\d{2,4}\\)|\\b\\d{3})[\\s.-]\\d{3}[\\s.-]\\d{4}\\b',
    flags: 'g',
  },
  {
    id: 'email',
    label: 'Email Addresses',
    example: 'client@example.com',
    category: 'ssn_pii',
    description: 'Matches standard email addresses across case correspondence and captions.',
    regexSource: '\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b',
    flags: 'g',
  },
  {
    id: 'date',
    label: 'Dates of Birth / Numeric Dates',
    example: '04/18/1982 or 1982-04-18',
    category: 'hipaa',
    description: 'Matches MM/DD/YYYY, MM-DD-YY, and ISO YYYY-MM-DD numeric dates.',
    regexSource:
      '\\b(?:(?:0?[1-9]|1[0-2])[\\/\\-.](?:0?[1-9]|[12]\\d|3[01])[\\/\\-.](?:19|20)?\\d{2}|(?:19|20)\\d{2}[\\/\\-.](?:0?[1-9]|1[0-2])[\\/\\-.](?:0?[1-9]|[12]\\d|3[01]))\\b',
    flags: 'g',
  },
  {
    id: 'credit_card',
    label: 'Credit Card / Account Numbers',
    example: '4111-1111-1111-1111',
    category: 'financial',
    description: 'Matches 13–19 digit card numbers and grouped 8–17 digit account numbers.',
    regexSource:
      '\\b(?:\\d{4}[-\\s]?){3}\\d{4}\\b|\\b(?:\\d{4}[-\\s]){2}\\d{4,6}\\b|\\b\\d{13,19}\\b',
    flags: 'g',
  },
] as const;

export interface AutoRedactSearchOptions {
  enabledPatternIds: AutoRedactPatternId[];
  customQuery?: string;
  customIsRegex?: boolean;
  customCaseSensitive?: boolean;
}

export interface AutoRedactMatch {
  id: string;
  page: number;
  patternId: AutoRedactPatternId;
  patternLabel: string;
  matchedText: string;
  box: RedactionBox;
  enabled: boolean;
}

export interface PdfInputValidation {
  valid: boolean;
  error?: string;
}

export function validateAutoRedactPdfInput(
  fileName: string,
  sizeBytes: number,
  headerBytes?: Uint8Array
): PdfInputValidation {
  if (!fileName.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'Please select a valid .pdf document.' };
  }
  if (sizeBytes <= 0) {
    return { valid: false, error: 'The selected PDF file is empty.' };
  }
  if (sizeBytes > MAX_PDF_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 50 MB local browser memory limit. Compress or split the PDF first.',
    };
  }
  if (headerBytes && headerBytes.length >= 4) {
    const sig = String.fromCharCode(headerBytes[0], headerBytes[1], headerBytes[2], headerBytes[3]);
    if (sig !== '%PDF') {
      return { valid: false, error: 'Invalid PDF file signature. Please choose a valid PDF.' };
    }
  }
  return { valid: true };
}

export function escapeRegexLiteral(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildCustomSearchRegex(
  query: string,
  isRegex: boolean,
  caseSensitive: boolean
): { regex: RegExp | null; error?: string } {
  const trimmed = query.trim();
  if (!trimmed) {
    return { regex: null };
  }
  const flags = caseSensitive ? 'g' : 'gi';
  try {
    const source = isRegex ? trimmed : escapeRegexLiteral(trimmed);
    const regex = new RegExp(source, flags);
    // Reject empty-string matching patterns so we never loop infinitely
    if (regex.test('')) {
      return { regex: null, error: 'Custom regex must not match empty strings.' };
    }
    regex.lastIndex = 0;
    return { regex };
  } catch (err) {
    return {
      regex: null,
      error: err instanceof Error ? `Invalid regex: ${err.message}` : 'Invalid custom regex.',
    };
  }
}

export function buildAutoRedactedFileName(originalFileName: string): string {
  const clean = (originalFileName || 'document.pdf').trim();
  const base = clean.replace(/\.pdf$/i, '') || 'document';
  return `${base}-auto-redacted.pdf`;
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function computeSubItemBox(
  item: ExtractedTextItem,
  matchStart: number,
  matchLength: number
): Pick<RedactionBox, 'x' | 'y' | 'width' | 'height'> {
  const totalLen = Math.max(item.text.length, 1);
  const startRatio = matchStart / totalLen;
  const widthRatio = Math.max(matchLength / totalLen, 0.02);

  // Add subtle horizontal/vertical padding so burnt-in bars fully cover glyph edges
  const padX = 0.002;
  const padY = 0.0015;
  const rawX = item.x + item.width * startRatio - padX;
  const rawW = item.width * widthRatio + padX * 2;
  const rawY = item.y - padY;
  const rawH = item.height + padY * 2;

  const x = clamp01(rawX);
  const y = clamp01(rawY);
  const width = clamp01(Math.min(1 - x, Math.max(0.012, rawW)));
  const height = clamp01(Math.min(1 - y, Math.max(0.012, rawH)));

  return { x, y, width, height };
}

/**
 * Scans extracted PDF text items for enabled PII regex presets and optional custom query.
 * Returns normalized redaction boxes ready for human review before 300-DPI raster burn-in.
 */
export function detectPiiMatchesInTextItems(
  items: readonly ExtractedTextItem[],
  options: AutoRedactSearchOptions
): { matches: AutoRedactMatch[]; error?: string } {
  const activePresets = AUTO_REDACT_PATTERN_PRESETS.filter((preset) =>
    options.enabledPatternIds.includes(preset.id)
  );

  let customRegex: RegExp | null = null;
  if (options.customQuery && options.customQuery.trim().length > 0) {
    const built = buildCustomSearchRegex(
      options.customQuery,
      Boolean(options.customIsRegex),
      Boolean(options.customCaseSensitive)
    );
    if (built.error) {
      return { matches: [], error: built.error };
    }
    customRegex = built.regex;
  }

  const compiled: Array<{
    id: AutoRedactPatternId;
    label: string;
    category: RedactionCategory;
    regex: RegExp;
  }> = activePresets.map((preset) => ({
    id: preset.id,
    label: preset.label,
    category: preset.category,
    regex: new RegExp(preset.regexSource, preset.flags),
  }));

  if (customRegex) {
    compiled.push({
      id: 'custom',
      label: options.customIsRegex ? 'Custom Regex' : 'Custom Keyword',
      category: 'custom',
      regex: customRegex,
    });
  }

  if (compiled.length === 0) {
    return { matches: [] };
  }

  const matches: AutoRedactMatch[] = [];
  const seenKeys = new Set<string>();
  let sequence = 1;

  for (const item of items) {
    if (!item.text || !item.text.trim()) continue;

    for (const pattern of compiled) {
      pattern.regex.lastIndex = 0;
      let hit: RegExpExecArray | null;
      while ((hit = pattern.regex.exec(item.text)) !== null) {
        const matchedText = hit[0];
        if (!matchedText) {
          pattern.regex.lastIndex += 1;
          continue;
        }
        const startIdx = hit.index;
        const dedupeKey = `${item.page}:${startIdx}:${matchedText}:${item.x.toFixed(3)}:${item.y.toFixed(3)}`;
        if (seenKeys.has(dedupeKey)) {
          continue;
        }
        seenKeys.add(dedupeKey);

        const coords = computeSubItemBox(item, startIdx, matchedText.length);
        const id = `auto-redact-${item.page}-${sequence}`;
        sequence += 1;

        matches.push({
          id,
          page: item.page,
          patternId: pattern.id,
          patternLabel: pattern.label,
          matchedText,
          enabled: true,
          box: {
            id,
            page: item.page,
            ...coords,
            label: pattern.label,
            matchedText,
            category: pattern.category,
            enabled: true,
          },
        });
      }
    }
  }

  matches.sort((a, b) => a.page - b.page || a.box.y - b.box.y || a.box.x - b.box.x);
  return { matches };
}

export function groupMatchesByPage(
  matches: readonly AutoRedactMatch[]
): Array<{ page: number; matches: AutoRedactMatch[] }> {
  const byPage = new Map<number, AutoRedactMatch[]>();
  for (const match of matches) {
    const existing = byPage.get(match.page);
    if (existing) {
      existing.push(match);
    } else {
      byPage.set(match.page, [match]);
    }
  }
  return Array.from(byPage.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([page, pageMatches]) => ({ page, matches: pageMatches }));
}

export function summarizeMatchCounts(matches: readonly AutoRedactMatch[]): {
  total: number;
  approved: number;
  byPattern: Record<AutoRedactPatternId, number>;
} {
  const byPattern: Record<AutoRedactPatternId, number> = {
    ssn: 0,
    phone: 0,
    email: 0,
    date: 0,
    credit_card: 0,
    custom: 0,
  };
  let approved = 0;
  for (const match of matches) {
    if (match.enabled) {
      approved += 1;
      byPattern[match.patternId] += 1;
    }
  }
  return {
    total: matches.length,
    approved,
    byPattern,
  };
}
