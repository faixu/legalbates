import React, { useState, useCallback, useRef, useEffect } from 'react';
import { FileDropzone } from '../components/FileDropzone';
import { PreviewViewer } from '../components/PreviewViewer';
import { ProgressIndicator } from '../components/ProgressIndicator';
import { RedactionOptions, RedactionPattern } from '../components/RedactionOptions';
import { SEO, generateFAQStructuredData } from '../components/SEO';
import { applyBatesNumbering, BatesConfig, generatePreviewBatesText } from '../lib/batesEngine';
import { applyFlattenedRedactions, RedactionBox } from '../lib/redactionEngine';
import { sanitizeMetadata, extractMetadata } from '../lib/metadataEngine';
import { searchTextInPDF, matchesToRedactionBoxes, SearchPattern, RedactionMatch } from '../lib/textRedaction';
import * as pdfjsLib from 'pdfjs-dist';

const pdfjsWorker = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.href;

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

const DEFAULT_BATES_CONFIG: BatesConfig = {
  prefix: 'EXH-',
  suffix: '',
  startNumber: 1,
  zeroPadding: 5,
  position: 'bottom-right',
  fontSize: 9,
  color: '#000000',
};

const FAQ_DATA = [
  {
    question: 'Is my PDF data uploaded to your servers?',
    answer: 'No. All PDF processing happens entirely in your browser using WebAssembly. Your files never leave your device. We use pdf-lib and pdfjs-dist running locally in your browser\'s memory.',
  },
  {
    question: 'How does permanent redaction work?',
    answer: 'Redactions are burned into the PDF at 200 DPI by rasterizing each page to a canvas, drawing opaque black boxes over the selected areas, and rebuilding the PDF. The underlying text is permanently destroyed and cannot be recovered.',
  },
  {
    question: 'What metadata is removed during sanitization?',
    answer: 'All standard PDF metadata fields are cleared: Title, Author, Subject, Keywords, Creator, Producer, CreationDate, and ModDate. Custom metadata streams are also removed.',
  },
  {
    question: 'Is there a file size limit?',
    answer: 'Yes, 50 MB maximum. Larger files may cause browser memory issues. For very large documents, consider splitting them first.',
  },
  {
    question: 'Can I use this for court filings?',
    answer: 'LegalBates produces standards-compliant PDFs. However, always verify the output meets your specific court\'s requirements before filing. This tool is not legal advice.',
  },
];

// Helper: read a fresh ArrayBuffer from the File
async function readFileBytes(file: File): Promise<ArrayBuffer> {
  return file.arrayBuffer();
}

// Helper: validate PDF header from ArrayBuffer
function validatePdfHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 5) return false;
  const view = new Uint8Array(buffer, 0, 5);
  const header = String.fromCharCode(...view);
  return header === '%PDF-';
}

