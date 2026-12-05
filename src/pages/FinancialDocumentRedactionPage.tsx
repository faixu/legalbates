import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'What financial data patterns does auto-detection cover?',
    answer: 'Auto-detection covers SSNs, phone numbers, and emails. For financial-specific patterns (account numbers, routing numbers, credit cards), use the custom keywords feature to add your institution\'s specific formats.',
  },
  {
    question: 'Can I redact tables and spreadsheets in PDFs?',
    answer: 'Yes. Draw redaction boxes over any area including table cells. The 200 DPI flattening burns black boxes over the exact pixel areas you select, covering text, numbers, and graphics equally.',
  },
  {
    question: 'Is metadata sanitization important for financial documents?',
    answer: 'Critical. Financial PDFs often contain author names, software versions, creation timestamps, and revision history in metadata. Always enable sanitization (enabled by default) before producing financial documents.',
  },
];

export function FinancialDocumentRedactionPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Financial Document Redaction — LegalBates',
    description: 'Redact account numbers, SSNs, PII, and sensitive financial data from PDFs. Zero-upload, 200 DPI permanent redaction with metadata sanitization.',
    url: `${SITE_URL}/financial-document-redaction`,
  };

  return (
    <>
      <SEO
        title="Financial Document Redaction — LegalBates"
        description="Redact account numbers, SSNs, PII, and sensitive financial data from PDFs. Zero-upload, 200 DPI permanent redaction with metadata sanitization."
        canonicalPath="/financial-document-redaction"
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
            Financial Document Redaction
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Permanently redact account numbers, Social Security Numbers, PII, and sensitive financial data from bank statements, tax returns, and financial reports.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Financial Redaction Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Auto-Detection</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> SSN (XXX-XX-XXXX)</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Phone Numbers</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Email Addresses</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Add: Account Numbers (custom)</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Add: Routing Numbers (custom)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Redaction Settings</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• 200 DPI permanent flattening</li>
                  <li>• Metadata sanitization: ON</li>
                  <li>• Manual box drawing for tables</li>
                  <li>• Verify output before sharing</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Common Financial Data to Redact</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-medium text-nordic-900">Bank Statements</p>
                <ul className="mt-2 text-sm text-nordic-600 space-y-1">
                  <li>• Account numbers (full &amp; partial)</li>
                  <li>• Routing numbers</li>
                  <li>• Balances (if sensitive)</li>
                  <li>• Transaction counterparties</li>
                </ul>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-medium text-nordic-900">Tax Returns</p>
                <ul className="mt-2 text-sm text-nordic-600 space-y-1">
                  <li>• SSN / EIN</li>
                  <li>• Income amounts</li>
                  <li>• Deduction details</li>
                  <li>• Preparer info</li>
                </ul>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-medium text-nordic-900">Loan Documents</p>
                <ul className="mt-2 text-sm text-nordic-600 space-y-1">
                  <li>• Loan numbers</li>
                  <li>• Interest rates</li>
                  <li>• Payment amounts</li>
                  <li>• Borrower PII</li>
                </ul>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-medium text-nordic-900">Investment Reports</p>
                <ul className="mt-2 text-sm text-nordic-600 space-y-1">
                  <li>• Account numbers</li>
                  <li>• Portfolio values</li>
                  <li>• Transaction history</li>
                  <li>• Beneficiary info</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Custom Keywords for Financial Redaction</h2>
            <p className="text-nordic-600 mb-4">
              Add these as custom keywords for your institution's specific formats:
            </p>
            <div className="flex flex-wrap gap-2">
              {['ACCT-', 'ACC-', 'ACCOUNT', 'ROUTING', 'ABA-', 'SWIFT-', 'IBAN-', 'CARD-', 'CREDIT', 'DEBIT', 'BALANCE', 'STMT-'].map((kw) => (
                <span key={kw} className="px-2 py-1 bg-nordic-100 border border-nordic-200 rounded text-xs font-mono text-accent">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Compliance Notes</h2>
            <ul className="space-y-2 text-nordic-600 text-sm">
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> <strong>GLBA:</strong> Redact nonpublic personal information before sharing</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> <strong>SOX:</strong> Protect financial reporting data in productions</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> <strong>PCI DSS:</strong> Never retain full card numbers — redact PAN</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> <strong>State Privacy:</strong> CCPA, NY SHIELD, others require PII protection</li>
            </ul>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with Financial Redaction Preset
          </Link>
        </div>
      </article>
    </>
  );
}