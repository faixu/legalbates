import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'How do I handle large production sets?',
    answer: 'For productions over 50 MB, split the PDF into smaller chunks. LegalBates processes each chunk sequentially. You can maintain continuous numbering by setting the start number on each subsequent chunk.',
  },
  {
    question: 'Can I add confidentiality designations?',
    answer: 'Yes. Use the prefix field for designations like "CONF-" or "PROT-" combined with your Bates prefix. For example: "CONF-EXH-" produces "CONF-EXH-00001".',
  },
  {
    question: 'What about native file productions?',
    answer: 'This tool works with PDFs only. For native files, convert to PDF first, then apply Bates numbering. Always produce both native and PDF versions per your production agreement.',
  },
];

export function DiscoveryProductionBatesNumberingPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Discovery Production Bates Numbering — LegalBates',
    description: 'Bates numbering for discovery productions with confidentiality designations. Zero-upload, client-side processing.',
    url: `${SITE_URL}/discovery-production-bates-numbering`,
  };

  return (
    <>
      <SEO
        title="Discovery Production Bates Numbering — LegalBates"
        description="Bates numbering for discovery productions with confidentiality designations. Zero-upload, client-side processing with live preview."
        canonicalPath="/discovery-production-bates-numbering"
        structuredData={structuredData}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(generateFAQStructuredData(FAQ_DATA)) }}
      />

      <article className="max-w-4xl mx-auto animate-fade-in">
        <header className="mb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-nordic-500 hover:text-nordic-700 text-sm mb-6">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Workspace
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold text-nordic-900 tracking-tight">
            Discovery Production Bates Numbering
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Apply consistent Bates numbering across discovery productions. Add confidentiality prefixes, handle large document sets, and maintain numbering continuity.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Discovery Production Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Recommended Settings</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Prefix:</span> PROD- (or CONF-PROD-)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Start:</span> 1 (or continuing from prior)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Padding:</span> 6 digits (000001)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Position:</span> Bottom Right</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Font:</span> 9pt Helvetica</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Color:</span> Dark Gray (#334155)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Production Best Practices</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• Use 6-digit padding for large productions</li>
                  <li>• Maintain continuous numbering across volumes</li>
                  <li>• Add confidentiality prefix if designated</li>
                  <li>• Keep a production log with number ranges</li>
                  <li>• Verify OCR text layer remains intact</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Handling Large Productions</h2>
            <div className="space-y-4 text-nordic-600">
              <p>For productions exceeding the 50 MB limit:</p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>Split the PDF into logical chunks (by custodian, date range, or document type)</li>
                <li>Process the first chunk with start number 1 (or your agreed starting number)</li>
                <li>Note the last Bates number used in that chunk</li>
                <li>Process the next chunk starting at the next sequential number</li>
                <li>Repeat until all chunks are processed</li>
                <li>Combine the Bates-stamped chunks for final production</li>
              </ol>
              <p className="text-sm text-nordic-500">
                Tip: Use a PDF splitter tool first, then process each part through LegalBates with continuous numbering.
              </p>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Confidentiality Designations</h2>
            <div className="space-y-4 text-nordic-600">
              <p>Common prefix patterns for protective orders:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                  <p className="font-mono text-accent">CONF-PROD-</p>
                  <p className="text-sm text-nordic-600 mt-1">Standard confidential</p>
                </div>
                <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                  <p className="font-mono text-accent">HIGHLY-CONF-PROD-</p>
                  <p className="text-sm text-nordic-600 mt-1">Highly confidential</p>
                </div>
                <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                  <p className="font-mono text-accent">ATT-EYES-PROD-</p>
                  <p className="text-sm text-nordic-600 mt-1">Attorneys' eyes only</p>
                </div>
                <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                  <p className="font-mono text-accent">PROT-PROD-</p>
                  <p className="text-sm text-nordic-600 mt-1">Protected per order</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with Discovery Preset
          </Link>
        </div>
      </article>
    </>
  );
}