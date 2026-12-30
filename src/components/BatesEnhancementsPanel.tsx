import React from 'react';
import { AlertTriangle, Layers, Maximize2, Shield } from 'lucide-react';
import {
  CONFIDENTIALITY_NOTICE_PRESETS,
  DEFAULT_SHRINK_BORDER_PT,
  MAX_SHRINK_BORDER_PT,
  MIN_SHRINK_BORDER_PT,
  clampOpacity,
  clampShrinkBorderPt,
  computeMarginShrinkTransform,
  formatExhibitLabelForBatchIndex,
  resolveConfidentialityNoticeText,
  toExcelColumnLabel,
  validateStampPlacementOverlap,
  type BatesConfig,
  type ConfidentialityNoticePreset,
  type ExhibitLabelFormat,
  type ExhibitLabelPlacement,
  type StampAlignment,
  type StampFontFamily,
} from '../utils/legalWorkflows';

interface BatesEnhancementsPanelProps {
  config: BatesConfig;
  onChange: (updater: (prev: BatesConfig) => BatesConfig) => void;
  activeDocIndex: number;
  batchFileCount: number;
  onEnableBatchMode: () => void;
}

const CORNER_OPTIONS: Array<{ value: StampAlignment; label: string }> = [
  { value: 'top-left', label: 'Top-Left' },
  { value: 'top-center', label: 'Top-Center' },
  { value: 'top-right', label: 'Top-Right' },
  { value: 'bottom-left', label: 'Bottom-Left' },
  { value: 'bottom-center', label: 'Bottom-Center' },
  { value: 'bottom-right', label: 'Bottom-Right' },
];

const FONT_OPTIONS: Array<{ value: StampFontFamily; label: string }> = [
  { value: 'Helvetica', label: 'Helvetica' },
  { value: 'Courier', label: 'Courier' },
  { value: 'Times-Roman', label: 'Times Roman' },
];

function pickFreeCorner(used: Set<StampAlignment>, preferred: StampAlignment[]): StampAlignment {
  for (const candidate of preferred) {
    if (!used.has(candidate)) return candidate;
  }
  return 'bottom-left';
}

