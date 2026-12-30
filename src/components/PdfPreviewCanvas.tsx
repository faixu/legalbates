import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Layers,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type * as pdfjsLib from 'pdfjs-dist';
import {
  clampOpacity,
  clampShrinkBorderPt,
  combineBatesAndExhibitLine,
  computeMarginShrinkTransform,
  evaluateForensicCompliance,
  formatBatesLabel,
  getStampColorHex,
  resolveConfidentialityNoticeText,
  type BatesConfig,
  type PdfMetadataSnapshot,
  type RedactionBox,
  type RedactionExportOptions,
  type StampAlignment,
  type WorkspaceToolMode,
} from '../utils/legalWorkflows';
import {
  EXHIBIT_PARTY_PRESETS,
  formatExhibitStickerSummary,
  getExhibitPartyStyle,
  type ExhibitPartyPreset,
  type ExhibitStickerConfig,
  type ExhibitStickerCustomCoords,
  type ExhibitStickerPosition,
} from '../utils/exhibitSticker';
import { ExhibitStickerBadge } from './ExhibitStickerBadge';

interface PdfPreviewCanvasProps {
  pdfProxy: pdfjsLib.PDFDocumentProxy | null;
  fileName: string;
  fileSizeBytes: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  toolMode: WorkspaceToolMode;
  batesConfig: BatesConfig;
  batchStartOffset: number;
  activeExhibitLabel?: string;
  redactionBoxes: RedactionBox[];
  redactionOptions: RedactionExportOptions;
  metadataSnapshot: PdfMetadataSnapshot | null;
  exhibitStickerConfig: ExhibitStickerConfig;
  onUpdateExhibitStickerCoords?: (coords: ExhibitStickerCustomCoords | null) => void;
  onSelectExhibitPartyPreset?: (preset: ExhibitPartyPreset) => void;
  isDragOver?: boolean;
  isProcessing?: boolean;
  onAddManualRedactionBox: (box: Omit<RedactionBox, 'id'>) => void;
  onRemoveRedactionBox: (id: string) => void;
  onUndoRedactionBox: () => void;
  onClearPageRedactionBoxes: (page: number) => void;
  onResetFile: () => void;
  onTriggerFileUpload: () => void;
  onLoadSamplePdf: () => void;
  onLoadBatchDemo?: () => void;
}

function getCssFontFamily(fontFamily: BatesConfig['fontFamily']): string {
  switch (fontFamily) {
    case 'Times-Roman':
      return '"Times New Roman", Times, Georgia, serif';
    case 'Courier':
      return '"JetBrains Mono", "Courier New", Courier, monospace';
    case 'Helvetica':
    default:
      return '"Inter", Helvetica, Arial, sans-serif';
  }
}

