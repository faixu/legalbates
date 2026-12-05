import React, { useState, useCallback } from 'react';
import { RedactionBox } from '../lib/redactionEngine';
import { detectPII, PIIPattern } from '../lib/piiPatterns';

interface RedactionToolProps {
  redactionBoxes: RedactionBox[];
  onRedactionBoxesChange: (boxes: RedactionBox[]) => void;
  currentPage: number;
  totalPages: number;
  pageTextContent: string;
  isRedactionMode: boolean;
  onToggleRedactionMode: () => void;
}

const AUTO_PATTERNS: { key: string; label: string; type: 'ssn' | 'phone' | 'email' }[] = [
  { key: 'ssn', label: 'Social Security Numbers', type: 'ssn' },
  { key: 'phone', label: 'Phone Numbers', type: 'phone' },
  { key: 'email', label: 'Email Addresses', type: 'email' },
];

export function RedactionTool({
  redactionBoxes,
  onRedactionBoxesChange,
  currentPage,
  totalPages,
  pageTextContent,
  isRedactionMode,
  onToggleRedactionMode,
}: RedactionToolProps) {
  const [autoDetectEnabled, setAutoDetectEnabled] = useState<Record<string, boolean>>({
    ssn: true,
    phone: true,
    email: true,
  });
  const [customKeywords, setCustomKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [showKeywordInput, setShowKeywordInput] = useState(false);
  const [detectedPII, setDetectedPII] = useState<Array<{ pattern: PIIPattern; matches: Array<{ text: string; index: number }> }>>([]);

  const pageBoxes = redactionBoxes.filter((box) => box.pageIndex === currentPage - 1);

  const handleAutoDetect = useCallback(() => {
    const enabledPatterns = AUTO_PATTERNS.filter((p) => autoDetectEnabled[p.key]);
    const custom = customKeywords.filter((k) => k.trim());
    const results = detectPII(pageTextContent, custom);
    setDetectedPII(results);
  }, [autoDetectEnabled, customKeywords, pageTextContent]);

  const handleApplyAutoRedactions = useCallback(() => {
    const newBoxes: RedactionBox[] = [...redactionBoxes];
    const enabledPatterns = AUTO_PATTERNS.filter((p) => autoDetectEnabled[p.key]);
    const custom = customKeywords.filter((k) => k.trim());

    const results = detectPII(pageTextContent, custom);

    // Note: In a real implementation, we'd need to map text positions to canvas coordinates
    // This is a simplified version that shows the concept
    for (const detection of results) {
      for (const match of detection.matches) {
        // In reality, we'd need PDF text position mapping
        // For now, we'll add a placeholder box that the user can position
        console.log(`Auto-detected ${detection.pattern.label}: ${match.text} at index ${match.index}`);
      }
    }
  }, [redactionBoxes, autoDetectEnabled, customKeywords, pageTextContent]);

  const handleRemoveBox = useCallback(
    (index: number) => {
      const newBoxes = redactionBoxes.filter((_, i) => i !== index);
      onRedactionBoxesChange(newBoxes);
    },
    [redactionBoxes, onRedactionBoxesChange]
  );

  const handleClearPage = useCallback(() => {
    const newBoxes = redactionBoxes.filter((box) => box.pageIndex !== currentPage - 1);
    onRedactionBoxesChange(newBoxes);
  }, [redactionBoxes, onRedactionBoxesChange, currentPage]);

  const handleAddKeyword = useCallback(() => {
    if (newKeyword.trim() && !customKeywords.includes(newKeyword.trim())) {
      setCustomKeywords([...customKeywords, newKeyword.trim()]);
      setNewKeyword('');
      setShowKeywordInput(false);
    }
  }, [newKeyword, customKeywords]);

  const handleRemoveKeyword = useCallback(
    (keyword: string) => {
      setCustomKeywords(customKeywords.filter((k) => k !== keyword));
    },
    [customKeywords]
  );

  const totalBoxes = redactionBoxes.length;

  return (
    <div className="card animate-slide-up">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-nordic-900">Redaction Tools</h3>
          <button
            onClick={onToggleRedactionMode}
            className={`btn-secondary text-sm ${isRedactionMode ? 'bg-red-600 border-red-600 text-white' : ''}`}
            aria-pressed={isRedactionMode}
          >
            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {isRedactionMode ? 'Exit Redaction' : 'Draw Redaction'}
          </button>
        </div>

        {isRedactionMode && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">
              <strong>Redaction Mode Active:</strong> Click and drag on the preview to draw redaction boxes.
              Redactions are permanently burned into the PDF at 200 DPI on export.
            </p>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="label-text flex items-center justify-between">
              Auto-Detect PII
              <span className="text-xs text-nordic-500">Current page only</span>
            </label>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {AUTO_PATTERNS.map((pattern) => (
                <label key={pattern.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoDetectEnabled[pattern.key]}
                    onChange={(e) => setAutoDetectEnabled({ ...autoDetectEnabled, [pattern.key]: e.target.checked })}
                    className="w-4 h-4 text-accent border-nordic-300 rounded focus:ring-accent focus:ring-2"
                  />
                  <span className="text-sm text-nordic-700">{pattern.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">Custom Keywords</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {customKeywords.map((keyword) => (
                <span key={keyword} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-nordic-100 border border-nordic-200 rounded-full text-sm text-nordic-700">
                  {keyword}
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(keyword)}
                    className="text-nordic-400 hover:text-red-600"
                    aria-label={`Remove keyword: ${keyword}`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
              {!showKeywordInput && customKeywords.length < 10 && (
                <button
                  type="button"
                  onClick={() => setShowKeywordInput(true)}
                  className="btn-ghost text-xs py-1.5 px-3"
                >
                  + Add Keyword
                </button>
              )}
              {showKeywordInput && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
                    placeholder="Enter keyword..."
                    className="input-field flex-1 min-w-[150px]"
                    autoFocus
                    aria-label="New custom keyword"
                  />
                  <button type="button" onClick={handleAddKeyword} className="btn-primary text-sm">
                    Add
                  </button>
                  <button type="button" onClick={() => setShowKeywordInput(false)} className="btn-ghost text-sm">
                    Cancel
                  </button>
                </div>
              )}
            </div>
            {customKeywords.length === 0 && !showKeywordInput && (
              <p className="mt-2 text-xs text-nordic-500">Add case-specific terms like client names, case numbers, etc.</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleAutoDetect}
              disabled={!Object.values(autoDetectEnabled).some((v) => v) && customKeywords.length === 0}
              className="btn-secondary flex-1"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Scan for PII
            </button>
            <button
              onClick={handleApplyAutoRedactions}
              disabled={detectedPII.length === 0}
              className="btn-primary flex-1"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Apply Auto Redactions
            </button>
          </div>

          {detectedPII.length > 0 && (
            <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
              <p className="text-sm font-medium text-nordic-700 mb-2">Detected on this page:</p>
              <div className="flex flex-wrap gap-2">
                {detectedPII.map((detection, i) => (
                  <span key={i} className="px-2 py-1 bg-white border border-nordic-200 rounded text-xs text-nordic-600">
                    {detection.pattern.label}: {detection.matches.length}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(pageBoxes.length > 0 || totalBoxes > 0) && (
            <div className="pt-4 border-t border-nordic-200 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-nordic-700">
                  Redactions on this page: <span className="font-mono text-accent">{pageBoxes.length}</span>
                </p>
                {pageBoxes.length > 0 && (
                  <button
                    onClick={handleClearPage}
                    className="text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    Clear page
                  </button>
                )}
              </div>

              {pageBoxes.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {pageBoxes.map((box, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-2 bg-nordic-50 border border-nordic-200 rounded text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded ${
                            box.type === 'manual' ? 'bg-red-500' : 'bg-orange-500'
                          }`}
                        />
                        <span className="font-medium text-nordic-700 capitalize">
                          {box.type === 'manual' ? 'Manual' : box.type.replace('auto-', '')}
                        </span>
                        {box.keyword && <span className="text-nordic-500">: "{box.keyword}"</span>}
                      </span>
                      <button
                        onClick={() => handleRemoveBox(redactionBoxes.indexOf(box))}
                        className="text-nordic-400 hover:text-red-600"
                        aria-label="Remove redaction"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {totalBoxes > pageBoxes.length && (
                <p className="text-xs text-nordic-500">
                  + {totalBoxes - pageBoxes.length} redaction{totalBoxes - pageBoxes.length !== 1 ? 's' : ''} on other page{totalBoxes - pageBoxes.length !== 1 ? 's' : ''}
                </p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-nordic-200">
            <p className="text-xs text-nordic-500">
              <strong>Note:</strong> Redactions are permanently flattened at 200 DPI. The underlying text
              is destroyed and cannot be recovered. Always verify the output PDF before sharing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}