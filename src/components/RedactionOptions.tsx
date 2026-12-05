import React, { useState, useCallback } from 'react';

export interface RedactionPattern {
  id: string;
  label: string;
  regex: RegExp;
  enabled: boolean;
}

export interface RedactionOptionsProps {
  pdfFile: File | null;
  presetPatterns: RedactionPattern[];
  onPresetPatternsChange: (patterns: RedactionPattern[]) => void;
  customPatterns: string;
  onCustomPatternsChange: (patterns: string) => void;
  detectedMatches: RedactionMatch[];
  onScan: () => void;
  onApply: () => void;
  isScanning: boolean;
}

export interface RedactionMatch {
  id: string;
  text: string;
  pattern: string;
  pageIndex: number;
  bbox: { x: number; y: number; width: number; height: number }[];
}

type InternalProps = RedactionOptionsProps & {
  expandedPresets: boolean;
  setExpandedPresets: React.Dispatch<React.SetStateAction<boolean>>;
  expandedCustom: boolean;
  setExpandedCustom: React.Dispatch<React.SetStateAction<boolean>>;
  expandedResults: boolean;
  setExpandedResults: React.Dispatch<React.SetStateAction<boolean>>;
  getMatchesByPattern: () => Record<string, number>;
};

const PRESET_PATTERNS: RedactionPattern[] = [
  {
    id: 'ssn',
    label: 'SSN (Social Security Numbers)',
    regex: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g,
    enabled: true,
  },
  {
    id: 'account',
    label: 'Account Numbers (ACCT)',
    regex: /\b(?:ACCT|ACCOUNT|Acct)[:\s]*[\d\-]{8,}/gi,
    enabled: true,
  },
  {
    id: 'ein',
    label: 'EIN (Tax IDs)',
    regex: /\b\d{2}[-\s]?\d{7}\b/g,
    enabled: true,
  },
  {
    id: 'phone',
    label: 'Phone Numbers (TEL)',
    regex: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    enabled: true,
  },
  {
    id: 'date',
    label: 'Dates / Date Placeholders',
    regex: /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b|\b\d{1,2}[/\-]\d{1,2}[/\-]\d{2,4}\b|\b\d{4}[/\-]\d{1,2}[/\-]\d{1,2}\b|DATE\s+PLACEHOLDER\s+\d+/gi,
    enabled: true,
  },
];

