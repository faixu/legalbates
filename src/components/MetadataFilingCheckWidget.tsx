import React, { useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  Download,
  FileSearch,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import {
  generateSampleDraftBriefPdf,
  inspectMetadataAndFilingCheck,
  type MetadataFilingCheckReport,
} from '../utils/seoSamplePdfs';
import {
  exportSanitizedMetadataOnlyPdf,
  verifySearchableTextInPdfBytes,
} from '../utils/pdfEngine';

interface MetadataFilingCheckWidgetProps {
  onLoadSampleDraftBrief?: (bytes: Uint8Array, fileName: string) => Promise<void> | void;
}

function triggerPdfDownload(bytes: Uint8Array, fileName: string) {
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const MetadataFilingCheckWidget: React.FC<MetadataFilingCheckWidgetProps> = ({
  onLoadSampleDraftBrief,
}) => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [demoReport, setDemoReport] = useState<{
    pre: MetadataFilingCheckReport;
    post: MetadataFilingCheckReport;
  } | null>(null);

  const handleLoadInWorkspace = async () => {
    setIsRunning(true);
    try {
      const bytes = await generateSampleDraftBriefPdf();
      if (onLoadSampleDraftBrief) {
        await onLoadSampleDraftBrief(bytes, 'Smith-Summary-Judgment-Draft-v4.pdf');
      } else {
        document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleDownloadSampleBrief = async () => {
    setIsRunning(true);
    try {
      const bytes = await generateSampleDraftBriefPdf();
      triggerPdfDownload(bytes, 'Smith-Summary-Judgment-Draft-v4.pdf');
    } finally {
      setIsRunning(false);
    }
  };

  const handleRunLiveFilingCheckDemo = async () => {
    setIsRunning(true);
    try {
      const rawBytes = await generateSampleDraftBriefPdf();
      const rawText = await verifySearchableTextInPdfBytes(rawBytes);
      const pre = await inspectMetadataAndFilingCheck(rawBytes, rawText.totalChars);

      const cleanedBytes = await exportSanitizedMetadataOnlyPdf(rawBytes, {
        stripDocumentInfo: true,
        stripXmp: true,
        stripAnnotations: false,
        stripAttachments: true,
      });
      const cleanedText = await verifySearchableTextInPdfBytes(cleanedBytes);
      const post = await inspectMetadataAndFilingCheck(cleanedBytes, cleanedText.totalChars);
      setDemoReport({ pre, post });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <section
      data-testid="metadata-filing-check-widget"
      aria-label="Sample Draft Brief, Cleanup Scope Breakdown, and Post-Export Filing Check"
      className="space-y-6"
    >
      {/* 1. Sample Draft Brief Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Pre-Filing Sample Brief · Document Info + XMP + 3 Bookmarks
            </p>
            <h2 className="text-xl font-bold text-[#0F172A] mt-1">
              Test with Our Sample Draft Brief Before E-Filing
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed max-w-2xl">
              Load <code className="font-mono text-[#0F172A]">Smith-Summary-Judgment-Draft-v4.pdf</code>{' '}
              — containing a confidential internal draft <code className="font-mono">/Title</code>,
              associate email <code className="font-mono">/Author</code>, Adobe XMP{' '}
              <code className="font-mono">/Metadata</code> packet, 1 sticky review note, and 3
              clickable CM/ECF bookmarks (<code className="font-mono">/Outlines</code>).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isRunning}
              onClick={handleDownloadSampleBrief}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-900 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>Download Sample Brief</span>
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={handleRunLiveFilingCheckDemo}
              data-testid="run-metadata-filing-check-demo-btn"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-300 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{isRunning ? 'Verifying…' : 'Verify Quick Cleanup & Bookmarks'}</span>
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={handleLoadInWorkspace}
              data-testid="load-sample-draft-brief-btn"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Sample Brief in Stripper</span>
            </button>
          </div>
        </div>

        {/* Live Pre/Post Verification Output when clicked */}
        {demoReport && (
          <div
            data-testid="metadata-filing-check-demo-results"
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="p-4 rounded-xl bg-red-50/50 border border-red-200 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-red-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Before Cleanup (Sample Draft Properties)</span>
              </div>
              <ul className="text-xs font-mono text-[#0F172A] space-y-1">
                <li>/Title: &quot;INTERNAL DRAFT v4 - Smith Summary Judgment...&quot;</li>
                <li>/Author: &quot;k.henderson@mercerlaw.internal&quot;</li>
                <li>Catalog XMP /Metadata: {demoReport.pre.xmpCleared ? 'None' : 'Embedded XML Present'}</li>
                <li>Sticky Notes (/Annots): {demoReport.pre.remainingAnnotations} partner review note</li>
                <li>Bookmarks (/Outlines): {demoReport.pre.outlineBookmarkCount} sections</li>
                <li>Searchable Text: {demoReport.pre.searchableCharCount} chars</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Post-Export Filing Check (Verified Live)</span>
              </div>
              <ul className="text-xs font-mono text-[#0F172A] space-y-1">
                <li>
                  Document Info (/Title, /Author, dates):{' '}
                  <strong className="text-emerald-800">
                    {demoReport.post.allQuickCleanupCleared ? 'CLEARED CLEAN' : 'CHECK'}
                  </strong>
                </li>
                <li>
                  Catalog XMP /Metadata &amp; /PieceInfo:{' '}
                  <strong className="text-emerald-800">
                    {demoReport.post.xmpCleared ? 'DELETED' : 'PRESENT'}
                  </strong>
                </li>
                <li>
                  Bookmarks (/Outlines):{' '}
                  <strong className="text-emerald-800">
                    {demoReport.post.outlineBookmarkCount} / {demoReport.pre.outlineBookmarkCount} SURVIVED
                  </strong>
                </li>
                <li>
                  Searchable Vector Text:{' '}
                  <strong className="text-emerald-800">
                    {demoReport.post.searchableCharCount} chars ({demoReport.post.searchableTextSurvived ? 'PRESERVED' : 'LOST'})
                  </strong>
                </li>
                <li>
                  Deep Inspection Flag (/Annots remaining): {demoReport.post.remainingAnnotations} note
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* 2. Quick Cleanup vs. Deeper Inspection Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl bg-[#F9F9F8] border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>Cleared Automatically in Quick Cleanup</span>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Standard PDF metadata remover sanitization wipes hidden property keys from the
              document tree while keeping layout, links, bookmarks, and text untouched:
            </p>
            <ul className="space-y-1.5 text-xs text-[#0F172A]">
              <li>
                <strong className="font-mono">/Info Dictionary:</strong> <code className="font-mono">/Title</code> (internal draft names),{' '}
                <code className="font-mono">/Author</code>, <code className="font-mono">/Subject</code>,{' '}
                <code className="font-mono">/Keywords</code>, <code className="font-mono">/Creator</code>,{' '}
                <code className="font-mono">/Producer</code>, and exact creation/modification dates.
              </li>
              <li>
                <strong className="font-mono">Catalog /Metadata (XMP XML):</strong> Deletes the full Adobe XMP RDF packet (<code className="font-mono">dc:title</code>, <code className="font-mono">dc:creator</code>, <code className="font-mono">xmp:CreatorTool</code>).
              </li>
              <li>
                <strong className="font-mono">Catalog /PieceInfo:</strong> Removes proprietary Word, InDesign, or Acrobat editing state payloads.
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[#F9F9F8] border border-amber-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>Requires Deeper Inspection Before Filing</span>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Metadata cleanup does not delete content stored inside visible page objects or file
              attachments. Check these four items separately:
            </p>
            <ul className="space-y-1.5 text-xs text-[#0F172A]">
              <li>
                <strong>Page Review Comments (/Annots):</strong> Sticky notes &amp; partner markup require enabling the <em>Hidden Annotations &amp; Comments</em> checkbox before export.
              </li>
              <li>
                <strong>Embedded File Payloads (/EmbeddedFiles):</strong> Underlying Excel sheets or drafts require keeping <em>Embedded File Attachments</em> checked.
              </li>
              <li>
                <strong>Visible Page Headers / Draft Watermarks:</strong> Text drawn onto the page canvas itself must be removed with permanent burn-in redaction (<code className="font-mono">/redact-pdf</code>).
              </li>
              <li>
                <strong>Camera Photo EXIF / GPS:</strong> Photos inside exhibits should be cleaned first via <code className="font-mono">/evidence-photo-prep</code>.
              </li>
            </ul>
          </div>
        </div>

        {/* 3. Court Filing Preservation Guarantee Bar */}
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <BookmarkCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#1E40AF]">
                Automated Post-Export Filing Check Built into Workspace
              </div>
              <p className="text-xs text-[#0F172A] mt-0.5 leading-relaxed">
                Every sanitized export automatically runs a local filing check confirming Document
                Info and XMP metadata are cleared while clickable{' '}
                <strong>CM/ECF bookmarks (/Outlines)</strong> and{' '}
                <strong>searchable vector text</strong> survive intact.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