function getOverlayPositionClasses(alignment: StampAlignment): string {
  switch (alignment) {
    case 'top-left':
      return 'top-[4%] left-[5.2%] text-left';
    case 'top-center':
      return 'top-[4%] left-1/2 -translate-x-1/2 text-center';
    case 'top-right':
      return 'top-[4%] right-[5.2%] text-right';
    case 'bottom-left':
      return 'bottom-[4%] left-[5.2%] text-left';
    case 'bottom-center':
      return 'bottom-[4%] left-1/2 -translate-x-1/2 text-center';
    case 'bottom-right':
      return 'bottom-[4%] right-[5.2%] text-right';
  }
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(0.1, bytes / 1024).toFixed(1)} KB`;
}

function getExhibitPositionClasses(position: ExhibitStickerPosition): string {
  switch (position) {
    case 'bottom-left':
      return 'bottom-[4%] left-[4.5%]';
    case 'top-right':
      return 'top-[4%] right-[4.5%]';
    case 'bottom-right':
    default:
      return 'bottom-[4%] right-[4.5%]';
  }
}

export const PdfPreviewCanvas: React.FC<PdfPreviewCanvasProps> = ({
  pdfProxy,
  fileName,
  fileSizeBytes,
  currentPage,
  totalPages,
  onPageChange,
  toolMode,
  batesConfig,
  batchStartOffset,
  activeExhibitLabel = '',
  redactionBoxes,
  redactionOptions,
  metadataSnapshot,
  exhibitStickerConfig,
  onUpdateExhibitStickerCoords,
  onSelectExhibitPartyPreset,
  isDragOver = false,
  isProcessing = false,
  onAddManualRedactionBox,
  onRemoveRedactionBox,
  onUndoRedactionBox,
  onClearPageRedactionBoxes,
  onResetFile,
  onTriggerFileUpload,
  onLoadSamplePdf,
  onLoadBatchDemo,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const samplePageRef = useRef<HTMLDivElement | null>(null);
  const stageScrollRef = useRef<HTMLDivElement | null>(null);
  const hasManualZoomRef = useRef<boolean>(false);
  const [zoomScale, setZoomScale] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 0.52 : 1.0
  );
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 612,
    height: 792,
  });
  const [previewOpaqueRedaction, setPreviewOpaqueRedaction] = useState<boolean>(false);

  // Mouse drag state for manual redaction bounding box selection
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);

  // Pointer drag state for live Exhibit Sticker repositioning
  const [isDraggingSticker, setIsDraggingSticker] = useState<boolean>(false);
  const stickerDragOffsetRef = useRef<{
    containerRef: React.RefObject<HTMLDivElement | null>;
    offsetX: number;
    offsetY: number;
    badgeW: number;
    badgeH: number;
  } | null>(null);

  // Automatically fit PDF canvas width on narrow/mobile viewports unless user manually zoomed
  useEffect(() => {
    const el = stageScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateFitZoom = () => {
      if (hasManualZoomRef.current) return;
      const availableWidth = el.clientWidth;
      if (availableWidth <= 0) return;
      if (availableWidth < 636) {
        const fitted = Math.max(0.45, Math.min(1.0, Number(((availableWidth - 28) / 612).toFixed(2))));
        setZoomScale(fitted);
      } else {
        setZoomScale(1.0);
      }
    };

    updateFitZoom();
    const observer = new ResizeObserver(updateFitZoom);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pdfProxy]);

  useEffect(() => {
    let cancelled = false;
    let activeRenderTask: { cancel: () => void; promise: Promise<unknown> } | null = null;

    async function renderPage() {
      if (!pdfProxy || !canvasRef.current) return;
      setIsRendering(true);
      setRenderError(null);

      try {
        const safePage = Math.max(1, Math.min(pdfProxy.numPages, currentPage));
        const page = await pdfProxy.getPage(safePage);
        if (cancelled) return;

        const viewport = page.getViewport({ scale: zoomScale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('Canvas 2D context unavailable.');
        }

        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        setCanvasSize({
          width: Math.floor(viewport.width),
          height: Math.floor(viewport.height),
        });

        context.setTransform(outputScale, 0, 0, outputScale, 0, 0);
        context.fillStyle = '#FFFFFF';
        context.fillRect(0, 0, viewport.width, viewport.height);

        activeRenderTask = page.render({
          canvasContext: context,
          viewport,
          canvas,
        });

        await activeRenderTask.promise;
        if (!cancelled) {
          setIsRendering(false);
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to render PDF page';
          if (!msg.toLowerCase().includes('cancelled')) {
            setRenderError(msg);
          }
          setIsRendering(false);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (activeRenderTask) {
        try {
          activeRenderTask.cancel();
        } catch {
          // Ignore cancel error
        }
      }
    };
  }, [pdfProxy, currentPage, zoomScale]);

  const getNormalizedCoords = (e: React.MouseEvent<HTMLDivElement>): { x: number; y: number } | null => {
    if (!overlayRef.current) return null;
    const rect = overlayRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (toolMode !== 'redact') return;
    if ((e.target as HTMLElement).closest('button')) return;
    const pt = getNormalizedCoords(e);
    if (!pt) return;
    setDragStart(pt);
    setDragCurrent(pt);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragStart || toolMode !== 'redact') return;
    const pt = getNormalizedCoords(e);
    if (!pt) return;
    setDragCurrent(pt);
  };

  const handleMouseUp = () => {
    if (!dragStart || !dragCurrent || toolMode !== 'redact') {
      setDragStart(null);
      setDragCurrent(null);
      return;
    }

    const x = Math.min(dragStart.x, dragCurrent.x);
    const y = Math.min(dragStart.y, dragCurrent.y);
    const width = Math.abs(dragCurrent.x - dragStart.x);
    const height = Math.abs(dragCurrent.y - dragStart.y);

    if (width >= 0.015 && height >= 0.01) {
      onAddManualRedactionBox({
        page: currentPage,
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        width: Number(width.toFixed(4)),
        height: Number(height.toFixed(4)),
        label: redactionOptions.codeLabel !== 'None' ? redactionOptions.codeLabel : 'Manual Redaction',
        matchedText: `Region (${Math.round(x * 100)}%, ${Math.round(y * 100)}%)`,
        category: 'manual',
        enabled: true,
      });
    }

    setDragStart(null);
    setDragCurrent(null);
  };

  useEffect(() => {
    if (!isDraggingSticker) return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const dragInfo = stickerDragOffsetRef.current;
      const containerEl = dragInfo?.containerRef.current;
      if (!dragInfo || !containerEl || !onUpdateExhibitStickerCoords) return;

      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const maxLeftPx = Math.max(8, rect.width - dragInfo.badgeW - 8);
      const maxTopPx = Math.max(8, rect.height - dragInfo.badgeH - 8);
      const nextLeftPx = Math.max(8, Math.min(maxLeftPx, e.clientX - rect.left - dragInfo.offsetX));
      const nextTopPx = Math.max(8, Math.min(maxTopPx, e.clientY - rect.top - dragInfo.offsetY));

      onUpdateExhibitStickerCoords({
        xNorm: Number((nextLeftPx / rect.width).toFixed(4)),
        yNorm: Number((nextTopPx / rect.height).toFixed(4)),
      });
    };

    const handleWindowPointerUp = () => {
      setIsDraggingSticker(false);
      stickerDragOffsetRef.current = null;
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
    };
  }, [isDraggingSticker, onUpdateExhibitStickerCoords]);

  const startStickerDrag = (
    e: React.PointerEvent<HTMLDivElement>,
    containerRef: React.RefObject<HTMLDivElement | null>
  ) => {
    if (!onUpdateExhibitStickerCoords) return;
    e.preventDefault();
    e.stopPropagation();
    const badgeRect = e.currentTarget.getBoundingClientRect();
    stickerDragOffsetRef.current = {
      containerRef,
      offsetX: e.clientX - badgeRect.left,
      offsetY: e.clientY - badgeRect.top,
      badgeW: badgeRect.width,
      badgeH: badgeRect.height,
    };
    setIsDraggingSticker(true);
  };

  const baseBatesStamp = formatBatesLabel(batesConfig, batchStartOffset + (currentPage - 1));
  const liveExhibitLabel = batesConfig.exhibitLabelEnabled ? activeExhibitLabel.trim() : '';
  const exhibitPlacement = batesConfig.exhibitLabelPlacement ?? 'separate-corner';
  const liveBatesStamp = combineBatesAndExhibitLine(
    baseBatesStamp,
    liveExhibitLabel,
    exhibitPlacement
  );
  const liveConfidentialityNotice = resolveConfidentialityNoticeText(batesConfig);
  const noticePosition: StampAlignment = batesConfig.confidentialityPosition ?? 'bottom-left';
  const noticeFontFamily = batesConfig.confidentialityFontFamily ?? batesConfig.fontFamily;
  const noticeFontSize = Math.max(8, Math.min(20, batesConfig.confidentialityFontSize ?? 9));
  const noticeOpacity = clampOpacity(batesConfig.confidentialityOpacity);
  const shrinkEnabled = Boolean(batesConfig.shrinkPageForMargin);
  const shrinkBorderPt = clampShrinkBorderPt(batesConfig.shrinkBorderPt);
  const previewShrinkTransform = computeMarginShrinkTransform(
    canvasSize.width / Math.max(0.1, zoomScale),
    canvasSize.height / Math.max(0.1, zoomScale),
    shrinkBorderPt
  );
  const stampColorHex = getStampColorHex(batesConfig.textColor);
  const currentPageBoxes = redactionBoxes.filter((b) => b.page === currentPage && b.enabled);
  const forensicReport = metadataSnapshot ? evaluateForensicCompliance(metadataSnapshot) : null;
  const isWhiteout = redactionOptions.fillColor === '#FFFFFF';
  const exhibitPartyStyle = getExhibitPartyStyle(exhibitStickerConfig.party);
  const liveExhibitSummary = formatExhibitStickerSummary(exhibitStickerConfig);

  if (!pdfProxy) {
    return (
      <div className="flex flex-col h-full min-w-0 w-full min-h-[520px] lg:min-h-[610px] bg-white">
        {/* Top Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-zinc-200 bg-white">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
            <FileText className="w-4 h-4 text-zinc-900" />
            <span>Document Stage</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="font-mono text-zinc-600">Max 50 MB PDF</span>
          </div>
          {toolMode === 'exhibit-sticker' ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-zinc-600">Live Sticker:</span>
              <span
                data-testid="active-exhibit-sticker-output"
                className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md border tabular-nums"
                style={{
                  borderColor: exhibitPartyStyle.borderHex,
                  backgroundColor: exhibitPartyStyle.bodyHex,
                  color: '#0F172A',
                }}
              >
                {liveExhibitSummary}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-zinc-600">Live Stamp:</span>
              <span
                data-testid="active-bates-output"
                className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md border border-zinc-200 bg-zinc-50 tabular-nums"
                style={{ color: stampColorHex }}
              >
                {liveBatesStamp}
              </span>
            </div>
          )}
        </div>

        {/* Interactive Sample Legal Contract Preview when Exhibit Sticker Tab is Active without an Uploaded PDF */}
        {toolMode === 'exhibit-sticker' ? (
          <div className="flex-1 flex flex-col bg-zinc-100/80">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 text-xs">
              <span className="font-medium text-zinc-700">
                Interactive Contract Preview · Drag sticker or upload your PDF
              </span>
              <div className="flex items-center gap-2">
                {exhibitStickerConfig.customCoords && onUpdateExhibitStickerCoords && (
                  <button
                    type="button"
                    onClick={() => onUpdateExhibitStickerCoords(null)}
                    className="px-2.5 py-1 text-[11px] font-medium border border-zinc-300 rounded-lg bg-white text-zinc-800 hover:bg-zinc-100 transition-colors"
                  >
                    Snap to Corner
                  </button>
                )}
                <button
                  type="button"
                  onClick={onTriggerFileUpload}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-zinc-950 hover:bg-zinc-900 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Select PDF File</span>
                </button>
                <button
                  type="button"
                  onClick={onLoadSamplePdf}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-300 hover:bg-zinc-100 rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Load Sample PDF</span>
                </button>
              </div>
            </div>

            {onSelectExhibitPartyPreset && (
              <div
                data-testid="exhibit-party-presets-bar"
                aria-label="One-Click Party Exhibit Sticker Presets"
                className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-white border-b border-zinc-200"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mr-1">
                  Quick Presets:
                </span>
                {EXHIBIT_PARTY_PRESETS.map((preset) => {
                  const isActive =
                    exhibitStickerConfig.party === preset.party &&
                    exhibitStickerConfig.exhibitId.trim().toUpperCase() === preset.exhibitId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`quick-preset-${preset.id}`}
                      onClick={() => onSelectExhibitPartyPreset(preset)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                        isActive
                          ? 'bg-slate-50 text-slate-900 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                      style={
                        isActive
                          ? { borderColor: preset.headerHex, backgroundColor: preset.bodyHex }
                          : undefined
                      }
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: preset.headerHex }}
                        aria-hidden="true"
                      />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex-1 flex items-start sm:items-center justify-center p-3.5 sm:p-5 overflow-auto">
              <div
                ref={samplePageRef}
                data-testid="sample-contract-preview"
                className="relative w-full max-w-[500px] min-h-[430px] sm:min-h-[455px] bg-white border border-zinc-300 shadow-sm p-5 sm:p-6 flex flex-col justify-between select-none"
              >
                <div className="space-y-2.5 text-left">
                  <div className="border-b border-zinc-200 pb-2 space-y-0.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                      Confidential Commercial Record · Client-Side Preview
                    </div>
                    <h3 className="text-sm sm:text-[15px] font-bold tracking-tight text-zinc-950">
                      EXECUTED MASTER SERVICES AGREEMENT &mdash; PAGE 1 OF 18
                    </h3>
                    <p className="font-mono text-[11px] text-zinc-600">
                      Effective Date: January 15, 2026 &middot; Counterparties: Northstar Logistics Corp. &amp; Meridian Cloud Systems, Inc.
                    </p>
                  </div>

                  <div className="space-y-1.5 text-[11px] leading-[1.45] text-zinc-700 font-serif">
                    <p className="font-sans font-semibold text-zinc-900 text-[10px] uppercase tracking-wider">
                      1. Scope of Engagement &amp; Deliverables
                    </p>
                    <p>
                      This Master Services Agreement (&ldquo;Agreement&rdquo;) sets forth the governing terms pursuant to which Provider delivers enterprise document processing infrastructure, audit trail verification, and quarterly compliance certifications to Client in accordance with Schedule A hereto.
                    </p>

                    <p className="font-sans font-semibold text-zinc-900 text-[10px] uppercase tracking-wider pt-0.5">
                      2. Confidentiality &amp; Custodial Data Handling
                    </p>
                    <p>
                      Each party acknowledges that litigation filings, financial schedules, and personal records disclosed under this Agreement constitute Confidential Information under protective court order and shall remain strictly segregated within authorized client memory environments.
                    </p>

                    <p className="font-sans font-semibold text-zinc-900 text-[10px] uppercase tracking-wider pt-0.5">
                      3. Governing Law &amp; Court Venue
                    </p>
                    <p>
                      Any dispute arising out of or relating to the performance or enforcement of this Agreement shall be adjudicated exclusively in the United States District Court referenced in the attached court docket caption.
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-zinc-200 grid grid-cols-2 gap-4 text-[11px] text-zinc-700 max-w-[300px] sm:max-w-[270px]">
                    <div className="space-y-0.5">
                      <div className="border-b border-zinc-300 pb-0.5 font-serif italic text-zinc-900">
                        /s/ Elena Rostova
                      </div>
                      <div className="font-mono text-[9px] text-zinc-500">Northstar Corp.</div>
                    </div>
                    <div className="space-y-0.5">
                      <div className="border-b border-zinc-300 pb-0.5 font-serif italic text-zinc-900">
                        /s/ Marcus Vance
                      </div>
                      <div className="font-mono text-[9px] text-zinc-500">Meridian Systems</div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 text-[10px] font-mono text-zinc-400">
                  MSA-2026-EXEC &middot; Page 1 of 18
                </div>

                {/* Live Interactive Court Exhibit Sticker Card */}
                <div
                  className={`absolute z-10 ${
                    exhibitStickerConfig.customCoords
                      ? ''
                      : getExhibitPositionClasses(exhibitStickerConfig.position)
                  }`}
                  style={
                    exhibitStickerConfig.customCoords
                      ? {
                          left: `${exhibitStickerConfig.customCoords.xNorm * 100}%`,
                          top: `${exhibitStickerConfig.customCoords.yNorm * 100}%`,
                        }
                      : undefined
                  }
                >
                  <ExhibitStickerBadge
                    config={exhibitStickerConfig}
                    draggable={Boolean(onUpdateExhibitStickerCoords)}
                    isDragging={isDraggingSticker}
                    onPointerDown={(e) => startStickerDrag(e, samplePageRef)}
                    testId="sample-exhibit-sticker-card"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-10 bg-zinc-50/40">
          <div
            role="button"
            tabIndex={0}
            aria-label="Drag and drop a PDF file here or click to select a PDF file"
            onClick={onTriggerFileUpload}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTriggerFileUpload();
              }
            }}
            className={`w-full max-w-xl rounded-2xl border-2 border-dashed p-5 sm:p-10 text-center transition-colors cursor-pointer bg-white ${
              isDragOver
                ? 'border-zinc-950 bg-zinc-50'
                : 'border-zinc-300 hover:border-zinc-500'
            }`}
          >
            <div className="w-12 h-12 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-900 flex items-center justify-center mx-auto mb-5">
              <Upload className="w-5 h-5 stroke-[1.8]" />
            </div>

            <h2 className="text-lg font-semibold text-zinc-950 tracking-tight">
              Drop a legal PDF here to begin
            </h2>
            <p className="text-sm text-zinc-600 mt-2 max-w-md mx-auto leading-relaxed">
              Supports single filings or discovery bundles up to <span className="font-mono font-medium text-zinc-900">50 MB</span>. Free to use&mdash;files stay strictly in your browser&apos;s local RAM.
            </p>

            <div
              className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={onTriggerFileUpload}
                disabled={isProcessing}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-950 hover:bg-zinc-900 rounded-xl transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <FileUp className="w-4 h-4 shrink-0" />
                <span>Select PDF File</span>
              </button>

              <button
                type="button"
                onClick={onLoadSamplePdf}
                disabled={isProcessing}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-300 hover:bg-zinc-100 rounded-xl transition-colors disabled:opacity-60 sm:whitespace-nowrap text-center"
              >
                <FileText className="w-4 h-4 text-zinc-700 shrink-0" />
                <span>Load Sample Litigation Bundle (4 Pages)</span>
              </button>
            </div>

            {toolMode === 'bates' && onLoadBatchDemo && (
              <div
                className="mt-4 pt-3.5 border-t border-zinc-100 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-700"
                onClick={(e) => e.stopPropagation()}
              >
                <Layers className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                <span>Want to see multi-file Bates numbering, text check &amp; certificate?</span>
                <button
                  type="button"
                  disabled={isProcessing}
                  data-testid="empty-stage-batch-demo-btn"
                  onClick={onLoadBatchDemo}
                  className="font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2 whitespace-nowrap disabled:opacity-60"
                >
                  Run 3-PDF Batch Demo (DEF-000001&ndash;000009)
                </button>
              </div>
            )}

            {/* Compact Live Format Preview Strip */}
            <div className="mt-5 pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                <span>Free · Zero Server Uploads</span>
              </span>
              <span className="font-mono text-zinc-700">pdf-lib + HTML5 Canvas</span>
              <span className="font-mono text-zinc-700">{redactionOptions.dpi} DPI Burn-In</span>
            </div>
          </div>
        </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-w-0 w-full bg-white">
      {/* Top Document Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-zinc-200 bg-white">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-950 truncate" title={fileName}>
            {fileName}
          </p>
          <p className="text-xs text-zinc-600 font-mono tabular-nums mt-0.5">
            {formatFileSize(fileSizeBytes)} · {totalPages} {totalPages === 1 ? 'page' : 'pages'} · Local Memory
          </p>
        </div>

        {/* Page Switcher, Zoom/DPI Badge & Replace File */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-white">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              aria-label="Previous PDF Page"
              className="inline-flex items-center gap-0.5 px-2 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 transition-colors rounded-l-lg"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <span className="px-2.5 text-xs font-mono font-medium text-zinc-900 tabular-nums border-x border-zinc-200 whitespace-nowrap">
              Page {currentPage} of {Math.max(1, totalPages)}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              aria-label="Next PDF Page"
              className="inline-flex items-center gap-0.5 px-2 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 transition-colors rounded-r-lg"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-zinc-50">
            <button
              type="button"
              onClick={() => {
                hasManualZoomRef.current = true;
                setZoomScale((s) => Math.max(0.45, Number((s - 0.15).toFixed(2))));
              }}
              aria-label="Zoom Out PDF"
              className="p-1.5 text-zinc-700 hover:bg-zinc-200/70 transition-colors rounded-l-lg"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono text-zinc-800 tabular-nums whitespace-nowrap">
              {Math.round(zoomScale * 100)}% · {redactionOptions.dpi} DPI
            </span>
            <button
              type="button"
              onClick={() => {
                hasManualZoomRef.current = true;
                setZoomScale((s) => Math.min(1.6, Number((s + 0.15).toFixed(2))));
              }}
              aria-label="Zoom In PDF"
              className="p-1.5 text-zinc-700 hover:bg-zinc-200/70 transition-colors rounded-r-lg"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onResetFile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-zinc-300 rounded-lg bg-white text-zinc-800 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replace File</span>
          </button>
        </div>
      </div>

      {/* Mode-Specific Interactive Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-700">
        {toolMode === 'bates' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-zinc-900">Live Stamp:</span>
            <span
              data-testid="active-bates-output"
              className="font-mono font-semibold bg-white border border-zinc-300 px-2 py-0.5 rounded tabular-nums"
              style={{ color: stampColorHex }}
            >
              {liveBatesStamp}
            </span>
            <span aria-hidden="true" className="text-zinc-300">·</span>
            <span className="font-mono text-zinc-600">{batesConfig.fontFamily} {batesConfig.fontSize}pt</span>
            <span aria-hidden="true" className="text-zinc-300">·</span>
            <span className="text-zinc-600 capitalize">{batesConfig.alignment.replace('-', ' ')}</span>
          </div>
        )}

        {toolMode === 'redact' && (
          <>
            <div className="flex items-center gap-2 flex-wrap">
              <Crosshair className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
              <span className="font-medium text-zinc-900">
                Click &amp; drag on page to draw redaction boxes
              </span>
              <span className="font-mono text-xs font-semibold text-zinc-800 bg-white border border-zinc-300 px-2 py-0.5 rounded tabular-nums">
                {currentPageBoxes.length} on Page {currentPage}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewOpaqueRedaction((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-300 rounded-md bg-white text-zinc-800 hover:bg-zinc-100 transition-colors"
              >
                {previewOpaqueRedaction ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect Text</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Preview Burn-In</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onUndoRedactionBox}
                disabled={redactionBoxes.length === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-300 rounded-md bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 transition-colors"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onClick={() => onClearPageRedactionBoxes(currentPage)}
                disabled={currentPageBoxes.length === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-300 rounded-md bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Page Boxes</span>
              </button>
            </div>
          </>
        )}

        {toolMode === 'metadata' && (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="font-semibold text-zinc-900">Metadata Inspection Active</span>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span className="text-zinc-700">
                {forensicReport
                  ? forensicReport.isClean
                    ? '0 exposed fields detected'
                    : `${forensicReport.exposedFields.length} exposed metadata fields staged for removal`
                  : 'Inspecting Info Dictionary & XMP catalog streams'}
              </span>
            </div>
            {metadataSnapshot && (
              <span className="font-mono text-[11px] text-zinc-700 bg-white border border-zinc-200 px-2 py-0.5 rounded tabular-nums">
                XMP: {metadataSnapshot.hasXmpStream ? 'Present' : 'Clean'} · Annots: {metadataSnapshot.annotationCount ?? 0} · Files: {metadataSnapshot.attachmentCount ?? 0}
              </span>
            )}
          </div>
        )}

        {toolMode === 'exhibit-sticker' && (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-zinc-900">Live Exhibit Sticker:</span>
              <span
                data-testid="active-exhibit-sticker-output"
                className="font-mono font-semibold px-2 py-0.5 rounded border tabular-nums"
                style={{
                  borderColor: exhibitPartyStyle.borderHex,
                  backgroundColor: exhibitPartyStyle.bodyHex,
                  color: '#0F172A',
                }}
              >
                {liveExhibitSummary}
              </span>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span className="text-zinc-600">
                {exhibitStickerConfig.customCoords
                  ? 'Custom Dragged Position'
                  : exhibitStickerConfig.position.replace('-', ' ')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-zinc-600">Drag sticker on page to adjust</span>
              {exhibitStickerConfig.customCoords && onUpdateExhibitStickerCoords && (
                <button
                  type="button"
                  onClick={() => onUpdateExhibitStickerCoords(null)}
                  className="px-2 py-0.5 text-[11px] font-medium border border-zinc-300 rounded bg-white text-zinc-800 hover:bg-zinc-100 transition-colors"
                >
                  Reset Corner
                </button>
              )}
            </div>
          </div>
        )}
        {toolMode === 'exhibit-sticker' && onSelectExhibitPartyPreset && (
          <div
            data-testid="exhibit-party-presets-bar"
            aria-label="One-Click Party Exhibit Sticker Presets"
            className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-white border-t border-zinc-200"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600 mr-1">
              Quick Presets:
            </span>
            {EXHIBIT_PARTY_PRESETS.map((preset) => {
              const isActive =
                exhibitStickerConfig.party === preset.party &&
                exhibitStickerConfig.exhibitId.trim().toUpperCase() === preset.exhibitId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`quick-preset-${preset.id}`}
                  onClick={() => onSelectExhibitPartyPreset(preset)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    isActive
                      ? 'bg-slate-50 text-slate-900 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                  style={
                    isActive
                      ? { borderColor: preset.headerHex, backgroundColor: preset.bodyHex }
                      : undefined
                  }
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: preset.headerHex }}
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Page Preview Canvas */}
      <div
        ref={stageScrollRef}
        className="relative flex-1 w-full max-w-full flex flex-col items-start md:items-center justify-start p-3 sm:p-6 bg-zinc-100/80 border-t border-zinc-200 min-h-[420px] sm:min-h-[540px] max-h-[760px] overflow-auto"
      >
        {/* Metadata Mode Summary Banner Overlay */}
        {toolMode === 'metadata' && metadataSnapshot && forensicReport && (
          <div
            data-testid="metadata-stage-banner"
            className={`w-full max-w-[612px] mb-4 rounded-xl border px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
              forensicReport.isClean
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-white border-zinc-300 text-zinc-900 shadow-2xs'
            }`}
          >
            <div>
              <p className="font-semibold">
                {forensicReport.isClean
                  ? 'Document Metadata Verified Clean'
                  : `${forensicReport.exposedFields.length} Hidden Metadata Properties Detected`}
              </p>
              <p className="text-zinc-700 mt-0.5">
                Author: <span className="font-mono">{metadataSnapshot.author}</span> · Producer:{' '}
                <span className="font-mono">{metadataSnapshot.producer}</span>
              </p>
            </div>
            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded border border-zinc-200 bg-zinc-50 text-zinc-800">
              {forensicReport.isClean ? 'CLEAN' : 'READY TO SCRUB'}
            </span>
          </div>
        )}

        <div
          data-testid="pdf-preview-page-frame"
          className="relative mx-auto shrink-0 bg-white shadow-sm border border-zinc-300 select-none overflow-hidden"
          style={{ width: `${canvasSize.width}px`, height: `${canvasSize.height}px` }}
        >
          {/* Scaled Canvas Wrapper (shows clean white border when Margin Protection is enabled) */}
          <div
            data-testid="pdf-preview-shrink-wrapper"
            className={
              toolMode === 'bates' && shrinkEnabled
                ? 'absolute inset-0 flex items-center justify-center bg-white'
                : 'relative'
            }
          >
            <div
              style={
                toolMode === 'bates' && shrinkEnabled
                  ? {
                      width: `${previewShrinkTransform.drawW * zoomScale}px`,
                      height: `${previewShrinkTransform.drawH * zoomScale}px`,
                      boxShadow: 'inset 0 0 0 1px rgba(148, 163, 184, 0.55)',
                    }
                  : undefined
              }
              className={
                toolMode === 'bates' && shrinkEnabled
                  ? 'overflow-hidden border border-dashed border-slate-300/90 transition-all duration-150'
                  : ''
              }
            >
              <canvas
                ref={canvasRef}
                data-testid="pdf-preview-canvas"
                className="block bg-white"
                style={
                  toolMode === 'bates' && shrinkEnabled
                    ? {
                        width: `${previewShrinkTransform.drawW * zoomScale}px`,
                        height: `${previewShrinkTransform.drawH * zoomScale}px`,
                      }
                    : undefined
                }
              />
            </div>
          </div>

          {/* Interactive Overlay for Live Bates Stamp, Confidentiality Notice, Exhibit Label & Redaction Boxes */}
          <div
            ref={overlayRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`absolute inset-0 ${
              toolMode === 'redact' ? 'cursor-crosshair' : 'pointer-events-none'
            }`}
          >
            {/* Live Positioned Bates Stamp Badge Preview */}
            {toolMode === 'bates' && (() => {
              const bandOffsetYPercent =
                previewShrinkTransform.origHeight > 0
                  ? (previewShrinkTransform.offsetY / 2 / previewShrinkTransform.origHeight) * 100
                  : 4;
              const horizInsetPercent = shrinkEnabled
                ? Math.max(2.2, Math.min(4.8, ((previewShrinkTransform.offsetX / 2) / Math.max(1, previewShrinkTransform.origWidth)) * 100))
                : 5.2;

              const getCornerStyle = (alignment: StampAlignment): React.CSSProperties => {
                if (!shrinkEnabled) return {};
                const style: React.CSSProperties = {};
                if (alignment.startsWith('top')) {
                  style.top = `${bandOffsetYPercent}%`;
                  style.transform = alignment.endsWith('center')
                    ? 'translate(-50%, -50%)'
                    : 'translateY(-50%)';
                } else {
                  style.bottom = `${bandOffsetYPercent}%`;
                  style.transform = alignment.endsWith('center')
                    ? 'translate(-50%, 50%)'
                    : 'translateY(50%)';
                }
                if (alignment.endsWith('left')) {
                  style.left = `${horizInsetPercent}%`;
                  style.textAlign = 'left';
                } else if (alignment.endsWith('right')) {
                  style.right = `${horizInsetPercent}%`;
                  style.textAlign = 'right';
                } else {
                  style.left = '50%';
                  style.textAlign = 'center';
                }
                return style;
              };

              return (
                <>
                  <div
                    data-testid="live-bates-stamp-overlay"
                    className={`absolute px-1.5 py-0.5 rounded border ${
                      shrinkEnabled
                        ? 'border-transparent bg-transparent'
                        : `border-zinc-400/70 bg-white/95 shadow-2xs ${getOverlayPositionClasses(
                            batesConfig.alignment
                          )}`
                    } transition-all duration-150 whitespace-nowrap`}
                    style={{
                      ...getCornerStyle(batesConfig.alignment),
                      fontFamily: getCssFontFamily(batesConfig.fontFamily),
                      fontSize: `${Math.max(8, Math.round(batesConfig.fontSize * zoomScale))}px`,
                      color: stampColorHex,
                      lineHeight: 1.2,
                    }}
                  >
                    {liveBatesStamp}
                  </div>

                  {/* Live Separate-Corner Auto Exhibit Label */}
                  {liveExhibitLabel && exhibitPlacement === 'separate-corner' && (
                    <div
                      data-testid="live-exhibit-label-overlay"
                      className={`absolute px-1.5 py-0.5 rounded border ${
                        shrinkEnabled
                          ? 'border-transparent bg-transparent'
                          : `border-zinc-400/70 bg-white/95 shadow-2xs ${getOverlayPositionClasses(
                              batesConfig.exhibitLabelCorner ?? 'top-left'
                            )}`
                      } transition-all duration-150 whitespace-nowrap`}
                      style={{
                        ...getCornerStyle(batesConfig.exhibitLabelCorner ?? 'top-left'),
                        fontFamily: getCssFontFamily(batesConfig.fontFamily),
                        fontSize: `${Math.max(8, Math.round(batesConfig.fontSize * zoomScale))}px`,
                        color: stampColorHex,
                        lineHeight: 1.2,
                      }}
                    >
                      {liveExhibitLabel}
                    </div>
                  )}

                  {/* Live Confidentiality Legend Preview */}
                  {liveConfidentialityNotice && (
                    <div
                      data-testid="live-confidentiality-overlay"
                      className={`absolute px-1.5 py-0.5 rounded border ${
                        shrinkEnabled
                          ? 'border-transparent bg-transparent'
                          : `border-zinc-300/80 bg-white/90 ${getOverlayPositionClasses(
                              noticePosition
                            )}`
                      } transition-all duration-150 max-w-[65%]`}
                      style={{
                        ...getCornerStyle(noticePosition),
                        fontFamily: getCssFontFamily(noticeFontFamily),
                        fontSize: `${Math.max(7, Math.round(noticeFontSize * zoomScale))}px`,
                        color: stampColorHex,
                        opacity: noticeOpacity,
                        lineHeight: 1.2,
                      }}
                    >
                      {liveConfidentialityNotice}
                    </div>
                  )}
                </>
              );
            })()}

            {/* Live Draggable & Positioned Court Exhibit Sticker Card Overlay */}
            {toolMode === 'exhibit-sticker' &&
              (exhibitStickerConfig.applyToAllPages || currentPage === 1) && (
                <div
                  className={`absolute pointer-events-auto z-10 ${
                    exhibitStickerConfig.customCoords
                      ? ''
                      : getExhibitPositionClasses(exhibitStickerConfig.position)
                  }`}
                  style={
                    exhibitStickerConfig.customCoords
                      ? {
                          left: `${exhibitStickerConfig.customCoords.xNorm * 100}%`,
                          top: `${exhibitStickerConfig.customCoords.yNorm * 100}%`,
                        }
                      : undefined
                  }
                >
                  <ExhibitStickerBadge
                    config={exhibitStickerConfig}
                    scale={zoomScale}
                    draggable={Boolean(onUpdateExhibitStickerCoords)}
                    isDragging={isDraggingSticker}
                    onPointerDown={(e) => startStickerDrag(e, overlayRef)}
                    testId="live-exhibit-sticker-overlay"
                  />
                </div>
              )}

            {/* Staged Redaction Boxes on Current Page (visible only in Permanent Redact mode) */}
            {toolMode === 'redact' &&
              currentPageBoxes.map((box) => {
              const showCode = redactionOptions.codeLabel !== 'None';
              const opaqueStyle = isWhiteout
                ? 'bg-white border-2 border-zinc-950 text-zinc-950'
                : 'bg-zinc-950 border border-zinc-950 text-white';
              const stageStyle = isWhiteout
                ? 'bg-white/85 border-2 border-zinc-900 text-zinc-950 hover:bg-white/95'
                : 'bg-zinc-950/75 border-2 border-zinc-950 text-white hover:bg-zinc-950/90';

              return (
                <div
                  key={box.id}
                  data-testid="redaction-overlay-box"
                  style={{
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.width * 100}%`,
                    height: `${box.height * 100}%`,
                  }}
                  className={`group absolute flex items-center justify-center transition-colors ${
                    previewOpaqueRedaction ? opaqueStyle : stageStyle
                  }`}
                  title={`${box.label}: ${box.matchedText}`}
                >
                  {showCode && (
                    <span className="font-mono text-[9px] font-semibold tracking-wider uppercase truncate px-1 pointer-events-none">
                      {redactionOptions.codeLabel}
                    </span>
                  )}
                  {!previewOpaqueRedaction && (
                    <div className="hidden group-hover:flex items-center gap-1 absolute -top-6 left-0 bg-zinc-950 text-white text-[10px] font-mono px-1.5 py-0.5 rounded whitespace-nowrap z-20 pointer-events-auto">
                      <span>{box.label}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveRedactionBox(box.id);
                        }}
                        aria-label={`Remove redaction ${box.matchedText}`}
                        className="text-zinc-300 hover:text-white ml-1"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Active Drag Selection Box */}
            {dragStart && dragCurrent && (
              <div
                style={{
                  left: `${Math.min(dragStart.x, dragCurrent.x) * 100}%`,
                  top: `${Math.min(dragStart.y, dragCurrent.y) * 100}%`,
                  width: `${Math.abs(dragCurrent.x - dragStart.x) * 100}%`,
                  height: `${Math.abs(dragCurrent.y - dragStart.y) * 100}%`,
                }}
                className="absolute border-2 border-dashed border-zinc-950 bg-zinc-950/25 pointer-events-none"
              />
            )}
          </div>

          {isRendering && (
            <div className="absolute top-3 right-3 bg-white/95 border border-zinc-200 px-2.5 py-1 rounded text-xs font-medium text-zinc-700">
              Rendering page…
            </div>
          )}

          {renderError && (
            <div className="absolute inset-x-4 top-4 bg-red-50 border border-red-200 text-red-900 px-3 py-2 rounded text-xs">
              Render error: {renderError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