function RedactionOptionsContent({
  pdfFile,
  presetPatterns,
  onPresetPatternsChange,
  customPatterns,
  onCustomPatternsChange,
  detectedMatches,
  onScan,
  onApply,
  isScanning,
  expandedPresets,
  setExpandedPresets,
  expandedCustom,
  setExpandedCustom,
  expandedResults,
  setExpandedResults,
}: InternalProps) {
  const getTotalMatches = () => detectedMatches.length;

  const getMatchesByPattern = () => {
    const counts: Record<string, number> = {};
    detectedMatches.forEach(m => {
      counts[m.pattern] = (counts[m.pattern] || 0) + 1;
    });
    return counts;
  };

  if (!pdfFile) {
    return (
      <div className="card">
        <div className="p-6 text-center text-legal-500">
          <svg className="mx-auto w-12 h-12 text-legal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-3">Upload a PDF to enable redaction options</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card animate-slide-up">
      <div className="p-4 border-b border-legal-200 flex items-center gap-2">
        <svg className="w-5 h-5 text-royal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        <h2 className="font-semibold text-legal-900">Redaction Options</h2>
      </div>

      <div className="p-4 space-y-6">
        {/* Preset Patterns */}
        <div>
          <button
            type="button"
            onClick={() => setExpandedPresets(!expandedPresets)}
            className="w-full flex items-center justify-between font-medium text-legal-900 hover:text-royal-600"
          >
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-royal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Preset Patterns
            </span>
            <svg className={`w-5 h-5 text-legal-400 transition-transform ${expandedPresets ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expandedPresets && (
            <div className="mt-4 space-y-3 pl-4 border-l-2 border-legal-200">
              {PRESET_PATTERNS.map(pattern => (
                <label key={pattern.id} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={presetPatterns.find(p => p.id === pattern.id)?.enabled ?? false}
                    onChange={(e) => onPresetPatternsChange(
                      presetPatterns.map(p => p.id === pattern.id ? { ...p, enabled: e.target.checked } : p)
                    )}
                    className="w-4 h-4 text-royal-600 border-legal-300 rounded focus:ring-royal-600 focus:ring-2"
                  />
                  <span className="text-sm text-legal-700">{pattern.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Custom Patterns */}
        <div className="border-t border-legal-200 pt-6">
          <button
            type="button"
            onClick={() => setExpandedCustom(!expandedCustom)}
            className="w-full flex items-center justify-between font-medium text-legal-900 hover:text-royal-600"
          >
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-royal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Custom Redaction Patterns
            </span>
            <svg className={`w-5 h-5 text-legal-400 transition-transform ${expandedCustom ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {expandedCustom && (
            <div className="mt-4">
              <label htmlFor="custom-patterns" className="label-text">
                Enter words, phrases, or patterns (comma-separated or one per line)
              </label>
              <textarea
                id="custom-patterns"
                value={customPatterns}
                onChange={(e) => onCustomPatternsChange(e.target.value)}
                rows={4}
                className="input-field font-mono text-sm resize-none"
                placeholder="SSN, 000-00-0001, ACCT: 0000-0000-1234, Confidential"
                aria-describedby="custom-patterns-help"
              />
              <p id="custom-patterns-help" className="mt-1 text-xs text-legal-500">
                Each line or comma-separated value will be searched as a literal text match (case-insensitive).
              </p>
            </div>
          )}
        </div>

        {/* Scan Button & Results */}
        <div className="border-t border-legal-200 pt-6">
          <button
            type="button"
            onClick={onScan}
            disabled={isScanning}
            className="btn-primary w-full py-2.5"
          >
            {isScanning ? (
              <>
                <svg className="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Scanning...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Scan for Redactions
              </>
            )}
          </button>

          {detectedMatches.length > 0 && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setExpandedResults(!expandedResults)}
                className="w-full flex items-center justify-between text-sm text-royal-600 hover:text-royal-700 font-medium"
              >
                <span>
                  Found <strong>{detectedMatches.length}</strong> match{detectedMatches.length !== 1 ? 'es' : ''} across <strong>{Object.keys(getMatchesByPattern()).length}</strong> pattern{Object.keys(getMatchesByPattern()).length !== 1 ? 's' : ''}
                </span>
                <svg className={`w-5 h-5 transition-transform ${expandedResults ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {expandedResults && (
                <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                  {Object.entries(getMatchesByPattern()).map(([pattern, count]) => (
                    <div key={pattern} className="p-3 bg-legal-50 border border-legal-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-legal-900 text-sm">{pattern}</span>
                        <span className="text-sm text-royal-600 font-mono">{count} match{count !== 1 ? 'es' : ''}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Apply Redactions Button */}
          {detectedMatches.length > 0 && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onApply}
                className="btn-primary w-full py-2.5"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Apply {detectedMatches.length} Redaction{detectedMatches.length !== 1 ? 's' : ''}
              </button>
            </div>
          )}

          {detectedMatches.length === 0 && !isScanning && (
            <p className="mt-4 text-center text-sm text-legal-500">
              Click "Scan for Redactions" to find sensitive information in the PDF
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function RedactionOptions(props: RedactionOptionsProps) {
  const [expandedPresets, setExpandedPresets] = useState(true);
  const [expandedCustom, setExpandedCustom] = useState(true);
  const [expandedResults, setExpandedResults] = useState(true);

  const getMatchesByPattern = () => {
    const counts: Record<string, number> = {};
    props.detectedMatches.forEach(m => {
      counts[m.pattern] = (counts[m.pattern] || 0) + 1;
    });
    return counts;
  };

  // Render the content with access to hooks
  return <RedactionOptionsContent
    {...props}
    getMatchesByPattern={getMatchesByPattern}
    expandedPresets={expandedPresets}
    setExpandedPresets={setExpandedPresets}
    expandedCustom={expandedCustom}
    setExpandedCustom={setExpandedCustom}
    expandedResults={expandedResults}
    setExpandedResults={setExpandedResults}
  />;
}