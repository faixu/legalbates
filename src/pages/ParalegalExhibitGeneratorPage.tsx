import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'Can I create exhibit dividers/stamp pages?',
    answer: 'LegalBates stamps existing PDF pages. For exhibit dividers, create a single-page PDF with your divider template (Exhibit A, Exhibit B, etc.), then merge it with your exhibits before Bates stamping.',
  },
  {
    question: 'How do I handle exhibit lists with this tool?',
    answer: 'Process each exhibit PDF through LegalBates with sequential Bates numbering. The resulting numbered PDFs can be referenced in your exhibit list. Use the prefix field for "EXH-A-", "EXH-B-" etc. per exhibit.',
  },
  {
    question: 'Can I batch process multiple exhibits?',
    answer: 'Upload each exhibit separately, or combine all exhibits into one PDF first. For combined PDFs, set continuous numbering. For separate PDFs, note the last number used and continue on the next exhibit.',
  },
];

export function ParalegalExhibitGeneratorPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Paralegal Exhibit Generator — LegalBates',
    description: 'Prepare trial and hearing exhibits with professional Bates numbering. Zero-upload, client-side processing with court-compliant formatting.',
    url: `${SITE_URL}/paralegal-exhibit-generator`,
  };

  return (
    <>
      <SEO
        title="Paralegal Exhibit Generator — LegalBates"
        description="Prepare trial and hearing exhibits with professional Bates numbering. Zero-upload, client-side processing with court-compliant formatting."
        canonicalPath="/paralegal-exhibit-generator"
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
            Paralegal Exhibit Generator
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Prepare trial exhibits, hearing binders, and deposition exhibits with professional Bates numbering. Court-compliant formatting with live preview.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Exhibit Preparation Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Recommended Settings</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Prefix:</span> EXH- (trial) / DEP- (deposition)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Start:</span> 1 (per exhibit set)</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Padding:</span> 4-5 digits</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Position:</span> Bottom Right</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Font:</span> 10pt Helvetica</li>
                  <li className="flex items-center gap-2"><span className="font-mono text-accent">Color:</span> Navy (#1E3A5F)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Exhibit Types</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• Trial Exhibits (Plaintiff/Defendant)</li>
                  <li>• Deposition Exhibits</li>
                  <li>• Hearing Exhibits</li>
                  <li>• Arbitration Exhibits</li>
                  <li>• Appellate Record Exhibits</li>
                  <li>• Demonstrative Exhibits</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Exhibit Workflow</h2>
            <ol className="space-y-4">
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">1</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Organize Documents</h3>
                  <p className="text-nordic-600 text-sm">Gather all exhibit PDFs. Name files consistently (Exhibit_A.pdf, Exhibit_B.pdf, etc.)</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">2</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Create Exhibit Dividers</h3>
                  <p className="text-nordic-600 text-sm">Make single-page PDFs for each exhibit tab (A, B, C...). Tools: Word, Google Docs, or any PDF creator.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">3</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Merge Divider + Exhibit</h3>
                  <p className="text-nordic-600 text-sm">Combine divider page with exhibit pages: Divider A + Exhibit A pages = single PDF per exhibit.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">4</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Bates Stamp Each Exhibit</h3>
                  <p className="text-nordic-600 text-sm">Upload each merged exhibit PDF. Use prefix EXH-A-, EXH-B-, etc. Start at 1 for each.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">5</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Build Exhibit List</h3>
                  <p className="text-nordic-600 text-sm">Create master list with exhibit letter, description, Bates range, and page counts.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-white text-sm font-medium flex items-center justify-center">6</span>
                <div>
                  <h3 className="font-medium text-nordic-900">Assemble Binder</h3>
                  <p className="text-nordic-600 text-sm">Print or compile digital binder. Verify all Bates numbers match exhibit list.</p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Prefix Conventions by Exhibit Type</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-nordic-200">
                    <th className="text-left p-3 font-medium text-nordic-700">Exhibit Type</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Prefix Format</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nordic-100">
                  <tr>
                    <td className="p-3 text-nordic-900">Plaintiff Trial</td>
                    <td className="p-3 font-mono text-accent">PX- / P-</td>
                    <td className="p-3 font-mono text-accent">PX-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Defendant Trial</td>
                    <td className="p-3 font-mono text-accent">DX- / D-</td>
                    <td className="p-3 font-mono text-accent">DX-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Deposition</td>
                    <td className="p-3 font-mono text-accent">DEP- / DE-</td>
                    <td className="p-3 font-mono text-accent">DEP-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Hearing</td>
                    <td className="p-3 font-mono text-accent">HEX- / H-</td>
                    <td className="p-3 font-mono text-accent">HEX-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Arbitration</td>
                    <td className="p-3 font-mono text-accent">ARB- / A-</td>
                    <td className="p-3 font-mono text-accent">ARB-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Appellate</td>
                    <td className="p-3 font-mono text-accent">APP- / RA-</td>
                    <td className="p-3 font-mono text-accent">APP-0001</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900">Demonstrative</td>
                    <td className="p-3 font-mono text-accent">DEM- / DM-</td>
                    <td className="p-3 font-mono text-accent">DEM-0001</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Exhibit List Template</h2>
            <p className="text-nordic-600 mb-4">Use this structure for your exhibit list:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-nordic-200">
                <thead className="bg-nordic-50">
                  <tr className="border-b border-nordic-200">
                    <th className="text-left p-3 font-medium text-nordic-700">Exh.</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Description</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Bates Range</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Pages</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Date</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nordic-100">
                  <tr>
                    <td className="p-3 font-mono text-accent">A</td>
                    <td className="p-3 text-nordic-900">Contract Agreement</td>
                    <td className="p-3 font-mono text-accent">PX-0001 – PX-0012</td>
                    <td className="p-3 text-nordic-600">12</td>
                    <td className="p-3 text-nordic-600">01/15/2024</td>
                    <td className="p-3 text-green-600">Admitted</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-accent">B</td>
                    <td className="p-3 text-nordic-900">Email Correspondence</td>
                    <td className="p-3 font-mono text-accent">PX-0013 – PX-0045</td>
                    <td className="p-3 text-nordic-600">33</td>
                    <td className="p-3 text-nordic-600">02/20/2024</td>
                    <td className="p-3 text-green-600">Admitted</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-mono text-accent">C</td>
                    <td className="p-3 text-nordic-900">Bank Statements</td>
                    <td className="p-3 font-mono text-accent">PX-0046 – PX-0120</td>
                    <td className="p-3 text-nordic-600">75</td>
                    <td className="p-3 text-nordic-600">03/10/2024</td>
                    <td className="p-3 text-yellow-600">Pending</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with Exhibit Preset
          </Link>
        </div>
      </article>
    </>
  );
}