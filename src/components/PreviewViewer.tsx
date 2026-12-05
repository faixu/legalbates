import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

export interface RedactionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  pageIndex: number;
  type: 'manual' | 'auto-ssn' | 'auto-phone' | 'auto-email' | 'auto-keyword';
  keyword?: string;
}

interface PreviewViewerProps {
  pdfBytes: Uint8Array | null; // kept for backward compat, not used
  pdfFile: File | null;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  redactionBoxes: RedactionBox[];
  onRedactionBoxAdd: (box: Omit<RedactionBox, 'pageIndex'>) => void;
  isRedactionMode: boolean;
  batesPreviewText?: string;
  batesConfig?: {
    position: string;
    fontSize: number;
    color: string;
  };
  scale?: number;
}

const pdfjsWorker = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.href;

export function PreviewViewer({
  pdfFile,
  currentPage,
  totalPages,
  onPageChange,
  redactionBoxes,
  onRedactionBoxAdd,
  isRedactionMode,
  batesPreviewText,
  batesConfig,
  scale = 1.5,
}: PreviewViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [pageViewport, setPageViewport] = useState<pdfjsLib.PageViewport | null>(null);
  const isDrawingRef = useRef(false);
  const startPointRef = useRef({ x: 0, y: 0 });
  const currentBoxRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  // Load PDF doc for navigation/page count - read fresh from file
  const loadPdf = useCallback(async (file: File) => {
    setIsRendering(true);
    try {
      const buffer: ArrayBuffer = (await file.arrayBuffer()) as ArrayBuffer;
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const doc = await loadingTask.promise;
      setPdfDoc(doc);
    } catch (error) {
      console.error('Failed to load PDF:', error);
    } finally {
      setIsRendering(false);
    }
  }, []);

  useEffect(() => {
    if (pdfFile) {
      loadPdf(pdfFile);
    } else {
      setPdfDoc(null);
    }
  }, [pdfFile, loadPdf]);

  // Render the PDF page - only re-runs when page, scale, or file changes
  const renderPage = useCallback(async (pageNum: number, file: File, renderScale: number) => {
    if (!canvasRef.current) return;

    // Cancel any in-flight render task
    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
      renderTaskRef.current = null;
    }

    setIsRendering(true);
    try {
      const buffer: ArrayBuffer = (await file.arrayBuffer()) as ArrayBuffer;
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const doc = await loadingTask.promise;
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: renderScale });
      setPageViewport(viewport);

      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Also size the overlay canvas
      if (overlayCanvasRef.current) {
        const overlayCanvas = overlayCanvasRef.current;
        overlayCanvas.width = viewport.width;
        overlayCanvas.height = viewport.height;
        overlayCanvas.style.width = `${viewport.width}px`;
        overlayCanvas.style.height = `${viewport.height}px`;
      }

      const renderContext = {
        canvasContext: context,
        viewport,
      };

      renderTaskRef.current = page.render(renderContext);
      await renderTaskRef.current.promise;
    } catch (error) {
      // Ignore cancellation errors
      if (error instanceof Error && error.name !== 'RenderingCancelledException') {
        console.error('Failed to render page:', error);
      }
    } finally {
      setIsRendering(false);
      renderTaskRef.current = null;
    }
  }, []);

  // Render PDF page only when page, scale, or file changes
  useEffect(() => {
    if (pdfFile) {
      renderPage(currentPage, pdfFile, scale);
    }
    return () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [currentPage, pdfFile, scale, renderPage]);

  const getPageRedactionBoxes = useCallback(
    (pageIndex: number) => {
      return redactionBoxes.filter((box) => box.pageIndex === pageIndex);
    },
    [redactionBoxes]
  );

  const drawOverlays = useCallback(() => {
    if (!overlayCanvasRef.current || !canvasRef.current || !pageViewport) return;

    const overlayCanvas = overlayCanvasRef.current;
    const pdfCanvas = canvasRef.current;
    const ctx = overlayCanvas.getContext('2d');
    if (!ctx) return;

    // Clear overlay canvas
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    // Draw redaction boxes
    const boxes = getPageRedactionBoxes(currentPage - 1);
    for (const box of boxes) {
      // Manual boxes are stored as normalized ratios (0-1) relative to PDF canvas
      // Auto boxes from text search are in PDF canvas pixel coordinates (at preview scale)
      const isManual = box.type === 'manual';
      const x = isManual ? box.x * pdfCanvas.width : box.x;
      const y = isManual ? box.y * pdfCanvas.height : box.y;
      const width = isManual ? box.width * pdfCanvas.width : box.width;
      const height = isManual ? box.height * pdfCanvas.height : box.height;

      ctx.fillStyle = isManual ? 'rgba(220, 38, 38, 0.3)' : 'rgba(234, 88, 12, 0.3)';
      ctx.strokeStyle = isManual ? '#dc2626' : '#ea580c';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x, y, width, height);

      // Draw label
      ctx.font = '11px system-ui';
      ctx.fillStyle = isManual ? '#dc2626' : '#ea580c';
      ctx.fillRect(x, y - 18, 80, 16);
      ctx.fillStyle = 'white';
      ctx.fillText(
        isManual ? 'Manual' : box.type.replace('auto-', '').toUpperCase(),
        x + 4,
        y - 4
      );
    }

    // Draw Bates preview
    if (batesPreviewText && batesConfig) {
      const { position, fontSize, color } = batesConfig;
      const { width, height } = pageViewport;

      ctx.font = `${fontSize}px Helvetica`;
      ctx.fillStyle = color;
      const textWidth = ctx.measureText(batesPreviewText).width;
      const padding = 20;

      let x: number;
      let y: number;

      switch (position) {
        case 'top-left':
          x = padding;
          y = padding + fontSize;
          break;
        case 'top-center':
          x = (width - textWidth) / 2;
          y = padding + fontSize;
          break;
        case 'top-right':
          x = width - textWidth - padding;
          y = padding + fontSize;
          break;
        case 'bottom-left':
          x = padding;
          y = height - padding;
          break;
        case 'bottom-center':
          x = (width - textWidth) / 2;
          y = height - padding;
          break;
        case 'bottom-right':
        default:
          x = width - textWidth - padding;
          y = height - padding;
          break;
      }

      ctx.fillText(batesPreviewText, x, y);
    }

    // Draw current drawing box
    if (currentBoxRef.current) {
      const box = currentBoxRef.current;
      ctx.fillStyle = 'rgba(220, 38, 38, 0.2)';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(box.x, box.y, box.width, box.height);
      ctx.setLineDash([]);
    }
  }, [currentPage, pageViewport, getPageRedactionBoxes, batesPreviewText, batesConfig]);

  // Redraw overlays only when overlay-related state changes (not when PDF changes)
  useEffect(() => {
    drawOverlays();
  }, [drawOverlays]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isRedactionMode || !canvasRef.current || !overlayCanvasRef.current) return;

      // Use PDF canvas as authoritative rendering surface for coordinate capture
      const pdfCanvas = canvasRef.current;
      const rect = pdfCanvas.getBoundingClientRect();
      // Convert CSS pixels to canvas pixels (accounts for devicePixelRatio & any CSS scaling)
      const scaleX = pdfCanvas.width / rect.width;
      const scaleY = pdfCanvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      isDrawingRef.current = true;
      startPointRef.current = { x, y };
      currentBoxRef.current = { x, y, width: 0, height: 0 };
    },
    [isRedactionMode]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current || !isRedactionMode || !canvasRef.current) return;

      const pdfCanvas = canvasRef.current;
      const rect = pdfCanvas.getBoundingClientRect();
      // Convert CSS pixels to canvas pixels (accounts for devicePixelRatio & any CSS scaling)
      const scaleX = pdfCanvas.width / rect.width;
      const scaleY = pdfCanvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      const startX = startPointRef.current.x;
      const startY = startPointRef.current.y;

      currentBoxRef.current = {
        x: Math.min(startX, x),
        y: Math.min(startY, y),
        width: Math.abs(x - startX),
        height: Math.abs(y - startY),
      };
    },
    [isRedactionMode]
  );

  const handleMouseUp = useCallback(() => {
    if (!isDrawingRef.current || !isRedactionMode || !currentBoxRef.current || !canvasRef.current) return;

    const pdfCanvas = canvasRef.current;
    const box = currentBoxRef.current;
    if (box.width > 5 && box.height > 5) {
      // Store as normalized ratios (0-1) relative to PDF canvas dimensions
      onRedactionBoxAdd({
        x: box.x / pdfCanvas.width,
        y: box.y / pdfCanvas.height,
        width: box.width / pdfCanvas.width,
        height: box.height / pdfCanvas.height,
        type: 'manual',
      });
    }

    isDrawingRef.current = false;
    currentBoxRef.current = null;
  }, [isRedactionMode, onRedactionBoxAdd]);

  const pageBoxes = getPageRedactionBoxes(currentPage - 1);

  if (!pdfFile) {
    return (
      <div className="card flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center p-8">
          <svg
            className="mx-auto w-16 h-16 text-legal-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
          <p className="mt-4 text-legal-500">Drop a PDF to preview</p>
          <p className="mt-1 text-sm text-legal-400">All processing happens locally in your browser</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card flex-1 flex flex-col min-h-[400px] relative">
      <div className="flex-1 relative overflow-auto" ref={containerRef}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="relative pdf-canvas-container" style={{ width: pageViewport?.width, height: pageViewport?.height }}>
            <canvas
              ref={canvasRef}
              className="block"
              style={{ pointerEvents: 'none' }}
              aria-hidden="true"
            />
            <canvas
              ref={overlayCanvasRef}
              className="absolute top-0 left-0 block"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{ cursor: isRedactionMode ? 'crosshair' : 'default', pointerEvents: isRedactionMode ? 'auto' : 'none' }}
              aria-label={isRedactionMode ? 'Click and drag to draw redaction box' : 'PDF preview'}
            />
            {isRendering && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-legal-300 border-t-royal-600" aria-label="Rendering page" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 border-t border-legal-200 bg-legal-50">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="btn-secondary disabled:opacity-50"
            aria-label="Previous page"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium text-legal-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="btn-secondary disabled:opacity-50"
            aria-label="Next page"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {pageBoxes.length > 0 && (
            <span className="text-xs text-legal-500 bg-legal-100 px-2 py-1 rounded">
              {pageBoxes.length} redaction{pageBoxes.length !== 1 ? 's' : ''}
            </span>
          )}
          {isRedactionMode && (
            <span className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-subtle" aria-hidden="true" />
              Redaction Mode
            </span>
          )}
        </div>
      </div>
    </div>
  );
}