export function HomePage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [batesConfig, setBatesConfig] = useState<BatesConfig>(DEFAULT_BATES_CONFIG);
  const [redactionBoxes, setRedactionBoxes] = useState<RedactionBox[]>([]);
  const [isRedactionMode, setIsRedactionMode] = useState(false);
  const [metadata, setMetadata] = useState<Awaited<ReturnType<typeof extractMetadata>> | null>(null);
  const [metadataSanitized, setMetadataSanitized] = useState(true);
  const [progressStage, setProgressStage] = useState<'idle' | 'loading' | 'processing' | 'saving' | 'complete' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [progressDetails, setProgressDetails] = useState('');
  const [outputBytes, setOutputBytes] = useState<Uint8Array | null>(null);
  const [outputFileName, setOutputFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  // Redaction options state
  const [presetPatterns, setPresetPatterns] = useState<RedactionPattern[]>([
    { id: 'ssn', label: 'SSN (Social Security Numbers)', regex: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, enabled: true },
    { id: 'account', label: 'Account Numbers (ACCT)', regex: /\b(?:ACCT|ACCOUNT|Acct)[:\s]*[\d\-]{8,}/gi, enabled: true },
    { id: 'ein', label: 'EIN (Tax IDs)', regex: /\b\d{2}[-\s]?\d{7}\b/g, enabled: true },
    { id: 'phone', label: 'Phone Numbers (TEL)', regex: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, enabled: true },
    { id: 'date', label: 'Dates / Date Placeholders', regex: /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b|\b\d{1,2}[/\-]\d{1,2}[/\-]\d{2,4}\b|\b\d{4}[/\-]\d{1,2}[/\-]\d{1,2}\b|DATE\s+PLACEHOLDER\s+\d+/gi, enabled: true },
  ]);
  const [customPatterns, setCustomPatterns] = useState('');
  const [detectedMatches, setDetectedMatches] = useState<RedactionMatch[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    setProgressStage('loading');
    setProgressMessage('Loading PDF...');
    setProgress(0);

    try {
      // Read fresh bytes for preview
      const previewBuffer: ArrayBuffer = (await file.arrayBuffer()) as ArrayBuffer;
      if (!validatePdfHeader(previewBuffer)) {
        throw new Error('Invalid PDF file: missing PDF header');
      }

      const loadingTask = pdfjsLib.getDocument({ data: previewBuffer });
      pdfDocRef.current = await loadingTask.promise;
      const count = pdfDocRef.current.numPages;
      setPageCount(count);
      setCurrentPage(1);

      // Read fresh bytes for metadata extraction
      const metaBuffer: ArrayBuffer = (await file.arrayBuffer()) as ArrayBuffer;
      const meta = await extractMetadata(new Uint8Array(metaBuffer));
      setMetadata(meta);

      setPdfFile(file);
      setProgressStage('idle');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load PDF. Please try another file.';
      setError(msg);
      setProgressStage('error');
      setProgressMessage('Failed to load PDF');
    }
  }, []);

  const handleClearFile = useCallback(() => {
    setPdfFile(null);
    setPageCount(0);
    setCurrentPage(1);
    setBatesConfig(DEFAULT_BATES_CONFIG);
    setRedactionBoxes([]);
    setIsRedactionMode(false);
    setMetadata(null);
    setOutputBytes(null);
    setOutputFileName('');
    setError(null);
    setProgressStage('idle');
    pdfDocRef.current = null;
  }, []);

  const handleBatesConfigChange = useCallback((config: Partial<BatesConfig>) => {
    setBatesConfig((prev) => ({ ...prev, ...config }));
  }, []);

  const handleRedactionBoxesChange = useCallback((boxes: RedactionBox[]) => {
    setRedactionBoxes(boxes);
  }, []);

  const handleToggleRedactionMode = useCallback(() => {
    setIsRedactionMode((prev) => !prev);
  }, []);

  const handlePresetPatternsChange = useCallback((patterns: RedactionPattern[]) => {
    setPresetPatterns(patterns);
  }, []);

  const handleCustomPatternsChange = useCallback((patterns: string) => {
    setCustomPatterns(patterns);
  }, []);

  const handleScan = useCallback(async () => {
    if (!pdfFile) return;

    setIsScanning(true);
    setDetectedMatches([]);
    setError(null);

    try {
      // Build search patterns from enabled presets and custom patterns
      const patterns: { id: string; regex: RegExp; label: string }[] = [];

      // Add enabled preset patterns
      presetPatterns.forEach(p => {
        if (p.enabled) {
          patterns.push({ id: p.id, regex: p.regex, label: p.label });
        }
      });

      // Add custom patterns
      if (customPatterns.trim()) {
        const customLines = customPatterns
          .split(/[,\n]+/)
          .map(s => s.trim())
          .filter(s => s.length > 0);

        customLines.forEach((pattern, index) => {
          try {
            const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            patterns.push({
              id: `custom-${index}`,
              regex: new RegExp(escaped, 'gi'),
              label: `Custom: "${pattern}"`
            });
          } catch {
            // Invalid regex, skip
          }
        });
      }

      if (patterns.length === 0) {
        setError('Please enable at least one preset pattern or add custom patterns');
        return;
      }

      setIsScanning(true);
      // Use scale 1.5 to match PreviewViewer's default preview scale
      const matches = await searchTextInPDF(pdfFile, patterns, 1.5);
      setDetectedMatches(matches);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to scan PDF';
      setError(`Scan failed: ${msg}`);
    } finally {
      setIsScanning(false);
    }
  }, [pdfFile, presetPatterns, customPatterns]);

  const handleApplyDetectedRedactions = useCallback(() => {
    if (detectedMatches.length === 0) return;

    const newBoxes = matchesToRedactionBoxes(detectedMatches) as RedactionBox[];
    setRedactionBoxes(prev => [...prev, ...newBoxes]);
    setIsRedactionMode(false);
  }, [detectedMatches]);

  // For PreviewViewer: render a page to canvas at given scale using a FRESH read from the File
  const renderPageToCanvas = useCallback(
    async (pageIndex: number, scale: number, file: File): Promise<HTMLCanvasElement> => {
      const buffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdfDoc = await loadingTask.promise;
      const page = await pdfDoc.getPage(pageIndex + 1);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport }).promise;
      return canvas;
    },
    []
  );

  const processPdf = useCallback(async () => {
    const file = pdfFile;
    if (!file) return;

    setError(null);
    setProgressStage('processing');
    setProgressMessage('Processing PDF...');
    setProgress(0);

    try {
      // Read fresh bytes for processing
      const processBuffer = await file.arrayBuffer();
      if (!validatePdfHeader(processBuffer)) {
        throw new Error('Invalid PDF file: missing PDF header');
      }

      // Explicitly cast to ArrayBuffer to avoid Uint8Array<ArrayBufferLike> type issues
      const processArrayBuffer: ArrayBuffer = processBuffer;
      let currentBytes: Uint8Array = new Uint8Array(processArrayBuffer.slice(0));
      const originalName = file.name.replace(/\.pdf$/i, '');

      // Apply metadata sanitization first
      if (metadataSanitized) {
        setProgressMessage('Sanitizing metadata...');
        setProgress(20);
        currentBytes = (await sanitizeMetadata(currentBytes, { stripAll: true })) as Uint8Array;
      }

      // Apply redactions if any
      if (redactionBoxes.length > 0) {
        setProgressMessage('Applying redactions (200 DPI flattening)...');
        setProgress(40);
        currentBytes = (await applyFlattenedRedactions(
          currentBytes,
          { dpi: 200, boxes: redactionBoxes },
          (pageIndex, scale) => renderPageToCanvas(pageIndex, scale, file),
          1.5
        )) as Uint8Array;
      }

      // Apply Bates numbering
      setProgressMessage('Applying Bates numbering...');
      setProgress(70);
      const batesResult = await applyBatesNumbering(currentBytes, batesConfig);
      currentBytes = batesResult.pdfBytes as Uint8Array;

      setProgressMessage('Finalizing...');
      setProgress(90);

      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const fileName = `${originalName}-bates-${timestamp}.pdf`;

      setOutputBytes(currentBytes);
      setOutputFileName(fileName);
      setProgressStage('complete');
      setProgressMessage('PDF ready for download');
      setProgress(100);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Processing error:', err);
      setError(`Failed to process PDF: ${errorMessage}. Please try again.`);
      setProgressStage('error');
      setProgressMessage('Processing failed');
    }
  }, [pdfFile, batesConfig, redactionBoxes, metadataSanitized, renderPageToCanvas]);

  const handleDownload = useCallback(() => {
    if (outputBytes && outputFileName) {
      const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = outputFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  }, [outputBytes, outputFileName]);

  const previewText = generatePreviewBatesText(batesConfig, currentPage - 1);

  // SEO
  const pageStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'LegalBates — Zero-Upload Bates Stamping, Redaction & Metadata Sanitization',
    description: 'LegalBates: 100% client-side PDF Bates numbering, permanent redaction, and metadata scrubbing. Zero uploads, zero tracking. Built for legal professionals.',
    url: SITE_URL,
    potentialAction: {
      '@type': 'UseAction',
      target: SITE_URL,
    },
  };

  return (
    <>
      <SEO
        title="LegalBates — Zero-Upload Bates Stamping, Redaction & Metadata Sanitization"
        description="LegalBates: 100% client-side PDF Bates numbering, permanent redaction, and metadata scrubbing. Zero uploads, zero tracking. Built for legal professionals."
        canonicalPath="/"
        structuredData={pageStructuredData}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQStructuredData(FAQ_DATA)) }}
      />

      <div className="animate-fade-in">
        {/* Centered Hero Header */}
        <header className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-legal-900 tracking-tight">
            Bates Stamp & Permanently Redact PDFs
          </h1>
          <p className="mt-2 text-lg text-legal-400 max-w-2xl mx-auto text-balance">
            Professional legal document processing in your browser. Zero server retention. No signup. Free forever.
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Two-Column Main Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Upload + Preview (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Upload Dropzone Card */}
            <FileDropzone
              onFileSelect={handleFileSelect}
              currentFile={pdfFile}
              onClear={handleClearFile}
              disabled={progressStage === 'processing' || progressStage === 'loading'}
            />

            {/* Live Bates Stamp Preview Card */}
            {pdfFile && (
              <div className="card animate-slide-up">
                <div className="px-4 py-3 border-b border-legal-200 flex items-center gap-2">
                  <svg className="w-5 h-5 text-royal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <h2 className="font-semibold text-legal-900">Live Bates Stamp Preview</h2>
                </div>
                <div className="p-4">
                  <PreviewViewer
                    pdfBytes={null}
                    pdfFile={pdfFile}
                    currentPage={currentPage}
                    totalPages={pageCount}
                    onPageChange={setCurrentPage}
                    redactionBoxes={redactionBoxes}
                    onRedactionBoxAdd={(box) =>
                      handleRedactionBoxesChange([...redactionBoxes, { ...box, pageIndex: currentPage - 1 }])
                    }
                    isRedactionMode={isRedactionMode}
                    batesPreviewText={previewText}
                    batesConfig={{
                      position: batesConfig.position,
                      fontSize: batesConfig.fontSize,
                      color: batesConfig.color,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Processing Options (4 cols) */}
          <div className="lg:col-span-4">
            <div className="card sticky top-24 animate-slide-up">
              <div className="p-4 border-b border-legal-200 flex items-center gap-2">
                <svg className="w-5 h-5 text-royal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31-2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h2 className="font-semibold text-legal-900">Processing Options</h2>
              </div>

              <div className="p-4 space-y-6">
                {/* Enable Bates Numbering */}
                <div className="space-y-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={true}
                      disabled
                      className="w-4 h-4 text-royal-600 border-legal-300 rounded focus:ring-royal-600 focus:ring-2"
                    />
                    <span className="font-medium text-legal-900">Enable Bates Numbering</span>
                  </label>

                  {/* Nested controls with guide line */}
                  <div className="guide-line-indent">
                    <div className="relative">
                      <div className="guide-line" />
                      <div className="space-y-4 pl-2">
                        {/* Row 1: Prefix & Suffix */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="prefix" className="label-text">Prefix</label>
                            <input
                              id="prefix"
                              type="text"
                              value={batesConfig.prefix}
                              onChange={(e) => handleBatesConfigChange({ prefix: e.target.value })}
                              className="input-field font-mono"
                              placeholder="e.g., EXH-001"
                              maxLength={10}
                            />
                          </div>
                          <div>
                            <label htmlFor="suffix" className="label-text">Suffix (optional)</label>
                            <input
                              id="suffix"
                              type="text"
                              value={batesConfig.suffix}
                              onChange={(e) => handleBatesConfigChange({ suffix: e.target.value })}
                              className="input-field font-mono"
                              placeholder="(optional)"
                              maxLength={10}
                            />
                          </div>
                        </div>

                        {/* Row 2: Start Number & Zero Padding */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="startNumber" className="label-text">Start Number</label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleBatesConfigChange({ startNumber: Math.max(1, batesConfig.startNumber - 1) })}
                                className="w-8 h-8 rounded-lg border border-legal-300 bg-white hover:bg-legal-50 flex items-center justify-center transition-colors"
                                aria-label="Decrease start number"
                              >
                                <svg className="w-4 h-4 text-legal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/></svg>
                              </button>
                              <input
                                id="startNumber"
                                type="number"
                                value={batesConfig.startNumber}
                                onChange={(e) => handleBatesConfigChange({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })}
                                className="input-field font-mono text-center w-20"
                                min="1"
                                max="99999999"
                              />
                              <button
                                type="button"
                                onClick={() => handleBatesConfigChange({ startNumber: batesConfig.startNumber + 1 })}
                                className="w-8 h-8 rounded-lg border border-legal-300 bg-white hover:bg-legal-50 flex items-center justify-center transition-colors"
                                aria-label="Increase start number"
                              >
                                <svg className="w-4 h-4 text-legal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                              </button>
                            </div>
                          </div>
                          <div>
                            <label htmlFor="zeroPadding" className="label-text">Zero Padding (3-8)</label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleBatesConfigChange({ zeroPadding: Math.max(3, batesConfig.zeroPadding - 1) })}
                                className="w-8 h-8 rounded-lg border border-legal-300 bg-white hover:bg-legal-50 flex items-center justify-center transition-colors"
                                aria-label="Decrease zero padding"
                              >
                                <svg className="w-4 h-4 text-legal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4"/></svg>
                              </button>
                              <input
                                id="zeroPadding"
                                type="number"
                                value={batesConfig.zeroPadding}
                                onChange={(e) => handleBatesConfigChange({ zeroPadding: Math.min(8, Math.max(3, parseInt(e.target.value) || 3)) })}
                                className="input-field font-mono text-center w-20"
                                min="3"
                                max="8"
                              />
                              <button
                                type="button"
                                onClick={() => handleBatesConfigChange({ zeroPadding: Math.min(8, batesConfig.zeroPadding + 1) })}
                                className="w-8 h-8 rounded-lg border border-legal-300 bg-white hover:bg-legal-50 flex items-center justify-center transition-colors"
                                aria-label="Increase zero padding"
                              >
                                <svg className="w-4 h-4 text-legal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Position */}
                        <div>
                          <label className="label-text">Position</label>
                          <select
                            value={batesConfig.position}
                            onChange={(e) => handleBatesConfigChange({ position: e.target.value as BatesConfig['position'] })}
                            className="input-field"
                          >
                            <option value="top-left">Top Left</option>
                            <option value="top-center">Top Center</option>
                            <option value="top-right">Top Right</option>
                            <option value="bottom-left">Bottom Left</option>
                            <option value="bottom-center">Bottom Center</option>
                            <option value="bottom-right">Bottom Right</option>
                          </select>
                        </div>

                        {/* Font Size */}
                        <div>
                          <label className="label-text">Font Size</label>
                          <div className="flex items-center gap-4">
                            <input
                              type="range"
                              min="8"
                              max="24"
                              value={batesConfig.fontSize}
                              onChange={(e) => handleBatesConfigChange({ fontSize: parseInt(e.target.value) })}
                              className="flex-1 h-2 bg-legal-200 rounded-lg appearance-none accent-royal-600"
                            />
                            <span className="font-mono text-legal-700 min-w-[3rem] text-right text-sm">{batesConfig.fontSize}pt</span>
                          </div>
                        </div>

                        {/* Color */}
                        <div>
                          <label className="label-text">Color</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={batesConfig.color}
                              onChange={(e) => handleBatesConfigChange({ color: e.target.value })}
                              className="w-10 h-10 rounded-lg border-0 cursor-pointer appearance-none"
                              aria-label="Bates stamp color"
                            />
                            <input
                              type="text"
                              value={batesConfig.color}
                              onChange={(e) => handleBatesConfigChange({ color: e.target.value })}
                              className="input-field font-mono text-legal-900 flex-1 max-w-xs"
                              maxLength={7}
                              pattern="#[0-9a-fA-F]{6}"
                              placeholder="#000000"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-legal-200 pt-4 space-y-4">
                  {/* Redaction Options - New UI */}
                  <RedactionOptions
                    pdfFile={pdfFile}
                    presetPatterns={presetPatterns}
                    onPresetPatternsChange={handlePresetPatternsChange}
                    customPatterns={customPatterns}
                    onCustomPatternsChange={handleCustomPatternsChange}
                    detectedMatches={detectedMatches}
                    onScan={handleScan}
                    onApply={handleApplyDetectedRedactions}
                    isScanning={isScanning}
                  />

                  {/* Manual Redaction Mode */}
                  <div className="border-t border-legal-200 pt-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isRedactionMode}
                        onChange={() => handleToggleRedactionMode()}
                        className="w-4 h-4 text-royal-600 border-legal-300 rounded focus:ring-royal-600 focus:ring-2"
                      />
                      <span className="font-medium text-legal-900">Manual Redaction Mode</span>
                    </label>
                    {isRedactionMode && (
                      <div className="mt-2 space-y-2 pl-2 border-l-2 border-royal-200">
                        <p className="text-sm text-legal-600">
                          Click and drag on preview to draw redaction boxes
                        </p>
                        <button
                          type="button"
                          onClick={handleToggleRedactionMode}
                          className="btn-secondary text-sm"
                        >
                          Exit Redaction Mode
                        </button>
                      </div>
                    )}
                    {redactionBoxes.length > 0 && (
                      <div className="mt-2 space-y-2">
                        <p className="text-sm text-legal-600">
                          {redactionBoxes.length} manual redaction box{redactionBoxes.length !== 1 ? 'es' : ''} drawn
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRedactionBoxesChange([])}
                          className="btn-ghost text-sm text-red-600 hover:text-red-700"
                        >
                          Clear All Manual Redactions
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Metadata Sanitization */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={metadataSanitized}
                      onChange={(e) => setMetadataSanitized(e.target.checked)}
                      className="w-4 h-4 text-royal-600 border-legal-300 rounded focus:ring-royal-600 focus:ring-2"
                    />
                    <span className="font-medium text-legal-900">Metadata Sanitization</span>
                  </label>
                  <p className="guide-line-indent pl-2 text-sm text-legal-500">
                    Strips Title, Author, Subject, Keywords, Creator, Producer, CreationDate, ModDate
                  </p>
                </div>

                {/* Process Button */}
                <div className="pt-4 border-t border-legal-200">
                  <button
                    onClick={processPdf}
                    disabled={progressStage === 'processing' || progressStage === 'loading' || !pdfFile}
                    className="btn-primary w-full py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {progressStage === 'complete' ? 'Download Processed PDF' : 'Process &amp; Download PDF'}
                  </button>
                  <p className="mt-2 text-xs text-legal-600 text-center">
                    Output includes Bates stamps, redactions (200 DPI flattened), and sanitized metadata
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ProgressIndicator
          stage={progressStage}
          progress={progress}
          message={progressMessage}
          details={progressDetails}
          onRetry={processPdf}
          onDownload={handleDownload}
          fileName={outputFileName}
        />
      </div>
    </>
  );
}