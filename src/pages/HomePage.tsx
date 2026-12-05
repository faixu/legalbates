import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileDropzone } from '../components/FileDropzone';
import { PreviewViewer } from '../components/PreviewViewer';
import { BatesConfigPanel } from '../components/BatesConfigPanel';
import { RedactionTool } from '../components/RedactionTool';
import { MetadataPanel } from '../components/MetadataPanel';
import { ProgressIndicator } from '../components/ProgressIndicator';
import { SEO, generateSoftwareApplicationStructuredData, generateFAQStructuredData } from '../components/SEO';
import { applyBatesNumbering, BatesConfig, generatePreviewBatesText } from '../lib/batesEngine';
import { applyFlattenedRedactions, RedactionBox } from '../lib/redactionEngine';
import { sanitizeMetadata, extractMetadata } from '../lib/metadataEngine';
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
  fontSize: 10,
  color: '#1E3A5F',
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

export function HomePage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [batesConfig, setBatesConfig] = useState<BatesConfig>(DEFAULT_BATES_CONFIG);
  const [redactionBoxes, setRedactionBoxes] = useState<RedactionBox[]>([]);
  const [isRedactionMode, setIsRedactionMode] = useState(false);
  const [metadata, setMetadata] = useState<Awaited<ReturnType<typeof extractMetadata>> | null>(null);
  const [metadataSanitized, setMetadataSanitized] = useState(false);
  const [progressStage, setProgressStage] = useState<'idle' | 'loading' | 'processing' | 'saving' | 'complete' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [progressDetails, setProgressDetails] = useState('');
  const [outputBytes, setOutputBytes] = useState<Uint8Array | null>(null);
  const [outputFileName, setOutputFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    setProgressStage('loading');
    setProgressMessage('Loading PDF...');
    setProgress(0);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      setPdfBytes(bytes);
      setPdfFile(file);

      const loadingTask = pdfjsLib.getDocument({ data: bytes });
      pdfDocRef.current = await loadingTask.promise;
      const count = pdfDocRef.current.numPages;
      setPageCount(count);
      setCurrentPage(1);

      const meta = await extractMetadata(bytes);
      setMetadata(meta);
      setMetadataSanitized(false);

      setProgressStage('idle');
    } catch (err) {
      setError('Failed to load PDF. Please try another file.');
      setProgressStage('error');
      setProgressMessage('Failed to load PDF');
    }
  }, []);

  const handleClearFile = useCallback(() => {
    setPdfFile(null);
    setPdfBytes(null);
    setPageCount(0);
    setCurrentPage(1);
    setBatesConfig(DEFAULT_BATES_CONFIG);
    setRedactionBoxes([]);
    setIsRedactionMode(false);
    setMetadata(null);
    setMetadataSanitized(false);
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

  const handleSanitizeMetadata = useCallback(async () => {
    if (!pdfBytes) return;
    setMetadataSanitized(true);
    // Metadata will be applied during final processing
  }, [pdfBytes]);

  const renderPageToCanvas = useCallback(
    async (pageIndex: number, scale: number): Promise<HTMLCanvasElement> => {
      if (!pdfDocRef.current) throw new Error('PDF not loaded');
      const page = await pdfDocRef.current.getPage(pageIndex + 1);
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
    if (!pdfBytes || !pdfFile) return;

    setError(null);
    setProgressStage('processing');
    setProgressMessage('Processing PDF...');
    setProgress(0);

    try {
      let currentBytes = pdfBytes;
      const originalName = pdfFile.name.replace(/\.pdf$/i, '');

      // Apply metadata sanitization first
      if (metadataSanitized) {
        setProgressMessage('Sanitizing metadata...');
        setProgress(20);
        currentBytes = await sanitizeMetadata(currentBytes, { stripAll: true });
      }

      // Apply redactions if any
      if (redactionBoxes.length > 0) {
        setProgressMessage('Applying redactions (200 DPI flattening)...');
        setProgress(40);
        currentBytes = await applyFlattenedRedactions(currentBytes, { dpi: 200, boxes: redactionBoxes }, renderPageToCanvas);
      }

      // Apply Bates numbering
      setProgressMessage('Applying Bates numbering...');
      setProgress(70);
      const batesResult = await applyBatesNumbering(currentBytes, batesConfig);
      currentBytes = batesResult.pdfBytes;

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
      console.error('Processing error:', err);
      setError('Failed to process PDF. Please try again.');
      setProgressStage('error');
      setProgressMessage('Processing failed');
    }
  }, [pdfBytes, pdfFile, batesConfig, redactionBoxes, metadataSanitized, renderPageToCanvas]);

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
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold text-nordic-900 tracking-tight">
            LegalBates Workspace
          </h1>
          <p className="mt-3 text-lg text-nordic-600 max-w-2xl">
            Bates stamping, permanent redaction, and metadata sanitization — all client-side, zero uploads.
          </p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700" role="alert">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <FileDropzone
              onFileSelect={handleFileSelect}
              currentFile={pdfFile}
              onClear={handleClearFile}
              disabled={progressStage === 'processing' || progressStage === 'loading'}
            />

            {pdfBytes && (
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 min-w-0">
                  <PreviewViewer
                    pdfBytes={pdfBytes}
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

                <div className="w-full lg:w-80 flex flex-col gap-6">
                  <BatesConfigPanel
                    config={batesConfig}
                    onConfigChange={handleBatesConfigChange}
                    pageCount={pageCount}
                    previewText={previewText}
                  />

                  <RedactionTool
                    redactionBoxes={redactionBoxes}
                    onRedactionBoxesChange={handleRedactionBoxesChange}
                    currentPage={currentPage}
                    totalPages={pageCount}
                    pageTextContent=""
                    isRedactionMode={isRedactionMode}
                    onToggleRedactionMode={handleToggleRedactionMode}
                  />

                  <MetadataPanel
                    metadata={metadata}
                    onSanitize={handleSanitizeMetadata}
                    isSanitizing={false}
                    sanitized={metadataSanitized}
                  />

                  <div className="pt-4 border-t border-nordic-200">
                    <button
                      onClick={processPdf}
                      disabled={progressStage === 'processing' || progressStage === 'loading'}
                      className="btn-primary w-full py-3 text-lg"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      {progressStage === 'complete' ? 'Download Processed PDF' : 'Process & Download PDF'}
                    </button>
                    <p className="mt-2 text-xs text-nordic-500 text-center">
                      Output includes Bates stamps, redactions (200 DPI flattened), and sanitized metadata
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="card h-fit sticky top-24">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-nordic-900 mb-4">How It Works</h3>
                <ol className="space-y-4 text-sm text-nordic-600">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center">1</span>
                    <span>Drop a PDF (up to 50 MB)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center">2</span>
                    <span>Configure Bates numbering (prefix, position, style)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center">3</span>
                    <span>Draw redaction boxes or auto-detect PII (SSN, phone, email)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center">4</span>
                    <span>Enable metadata sanitization</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent text-white text-xs font-medium flex items-center justify-center">5</span>
                    <span>Download — all processing in your browser</span>
                  </li>
                </ol>

                <div className="mt-6 pt-6 border-t border-nordic-200">
                  <h4 className="font-medium text-nordic-900 mb-3">Workflow Presets</h4>
                  <div className="space-y-2">
                    <Link to="/bates-stamp-court-exhibits" className="btn-secondary w-full justify-start text-sm">
                      Court Exhibits
                    </Link>
                    <Link to="/discovery-production-bates-numbering" className="btn-secondary w-full justify-start text-sm">
                      Discovery Production
                    </Link>
                    <Link to="/redact-ssn-and-pii-pdf" className="btn-secondary w-full justify-start text-sm">
                      Redact SSN & PII
                    </Link>
                    <Link to="/confidential-stamp-pdf" className="btn-secondary w-full justify-start text-sm">
                      Confidential Stamp
                    </Link>
                    <Link to="/financial-document-redaction" className="btn-secondary w-full justify-start text-sm">
                      Financial Redaction
                    </Link>
                    <Link to="/hipaa-medical-records-redaction" className="btn-secondary w-full justify-start text-sm">
                      HIPAA Medical Records
                    </Link>
                    <Link to="/paralegal-exhibit-generator" className="btn-secondary w-full justify-start text-sm">
                      Paralegal Exhibit Generator
                    </Link>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-nordic-200">
                  <h4 className="font-medium text-nordic-900 mb-3">Privacy Guarantee</h4>
                  <ul className="space-y-2 text-sm text-nordic-600">
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Zero server uploads
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      No tracking or analytics
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      No account required
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Works offline after first load
                    </li>
                  </ul>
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