export const BatesEnhancementsPanel: React.FC<BatesEnhancementsPanelProps> = ({
  config,
  onChange,
  activeDocIndex,
  batchFileCount,
  onEnableBatchMode,
}) => {
  const shrinkEnabled = Boolean(config.shrinkPageForMargin);
  const borderPt = clampShrinkBorderPt(config.shrinkBorderPt);
  const letterTransform = computeMarginShrinkTransform(612, 792, borderPt);
  const borderInches = (borderPt / 72).toFixed(2);

  const confidentialityPreset: ConfidentialityNoticePreset = config.confidentialityPreset ?? 'None';
  const activeNoticeText = resolveConfidentialityNoticeText(config);
  const noticePosition: StampAlignment = config.confidentialityPosition ?? 'bottom-left';
  const noticeFontFamily: StampFontFamily = config.confidentialityFontFamily ?? config.fontFamily;
  const noticeFontSize = Math.max(8, Math.min(20, config.confidentialityFontSize ?? 9));
  const noticeOpacity = clampOpacity(config.confidentialityOpacity);

  const exhibitEnabled = Boolean(config.exhibitLabelEnabled);
  const exhibitFormat: ExhibitLabelFormat = config.exhibitLabelFormat ?? 'letters';
  const exhibitPrefix = config.exhibitLabelPrefix ?? 'EXHIBIT ';
  const exhibitStartIndex = Math.max(1, Math.floor(config.exhibitLabelStartIndex ?? 1));
  const exhibitPlacement: ExhibitLabelPlacement = config.exhibitLabelPlacement ?? 'separate-corner';
  const exhibitCorner: StampAlignment = config.exhibitLabelCorner ?? 'top-left';

  const overlapValidation = validateStampPlacementOverlap(config);

  const handleAutoSeparateCorners = () => {
    onChange((prev) => {
      const used = new Set<StampAlignment>([prev.alignment]);
      const next: BatesConfig = { ...prev };

      if (resolveConfidentialityNoticeText(prev)) {
        const noticeCorner = pickFreeCorner(used, [
          'bottom-left',
          'bottom-center',
          'top-left',
          'top-center',
          'top-right',
          'bottom-right',
        ]);
        used.add(noticeCorner);
        next.confidentialityPosition = noticeCorner;
      }

      if (
        prev.exhibitLabelEnabled &&
        (prev.exhibitLabelPlacement ?? 'separate-corner') === 'separate-corner'
      ) {
        const exhCorner = pickFreeCorner(used, [
          'top-left',
          'top-right',
          'top-center',
          'bottom-left',
          'bottom-center',
          'bottom-right',
        ]);
        used.add(exhCorner);
        next.exhibitLabelCorner = exhCorner;
      }

      return next;
    });
  };

  const previewSampleLabels = [0, 1, 2].map((i) =>
    formatExhibitLabelForBatchIndex(
      {
        exhibitLabelEnabled: true,
        exhibitLabelFormat: exhibitFormat,
        exhibitLabelPrefix: exhibitPrefix,
        exhibitLabelStartIndex: exhibitStartIndex,
      },
      i
    )
  );
  const activeFileExhibitLabel = formatExhibitLabelForBatchIndex(config, activeDocIndex);

  return (
    <div className="space-y-4">
      {/* 1. Shrink Page to Add Blank Border (Margin Protection) */}
      <section
        data-testid="bates-margin-shrink-section"
        className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] space-y-3"
      >
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            data-testid="shrink-page-margin-toggle"
            checked={shrinkEnabled}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                shrinkPageForMargin: e.target.checked,
                shrinkBorderPt: clampShrinkBorderPt(prev.shrinkBorderPt ?? DEFAULT_SHRINK_BORDER_PT),
              }))
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F172A] focus:ring-[#0F172A]"
          />
          <span className="min-w-0 flex-1 space-y-0.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Maximize2 className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
              <span>Shrink page to add blank border (prevents stamp overlap)</span>
            </span>
            <span className="block text-[11px] text-slate-600 leading-snug">
              Scales each page uniformly inside a clean white margin band so Bates numbers, exhibit
              labels, and legends never cover document text.
            </span>
          </span>
        </label>

        {shrinkEnabled && (
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="shrink-border-pt-input" className="font-medium text-slate-700">
                Blank Border Size
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="shrink-border-pt-input"
                  data-testid="shrink-border-pt-input"
                  type="number"
                  min={MIN_SHRINK_BORDER_PT}
                  max={MAX_SHRINK_BORDER_PT}
                  value={borderPt}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      shrinkBorderPt: clampShrinkBorderPt(parseInt(e.target.value || '50', 10)),
                    }))
                  }
                  className="w-16 h-7 px-2 text-center font-mono text-xs tabular-nums bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
                <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                  pt (~{borderInches}&Prime;)
                </span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Blank border size in points"
              data-testid="shrink-border-pt-slider"
              min={MIN_SHRINK_BORDER_PT}
              max={MAX_SHRINK_BORDER_PT}
              step={2}
              value={borderPt}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  shrinkBorderPt: clampShrinkBorderPt(parseInt(e.target.value, 10)),
                }))
              }
              className="w-full accent-[#0F172A] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums">
              <span>{MIN_SHRINK_BORDER_PT} pt</span>
              <span>US Letter scale: {(letterTransform.scale * 100).toFixed(1)}%</span>
              <span>{MAX_SHRINK_BORDER_PT} pt</span>
            </div>
          </div>
        )}
      </section>

      {/* 2. Built-In Confidentiality Legend Presets */}
      <section
        data-testid="bates-confidentiality-section"
        className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="confidentiality-preset-select"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]"
          >
            <Shield className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <span>Confidentiality Notice</span>
          </label>
          {activeNoticeText && (
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
              Active
            </span>
          )}
        </div>

        <select
          id="confidentiality-preset-select"
          data-testid="confidentiality-preset-select"
          value={confidentialityPreset}
          onChange={(e) => {
            const preset = e.target.value as ConfidentialityNoticePreset;
            onChange((prev) => ({
              ...prev,
              confidentialityPreset: preset,
              confidentialityPosition: prev.confidentialityPosition ?? 'bottom-left',
            }));
          }}
          className="w-full h-9 px-3 text-xs font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
        >
          {CONFIDENTIALITY_NOTICE_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {preset}
            </option>
          ))}
        </select>

        {confidentialityPreset === 'Custom...' && (
          <div>
            <label
              htmlFor="confidentiality-custom-input"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Custom Confidentiality Legend Text
            </label>
            <input
              id="confidentiality-custom-input"
              data-testid="confidentiality-custom-input"
              type="text"
              maxLength={80}
              value={config.confidentialityCustomText ?? ''}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  confidentialityCustomText: e.target.value,
                }))
              }
              placeholder="e.g. RESTRICTED — PURSUANT TO ORDER 26-CV-0148"
              className="w-full h-9 px-3 text-xs font-mono bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            />
          </div>
        )}

        {activeNoticeText && (
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="confidentiality-position-select"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Notice Placement
                </label>
                <select
                  id="confidentiality-position-select"
                  data-testid="confidentiality-position-select"
                  value={noticePosition}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      confidentialityPosition: e.target.value as StampAlignment,
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  {CORNER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="confidentiality-font-select"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Font Family
                </label>
                <select
                  id="confidentiality-font-select"
                  value={noticeFontFamily}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      confidentialityFontFamily: e.target.value as StampFontFamily,
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  {FONT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <label htmlFor="confidentiality-size-range" className="font-medium text-slate-600">
                    Font Size
                  </label>
                  <span className="font-mono text-[#0F172A] tabular-nums">{noticeFontSize} pt</span>
                </div>
                <input
                  id="confidentiality-size-range"
                  type="range"
                  min={8}
                  max={20}
                  step={1}
                  value={noticeFontSize}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      confidentialityFontSize: parseInt(e.target.value, 10),
                    }))
                  }
                  className="w-full accent-[#0F172A] cursor-pointer"
                />
              </div>
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <label htmlFor="confidentiality-opacity-range" className="font-medium text-slate-600">
                    Opacity
                  </label>
                  <span className="font-mono text-[#0F172A] tabular-nums">
                    {Math.round(noticeOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="confidentiality-opacity-range"
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={noticeOpacity}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      confidentialityOpacity: clampOpacity(parseFloat(e.target.value)),
                    }))
                  }
                  className="w-full accent-[#0F172A] cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Auto-Incrementing Exhibit Labels (Batch Mode) */}
      <section
        data-testid="bates-auto-exhibit-section"
        className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] space-y-3"
      >
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            data-testid="auto-exhibit-label-toggle"
            checked={exhibitEnabled}
            onChange={(e) => {
              const checked = e.target.checked;
              onChange((prev) => ({
                ...prev,
                exhibitLabelEnabled: checked,
                batchMode: checked ? true : prev.batchMode,
                exhibitLabelPrefix: prev.exhibitLabelPrefix ?? 'EXHIBIT ',
                exhibitLabelFormat: prev.exhibitLabelFormat ?? 'letters',
                exhibitLabelStartIndex: prev.exhibitLabelStartIndex ?? 1,
                exhibitLabelPlacement: prev.exhibitLabelPlacement ?? 'separate-corner',
                exhibitLabelCorner: prev.exhibitLabelCorner ?? 'top-left',
              }));
              if (checked) onEnableBatchMode();
            }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F172A] focus:ring-[#0F172A]"
          />
          <span className="min-w-0 flex-1 space-y-0.5">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Layers className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
              <span>Auto-increment Exhibit label per file</span>
            </span>
            <span className="block text-[11px] text-slate-600 leading-snug">
              Assigns sequential labels across up to 100 batch files while keeping Bates numbering
              continuous.
            </span>
          </span>
        </label>

        {exhibitEnabled && (
          <div className="pt-2 border-t border-[#E2E8F0] space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="exhibit-label-format"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Sequence Format
                </label>
                <select
                  id="exhibit-label-format"
                  data-testid="exhibit-label-format"
                  value={exhibitFormat}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      exhibitLabelFormat: e.target.value as ExhibitLabelFormat,
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  <option value="letters">Letters (A, B… Z, AA)</option>
                  <option value="numbers">Numbers (1, 2, 3…)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="exhibit-label-start"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Starting Index ({exhibitFormat === 'letters' ? toExcelColumnLabel(exhibitStartIndex) : exhibitStartIndex})
                </label>
                <input
                  id="exhibit-label-start"
                  data-testid="exhibit-label-start"
                  type="number"
                  min={1}
                  max={500}
                  value={exhibitStartIndex}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      exhibitLabelStartIndex: Math.max(1, Math.min(500, parseInt(e.target.value || '1', 10))),
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs font-mono tabular-nums bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="exhibit-label-prefix"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Exhibit Prefix
                </label>
                <input
                  id="exhibit-label-prefix"
                  data-testid="exhibit-label-prefix"
                  type="text"
                  maxLength={24}
                  value={exhibitPrefix}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      exhibitLabelPrefix: e.target.value,
                    }))
                  }
                  placeholder="EXHIBIT "
                  className="w-full h-8 px-2.5 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>
              <div>
                <label
                  htmlFor="exhibit-label-placement"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Placement
                </label>
                <select
                  id="exhibit-label-placement"
                  data-testid="exhibit-label-placement"
                  value={exhibitPlacement}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      exhibitLabelPlacement: e.target.value as ExhibitLabelPlacement,
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  <option value="separate-corner">Separate corner</option>
                  <option value="same-line">Same line as Bates</option>
                </select>
              </div>
            </div>

            {exhibitPlacement === 'separate-corner' && (
              <div>
                <label
                  htmlFor="exhibit-label-corner"
                  className="block text-[11px] font-medium text-slate-600 mb-1"
                >
                  Exhibit Label Corner
                </label>
                <select
                  id="exhibit-label-corner"
                  data-testid="exhibit-label-corner"
                  value={exhibitCorner}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      exhibitLabelCorner: e.target.value as StampAlignment,
                    }))
                  }
                  className="w-full h-8 px-2.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                >
                  {CORNER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px]">
              <span className="text-slate-600">
                Sequence:{' '}
                <strong className="font-mono text-[#0F172A]">
                  {previewSampleLabels.join(', ')}…
                </strong>
              </span>
              <span className="font-mono text-slate-700">
                {batchFileCount > 0 ? `Active: ${activeFileExhibitLabel}` : 'Add files to queue'}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* No-Overlap Validation Warning */}
      {overlapValidation.hasOverlap && (
        <div
          role="alert"
          data-testid="bates-overlap-warning"
          className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-2"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold">Stamp Corner Overlap Detected</p>
              {overlapValidation.conflicts.map((conflict) => (
                <p key={conflict.corner} className="text-[11px] leading-snug text-amber-900">
                  {conflict.message}
                </p>
              ))}
            </div>
          </div>
          <button
            type="button"
            data-testid="auto-separate-corners-btn"
            onClick={handleAutoSeparateCorners}
            className="px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 transition-colors"
          >
            Auto-Separate Corners
          </button>
        </div>
      )}
    </div>
  );
};
