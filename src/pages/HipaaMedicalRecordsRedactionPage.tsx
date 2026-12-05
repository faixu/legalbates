import React from 'react';
import { Link } from 'react-router-dom';
import { SEO, generateFAQStructuredData } from '../components/SEO';

const FAQ_DATA = [
  {
    question: 'What PHI patterns does auto-detection cover?',
    answer: 'Auto-detection covers SSNs, phone numbers, and emails. For medical-specific PHI (MRNs, dates of birth, insurance IDs, NPI numbers), use custom keywords. HIPAA defines 18 PHI identifiers — add your facility\'s specific formats.',
  },
  {
    question: 'Is 200 DPI redaction sufficient for HIPAA?',
    answer: 'Yes. HIPAA requires PHI to be "rendered unusable, unreadable, or indecipherable." 200 DPI rasterization with opaque black boxes destroys the underlying text layer permanently, meeting the destruction standard.',
  },
  {
    question: 'Should I redact metadata for medical records?',
    answer: 'Absolutely. Medical PDFs often contain patient names, provider names, facility info, and timestamps in metadata. Metadata sanitization is enabled by default and must remain on for HIPAA compliance.',
  },
];

export function HipaaMedicalRecordsRedactionPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'HIPAA Medical Records Redaction — LegalBates',
    description: 'Redact PHI from medical records per HIPAA requirements. Auto-detect SSNs, MRNs, DOBs, and custom identifiers. Zero-upload, 200 DPI permanent redaction.',
    url: `${SITE_URL}/hipaa-medical-records-redaction`,
  };

  return (
    <>
      <SEO
        title="HIPAA Medical Records Redaction — LegalBates"
        description="Redact PHI from medical records per HIPAA requirements. Auto-detect SSNs, MRNs, DOBs, and custom identifiers. Zero-upload, 200 DPI permanent redaction."
        canonicalPath="/hipaa-medical-records-redaction"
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
            HIPAA Medical Records Redaction
          </h1>
          <p className="mt-4 text-lg text-nordic-600 max-w-2xl">
            Permanently redact Protected Health Information (PHI) from medical records. HIPAA-compliant 200 DPI flattening with auto-detection for 18 PHI identifiers.
          </p>
        </header>

        <section className="card overflow-hidden mb-8 border-l-4 border-red-500">
          <div className="p-8 bg-red-50">
            <h2 className="text-xl font-semibold text-red-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              HIPAA Compliance Notice
            </h2>
            <p className="text-red-800 text-sm">
              This tool implements technical safeguards for PHI redaction. However, HIPAA compliance requires organizational policies, workforce training, and proper verification procedures.
              Always verify redaction output and consult your privacy officer. This is not legal advice.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Medical Records Preset</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Auto-Detection (Enabled by Default)</h3>
                <ul className="space-y-2 text-nordic-600">
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> SSN (XXX-XX-XXXX)</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Phone Numbers</li>
                  <li className="flex items-center gap-2"><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Email Addresses</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-nordic-900 mb-3">Add as Custom Keywords (HIPAA 18 Identifiers)</h3>
                <ul className="space-y-1 text-nordic-600 text-sm">
                  <li>• Medical Record Numbers (MRN-)</li>
                  <li>• Dates of Birth (DOB: / Date of Birth)</li>
                  <li>• Insurance IDs / Member IDs</li>
                  <li>• NPI Numbers (Provider)</li>
                  <li>• Device Identifiers</li>
                  <li>• Biometric Identifiers</li>
                  <li>• Full Face Photos</li>
                  <li>• Geographic &lt; State</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">HIPAA 18 PHI Identifiers</h2>
            <p className="text-nordic-600 mb-4 text-sm">
              The following must be redacted for HIPAA Safe Harbor de-identification:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">1. Names</p>
                <p className="font-mono text-accent text-xs mt-1">Add as custom keywords</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">2. Geographic &lt; State</p>
                <p className="font-mono text-accent text-xs mt-1">City, ZIP, County</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">3. Dates (except year)</p>
                <p className="font-mono text-accent text-xs mt-1">DOB, Admission, Discharge</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">4. Phone Numbers</p>
                <p className="font-mono text-accent text-xs mt-1">Auto-detected</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">5. Fax Numbers</p>
                <p className="font-mono text-accent text-xs mt-1">Add as custom</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">6. Email Addresses</p>
                <p className="font-mono text-accent text-xs mt-1">Auto-detected</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">7. SSN</p>
                <p className="font-mono text-accent text-xs mt-1">Auto-detected</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">8. Medical Record #</p>
                <p className="font-mono text-accent text-xs mt-1">Add: MRN-, MR#</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">9. Health Plan #</p>
                <p className="font-mono text-accent text-xs mt-1">Add: Member ID, Policy</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">10. Account Numbers</p>
                <p className="font-mono text-accent text-xs mt-1">Add: ACCT-, Account</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">11. Certificate/License #</p>
                <p className="font-mono text-accent text-xs mt-1">Add: License, Cert</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">12. Vehicle Identifiers</p>
                <p className="font-mono text-accent text-xs mt-1">VIN, License Plate</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">13. Device Identifiers</p>
                <p className="font-mono text-accent text-xs mt-1">Serial Numbers</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">14. Web URLs</p>
                <p className="font-mono text-accent text-xs mt-1">Add as custom</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">15. IP Addresses</p>
                <p className="font-mono text-accent text-xs mt-1">Add as custom</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">16. Biometric IDs</p>
                <p className="font-mono text-accent text-xs mt-1">Fingerprint, Retina</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">17. Full Face Photos</p>
                <p className="font-mono text-accent text-xs mt-1">Manual redaction boxes</p>
              </div>
              <div className="p-3 bg-nordic-50 border border-nordic-200 rounded">
                <p className="font-medium text-nordic-900">18. Any Unique Code</p>
                <p className="font-mono text-accent text-xs mt-1">Facility-specific</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Verification Protocol</h2>
            <p className="text-nordic-600 mb-4">After redaction, verify per your facility policy:</p>
            <ol className="list-decimal list-inside space-y-2 ml-4 text-nordic-600">
              <li>Search output PDF for all 18 identifier types (zero results expected)</li>
              <li>Attempt text selection in redacted areas (should be empty)</li>
              <li>Check document properties — metadata must be sanitized</li>
              <li>Visual inspection — black boxes fully cover PHI</li>
              <li>Document the redaction in your facility's PHI disclosure log</li>
            </ol>
          </div>
        </section>

        <div className="text-center">
          <Link to="/" className="btn-primary inline-flex">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
            </svg>
            Open Workspace with HIPAA Redaction Preset
          </Link>
        </div>
      </article>
    </>
  );
}