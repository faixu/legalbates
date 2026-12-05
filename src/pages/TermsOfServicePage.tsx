import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';

export function TermsOfServicePage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';
  const lastUpdated = 'December 5, 2026';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Terms of Service — LegalBates',
    description: 'LegalBates terms of service. Free to use, no warranty, no liability. All processing is client-side.',
    url: `${SITE_URL}/terms-of-service`,
  };

  return (
    <>
      <SEO
        title="Terms of Service — LegalBates"
        description="LegalBates terms of service. Free to use, no warranty, no liability. All processing is client-side."
        canonicalPath="/terms-of-service"
        structuredData={structuredData}
      />

      <article className="max-w-3xl mx-auto animate-fade-in">
        <header className="mb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-nordic-500 hover:text-nordic-700 text-sm mb-6">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to LegalBates
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold text-nordic-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-4 text-lg text-nordic-600">
            Last updated: {lastUpdated}
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Acceptance of Terms</h2>
            <p className="text-nordic-600 mb-4">
              By using LegalBates (<strong>the "Service"</strong>), you agree to these Terms of Service.
              If you do not agree, do not use the Service.
            </p>
            <p className="text-nordic-600">
              LegalBates is a free, client-side PDF utility for legal professionals.
              It is provided "as is" without warranty of any kind.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Description of Service</h2>
            <p className="text-nordic-600 mb-4">
              LegalBates provides the following functionality, all running in your browser:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-nordic-600">
              <li>Bates numbering (sequential page stamping)</li>
              <li>Permanent redaction (200 DPI flattening)</li>
              <li>PDF metadata sanitization</li>
              <li>PII auto-detection (SSN, phone, email, custom keywords)</li>
            </ul>
            <p className="mt-4 text-nordic-600">
              The Service is a static web application. There is no backend, no database, no API,
              and no server-side processing. All computation occurs in your browser's memory.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8 border-l-4 border-amber-500">
          <div className="p-8 bg-amber-50">
            <h2 className="text-xl font-semibold text-amber-900 mb-3 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Not Legal Advice
            </h2>
            <p className="text-amber-800 mb-3">
              <strong>LegalBates is a software tool, not a law firm.</strong> It does not provide legal advice,
              legal opinions, or legal representations.
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-amber-800">
              <li>Output PDFs must be verified by you before use in any legal proceeding</li>
              <li>Court formatting requirements vary — confirm compliance with local rules</li>
              <li>Redaction effectiveness must be verified — test the output</li>
              <li>Consult qualified legal counsel for legal matters</li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">No Warranty</h2>
            <p className="text-nordic-600 mb-4">
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND,
              EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-nordic-600">
              <li>Implied warranties of merchantability</li>
              <li>Fitness for a particular purpose</li>
              <li>Non-infringement</li>
              <li>Accuracy, reliability, or correctness of output</li>
              <li>Uninterrupted or error-free operation</li>
              <li>Compatibility with any court, agency, or system</li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Limitation of Liability</h2>
            <p className="text-nordic-600 mb-4">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL THE CREATORS, CONTRIBUTORS,
              OR DISTRIBUTORS OF LEGALBATES BE LIABLE FOR ANY:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-nordic-600">
              <li>Direct, indirect, incidental, special, or consequential damages</li>
              <li>Loss of data, profits, or business opportunities</li>
              <li>Court sanctions, filing rejections, or adverse legal outcomes</li>
              <li>Security breaches or data exposure (though the architecture minimizes this risk)</li>
              <li>Any damages arising from use or inability to use the Service</li>
            </ul>
            <p className="mt-4 text-nordic-600">
              Your sole remedy for dissatisfaction is to stop using the Service.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">User Responsibilities</h2>
            <p className="text-nordic-600 mb-4">You are responsible for:</p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-nordic-600">
              <li>Verifying all output PDFs before use in legal proceedings</li>
              <li>Ensuring compliance with applicable court rules and protective orders</li>
              <li>Testing redaction effectiveness (search, copy/paste, visual inspection)</li>
              <li>Using the Service only for lawful purposes</li>
              <li>Not attempting to reverse-engineer, decompile, or misuse the Service</li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Intellectual Property</h2>
            <p className="text-nordic-600 mb-4">
              LegalBates source code is provided under the MIT License (see GitHub repository).
              You retain all rights to your input PDFs and output PDFs.
              The LegalBates name and branding are reserved.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Privacy</h2>
            <p className="text-nordic-600 mb-4">
              Your privacy is protected by architecture, not policy. See our
              <Link to="/privacy-policy" className="text-accent hover:underline">Privacy Policy</Link>
              for the technical details. Summary: zero data collection, zero uploads, zero tracking.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Modifications</h2>
            <p className="text-nordic-600 mb-4">
              We may update these Terms at any time. Continued use after changes constitutes acceptance.
              Material changes will be announced on the Service homepage and in the GitHub repository.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Governing Law</h2>
            <p className="text-nordic-600 mb-4">
              These Terms are governed by the laws of the jurisdiction where the Service is hosted,
              without regard to conflict of law principles. You agree to submit to the exclusive
              jurisdiction of courts in that jurisdiction.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Contact</h2>
            <p className="text-nordic-600 mb-4">
              Questions about these Terms:
            </p>
            <ul className="space-y-2 text-nordic-600">
              <li><Link to="/contact" className="text-accent hover:underline">Contact Page</Link></li>
              <li>GitHub: <a href="https://github.com/faixu/legalbates" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">faixu/legalbates</a></li>
            </ul>
          </div>
        </section>

        <hr className="border-nordic-200 my-8" />

        <p className="text-center text-sm text-nordic-500">
          <Link to="/" className="text-accent hover:underline">← Back to LegalBates Workspace</Link>
        </p>
      </article>
    </>
  );
}