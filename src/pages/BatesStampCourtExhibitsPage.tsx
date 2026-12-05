import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'What Bates format do courts typically require?',
    answer: 'Most courts require a prefix (like "EXH-" or "DEF-"), 4-6 digit zero-padded numbers, placed in the bottom-right corner. Always check your local court rules for specific requirements.',
  },
  {
    question: 'Can I stamp multiple exhibits at once?',
    answer: 'Yes. Upload a combined PDF with all exhibits, set your starting number, and LegalBates will apply sequential Bates numbers to every page. Each exhibit page gets a unique number.',
  },
  {
    question: 'Is the output PDF court-acceptable?',
    answer: 'LegalBates produces standards-compliant PDFs with permanent Bates stamps. However, always verify the output meets your specific court\'s formatting requirements before filing.',
  },
];

export function BatesStampCourtExhibitsPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Bates Stamp Court Exhibits — LegalBates',
    description: 'Prepare court exhibits with professional Bates numbering. Zero-upload, client-side processing with live preview.',
    url: `${SITE_URL}/bates-stamp-court-exhibits`,
  };

  return (
    <>
      <SEO
        title="Bates Stamp Court Exhibits — LegalBates"
        description="Prepare court exhibits with professional Bates numbering. Zero-upload, client-side processing with live preview and court-compliant formatting."
        canonicalPath="/bates-stamp-court-exhibits"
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
            Bates Stamp Court Exhibits
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Apply professional Bates numbering to court exhibits with live preview. Configure prefix, position, and formatting to match court requirements.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Court Exhibit Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Recommended Settings</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Prefix:</span> EXH- (or per court rules)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Start:</span> 1</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Padding:</span> 5 digits (00001)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Position:</span> Bottom Right</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Font:</span> 10pt Helvetica</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Color:</span> Navy (#1E3A5F)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Court Compliance Tips</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• Check local court rules for prefix requirements</li>
                  <li>• Some courts require "P-" for plaintiff, "D-" for defendant</li>
                  <li>• Federal courts often prefer 6-digit padding</li>
                  <li>• Keep stamps within 1-inch margins</li>
                  <li>• Verify stamp doesn't obscure content</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Workflow</h2>
            <ol className="space-y-4">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">1</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Combine Exhibits</h3>
                  <p className="text-nordic-600 text-sm">Merge all exhibit PDFs into a single document before uploading.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">2</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Configure Bates</h3>
                  <p className="text-nordic-600 text-sm">Set prefix per court rules, starting number, and position.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">3</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Preview & Verify</h3>
                  <p className="text-nordic-600 text-sm">Check live preview on each page for placement and readability.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">4</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Download & File</h3>
                  <p className="text-nordic-600 text-sm">Process and download the Bates-stamped PDF for court filing.</p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Common Court Prefix Conventions</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-nordic-200">
                    <th className="text-left p-3 font-medium text-nordic-700">Court Type</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Typical Prefix</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nordic-100">
                  <tr>
                    <td className="p-3 text-nordic-900">Federal District</td>
                    <td className="p-3 font-mono text-accent">EXH-</td>
                    <td className="p-3 text-nordic-600">6-digit padding common</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">State Trial</td>
                    <td className="p-3 font-mono text-accent">EX- / EXH-</td>
                    <td className="p-3 text-nordic-600">Varies by state</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Plaintiff Exhibits</td>
                    <td className="p-3 font-mono text-accent">P- / PX-</td>
                    <td className="p-3 text-nordic-600">Some courts require</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Defendant Exhibits</td>
                    <td className="p-3 font-mono text-accent">D- / DX-</td>
                    <td className="p-3 text-nordic-600">Some courts require</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Deposition Exhibits</td>
                    <td className="p-3 font-mono text-accent">DEP-</td>
                    <td className="p-3 text-nordic-600">Often separate series</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-nordic-500">
              Always verify with your local court rules. This table shows common conventions only.
            </p>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with Court Exhibit Preset
          </Link>
        </div>
      </article>
    </>
  );
}