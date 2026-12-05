import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'How does auto-detection find SSNs and PII?',
    answer: 'LegalBates uses regex pattern matching to scan the PDF text layer for common formats: SSN (XXX-XX-XXXX), phone numbers (US formats), and email addresses. You can also add custom keywords for case-specific terms.',
  },
  {
    question: 'Is the redaction truly permanent?',
    answer: 'Yes. Redactions are applied by rasterizing each page at 200 DPI, drawing opaque black boxes over the detected areas, and rebuilding the PDF. The original text underneath is permanently destroyed and cannot be recovered.',
  },
  {
    question: 'Can I review auto-detected PII before redacting?',
    answer: 'Yes. The tool shows all detected PII on each page with counts. You can review the findings before applying redactions, and you can also manually draw additional redaction boxes.',
  },
];

export function RedactSsnAndPiiPdfPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Redact SSN and PII from PDF — LegalBates',
    description: 'Automatically detect and permanently redact SSNs, phone numbers, emails, and custom keywords from PDFs. Zero-upload, 200 DPI flattened redaction.',
    url: `${SITE_URL}/redact-ssn-and-pii-pdf`,
  };

  return (
    <>
      <SEO
        title="Redact SSN and PII from PDF — LegalBates"
        description="Automatically detect and permanently redact SSNs, phone numbers, emails, and custom keywords from PDFs. Zero-upload, 200 DPI flattened redaction."
        canonicalPath="/redact-ssn-and-pii-pdf"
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
            Redact SSN & PII from PDF
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Automatically detect and permanently redact sensitive personal information including Social Security Numbers, phone numbers, email addresses, and custom keywords.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">PII Redaction Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Auto-Detection Enabled</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Social Security Numbers (XXX-XX-XXXX)</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Phone Numbers (US formats)</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Email Addresses</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Custom Keywords (add your own)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Redaction Method</h3>
                <ul className="space-y-2 text-nordic-600 text-sm">
                  <li>• 200 DPI rasterization + opaque black boxes</li>
                  <li>• Underlying text permanently destroyed</li>
                  <li>• Cannot be recovered by any means</li>
                  <li>• Metadata sanitization enabled by default</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Supported PII Patterns</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-nordic-200">
                    <th className="text-left p-3 font-medium text-nordic-700">PII Type</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Pattern Examples</th>
                    <th className="text-left p-3 font-medium text-nordic-700">Regex Pattern</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nordic-100">
                  <tr>
                    <td className="p-3 text-nordic-900 font-medium">SSN</td>
                    <td className="p-3 font-mono text-accent">123-45-6789, 123 45 6789, 123456789</td>
                    <td className="p-3 font-mono text-xs text-nordic-500">\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900 font-medium">Phone (US)</td>
                    <td className="p-3 font-mono text-accent">(555) 123-4567, 555-123-4567, 555.123.4567, +1 555 123 4567</td>
                    <td className="p-3 font-mono text-xs text-nordic-500">\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b</td>
                  </tr>
                  <tr>
                    <td className="p-3 text-nordic-900 font-medium">Email</td>
                    <td className="p-3 font-mono text-accent">user@domain.com, name.last@sub.domain.org</td>
                    <td className="p-3 font-mono text-xs text-nordic-500">{"\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Custom Keywords</h2>
            <p className="text-nordic-600 mb-4">
              Add case-specific terms that auto-detection will find and flag for redaction:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-mono text-accent">Client Names</p>
                <p className="text-sm text-nordic-600 mt-1">"John Smith", "Jane Doe"</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-mono text-accent">Case Numbers</p>
                <p className="text-sm text-nordic-600 mt-1">"CV-2024-001234"</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-mono text-accent">Account Numbers</p>
                <p className="text-sm text-nordic-600 mt-1">"ACCT-987654321"</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <p className="font-mono text-accent">Medical Record Numbers</p>
                <p className="text-sm text-nordic-600 mt-1">"MRN-555123456"</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Verification Checklist</h2>
            <p className="text-nordic-600 mb-4">After redaction, always verify:</p>
            <ul className="space-y-2 text-nordic-600">
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Open output PDF and search for redacted terms (should find zero results)</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Try copying text from redacted areas (should be empty/garbled)</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Check document properties for metadata (should be sanitized)</li>
              <li className="flex items-start gap-2"><svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Verify visual appearance — black boxes fully cover sensitive content</li>
            </ul>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with PII Redaction Preset
          </Link>
        </div>
      </article>
    </>
  );
}