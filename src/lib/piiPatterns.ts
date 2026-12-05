export interface PIIPattern {
  name: string;
  regex: RegExp;
  type: 'ssn' | 'phone' | 'email' | 'keyword';
  label: string;
}

export const PII_PATTERNS: PIIPattern[] = [
  {
    name: 'SSN (US)',
    regex: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    type: 'ssn',
    label: 'Social Security Number',
  },
  {
    name: 'Phone (US)',
    regex: /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    type: 'phone',
    label: 'Phone Number',
  },
  {
    name: 'Email',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    type: 'email',
    label: 'Email Address',
  },
];

export function createKeywordPattern(keyword: string): PIIPattern {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    name: `Keyword: ${keyword}`,
    regex: new RegExp(`\\b${escaped}\\b`, 'gi'),
    type: 'keyword',
    label: `Custom: "${keyword}"`,
  };
}

export function detectPII(text: string, customKeywords: string[] = []): Array<{
  pattern: PIIPattern;
  matches: Array<{ text: string; index: number }>;
}> {
  const allPatterns = [...PII_PATTERNS, ...customKeywords.map(createKeywordPattern)];
  const results: Array<{
    pattern: PIIPattern;
    matches: Array<{ text: string; index: number }>;
  }> = [];

  for (const pattern of allPatterns) {
    const matches: Array<{ text: string; index: number }> = [];
    let match;
    const regex = new RegExp(pattern.regex.source, pattern.regex.flags);

    while ((match = regex.exec(text)) !== null) {
      matches.push({ text: match[0], index: match.index });
      if (!regex.global) break;
    }

    if (matches.length > 0) {
      results.push({ pattern, matches });
    }
  }

  return results;
}

export function highlightPIIInText(
  text: string,
  customKeywords: string[] = []
): Array<{ text: string; isPII: boolean; type?: string }> {
  const detections = detectPII(text, customKeywords);
  const segments: Array<{ text: string; isPII: boolean; type?: string }> = [];
  let lastIndex = 0;

  // Collect all matches with their positions
  const allMatches: Array<{ start: number; end: number; type: string }> = [];
  for (const detection of detections) {
    for (const match of detection.matches) {
      allMatches.push({
        start: match.index,
        end: match.index + match.text.length,
        type: detection.pattern.type,
      });
    }
  }

  // Sort by start position
  allMatches.sort((a, b) => a.start - b.start);

  // Merge overlapping matches
  const merged: Array<{ start: number; end: number; type: string }> = [];
  for (const match of allMatches) {
    if (merged.length === 0 || match.start >= merged[merged.length - 1].end) {
      merged.push(match);
    } else {
      merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, match.end);
    }
  }

  // Build segments
  for (const match of merged) {
    if (match.start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.start), isPII: false });
    }
    segments.push({
      text: text.slice(match.start, match.end),
      isPII: true,
      type: match.type,
    });
    lastIndex = match.end;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isPII: false });
  }

  return segments.length > 0 ? segments : [{ text, isPII: false }];
}