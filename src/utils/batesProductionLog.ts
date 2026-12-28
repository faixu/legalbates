/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure Bates Production Log CSV exporter & Bates range detector.
 * Processes multi-file production sets 100% locally in browser RAM.
 */

import { formatBatesLabel } from './legalWorkflows';
import { loadPdfJsDocument } from './pdfEngine';

export type ConfidentialityDesignation =
  | 'None'
  | 'Confidential'
  | "Attorneys' Eyes Only";

export const CONFIDENTIALITY_OPTIONS: readonly ConfidentialityDesignation[] = [
  'None',
  'Confidential',
  "Attorneys' Eyes Only",
] as const;

export interface ProductionLogSourceFile {
  id: string;
  fileName: string;
  pageCount: number;
  sizeBytes: number;
  detectedStartBates?: string;
  detectedEndBates?: string;
}

export interface ProductionLogRow {
  id: string;
  docId: string;
  fileName: string;
  startBates: string;
  endBates: string;
  pageCount: number;
  confidentiality: ConfidentialityDesignation;
  notes: string;
}

export interface BatesSequenceConfig {
  prefix: string;
  suffix?: string;
  startNumber: number;
  padding: number;
}

export const CSV_HEADERS: readonly string[] = [
  'Doc ID',
  'Filename',
  'Start Bates',
  'End Bates',
  'Page Count',
  'Confidentiality Designation',
  'Notes',
] as const;

export function buildDocId(index: number): string {
  return `DOC-${String(index + 1).padStart(4, '0')}`;
}

export function calculateSequentialBatesRows(
  files: readonly ProductionLogSourceFile[],
  config: BatesSequenceConfig,
  useDetectedWhenAvailable = false
): ProductionLogRow[] {
  const safeStart = Math.max(0, Math.floor(Number.isFinite(config.startNumber) ? config.startNumber : 1));
  const safePadding = Math.max(3, Math.min(8, Math.floor(Number.isFinite(config.padding) ? config.padding : 6)));
  let cursor = safeStart;

  return files.map((file, idx) => {
    const pages = Math.max(1, Math.floor(file.pageCount));
    const seqStart = formatBatesLabel(
      { prefix: config.prefix, suffix: config.suffix || '', startNumber: cursor, padding: safePadding },
      0
    );
    const seqEnd = formatBatesLabel(
      { prefix: config.prefix, suffix: config.suffix || '', startNumber: cursor, padding: safePadding },
      pages - 1
    );
    cursor += pages;

    const useDetected =
      useDetectedWhenAvailable && Boolean(file.detectedStartBates);

    return {
      id: file.id,
      docId: buildDocId(idx),
      fileName: file.fileName,
      startBates: useDetected && file.detectedStartBates ? file.detectedStartBates : seqStart,
      endBates:
        useDetected && file.detectedEndBates
          ? file.detectedEndBates
          : useDetected && file.detectedStartBates
            ? file.detectedStartBates
            : seqEnd,
      pageCount: pages,
      confidentiality: 'None',
      notes: useDetected ? 'Auto-detected from PDF text' : '',
    };
  });
}

/**
 * Extracts likely Bates stamp tokens (e.g. PROD-000001, EXH_0012, PLTF-00045-CONF) from text.
 */
export function detectBatesTokensInText(text: string): string[] {
  if (!text) return [];
  const pattern = /\b[A-Z]{2,12}(?:[-_][A-Z0-9]{1,8})?[-_]\d{3,10}(?:[-_][A-Z]{2,16})?\b/g;
  const matches = text.match(pattern);
  if (!matches) return [];
  return Array.from(new Set(matches));
}

export async function detectExistingBatesRangeForPdf(
  bytes: Uint8Array
): Promise<{ startBates?: string; endBates?: string; pageCount: number }> {
  const proxy = await loadPdfJsDocument(bytes);
  try {
    const pageCount = proxy.numPages;
    if (pageCount < 1) return { pageCount: 0 };

    const readPageText = async (pageNum: number): Promise<string> => {
      const page = await proxy.getPage(pageNum);
      try {
        const content = await page.getTextContent();
        return content.items
          .map((item) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
          .join(' ');
      } finally {
        page.cleanup?.();
      }
    };

    const firstText = await readPageText(1);
    const firstTokens = detectBatesTokensInText(firstText);
    const startBates = firstTokens[firstTokens.length - 1];

    let endBates = startBates;
    if (pageCount > 1) {
      const lastText = await readPageText(pageCount);
      const lastTokens = detectBatesTokensInText(lastText);
      if (lastTokens.length > 0) {
        endBates = lastTokens[lastTokens.length - 1];
      }
    }

    return { startBates, endBates, pageCount };
  } finally {
    await (proxy as { destroy?: () => Promise<void> }).destroy?.();
  }
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates RFC-4180 CSV prefixed with a UTF-8 BOM (\uFEFF) so Microsoft Excel
 * opens legal filenames and notes cleanly with zero encoding garbling.
 */
export function buildBatesProductionLogCsv(rows: readonly ProductionLogRow[]): string {
  const headerLine = CSV_HEADERS.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) =>
    [
      row.docId,
      row.fileName,
      row.startBates,
      row.endBates,
      row.pageCount,
      row.confidentiality,
      row.notes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}\r\n`;
}

export function buildProductionLogFileName(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `bates-production-log-${year}-${month}-${day}.csv`;
}
