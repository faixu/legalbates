import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'What\'s the difference between a confidential stamp and Bates numbering?',
    answer: 'A confidential stamp is a visual overlay (like "CONFIDENTIAL" or "PRIVILEGED") applied to every page, while Bates numbering adds unique sequential identifiers. You can use both together — apply a confidential stamp via the prefix/suffix fields, then add Bates numbering.',
  },
  {
    question: 'Can I use custom confidential text?',
    answer: 'Yes. Use the prefix field for your designation (e.g., "CONFIDENTIAL - "), set suffix to empty, and position to "center" or "bottom-center" for a prominent stamp. Adjust font size and color as needed.',
  },
];

export function ConfidentialStampPdfPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Confidential Stamp PDF — LegalBates',
    description: 'Add confidential, privileged, or protective order stamps to PDFs. Zero-upload, client-side processing with live preview.',
    url: `${SITE_URL}/confidential-stamp-pdf`,
  };

  return (
    <>
      <SEO
        title="Confidential Stamp PDF — LegalBates"
        description="Add confidential, privileged, or protective order stamps to PDFs. Zero-upload, client-side processing with live preview."
        canonicalPath="/confidential-stamp-pdf"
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
            Confidential Stamp PDF
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Apply "CONFIDENTIAL", "PRIVILEGED", "ATTORNEYS' EYES ONLY", or custom protective order stamps to every page of your PDF.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Confidential Stamp Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Recommended Settings</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Prefix:</span> CONFIDENTIAL</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Suffix:</span> (empty)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Position:</span> Bottom Center</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Font Size:</span> 14-18pt</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Color:</span> Red (#DC2626)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Common Variants</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• CONFIDENTIAL</li>
                  <li>• PRIVILEGED &amp; CONFIDENTIAL</li>
                  <li>• ATTORNEYS' EYES ONLY</li>
                  <li>• HIGHLY CONFIDENTIAL</li>
                  <li>• PROTECTED PER [ORDER NAME]</li>
                  <li>• CUSTOM: Your protective order language</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Stamp Positioning Guide</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg text-center">
                <p className="font-mono text-accent">Bottom Center</p>
                <p className="text-sm text-nordic-600 mt-1">Standard for "CONFIDENTIAL"</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg text-center">
                <p className="font-mono text-accent">Top Center</p>
                <p className="text-sm text-nordic-600 mt-1">High visibility, header-like</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg text-center">
                <p className="font-mono text-accent">Center (Diagonal)</p>
                <p className="text-sm text-nordic-600 mt-1">Watermark style — use rotation*</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-nordic-500">
              * Diagonal watermark requires additional rotation — use Bates position + custom prefix for standard placement.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Protective Order Compliance</h2>
            <p className="text-nordic-600 mb-4">
              Many protective orders require specific language on every produced page:
            </p>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">Example Order Language:</p>
                <p className="font-mono text-accent text-sm mt-1">"CONFIDENTIAL — SUBJECT TO PROTECTIVE ORDER CASE NO. 2:24-cv-01234"</p>
              </div>
              <p className="text-nordic-600">
                Use the prefix field for the full required text. Adjust font size (8-10pt) to fit within margins.
              </p>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Combining with Bates Numbering</h2>
            <p className="text-nordic-600 mb-4">
              For productions requiring both confidentiality designations and Bates numbers:
            </p>
            <ol className="list-decimal list-inside space-y-2 ml-4 text-nordic-600">
              <li>Set prefix: "CONF-PROD-" (confidentiality + production prefix)</li>
              <li>Set start number and padding per production agreement</li>
              <li>Position: Bottom Right (standard Bates position)</li>
              <li>Process — each page gets "CONF-PROD-000001" etc.</li>
            </ol>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with Confidential Stamp Preset
          </Link>
        </div>
      </article>
    </>
  );
}