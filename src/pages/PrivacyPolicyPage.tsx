import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';

export function PrivacyPolicyPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';
  const lastUpdated = 'December 5, 2026';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Privacy Policy — LegalBates',
    description: 'LegalBates privacy policy. Zero data collection, zero tracking, zero uploads. All processing happens locally in your browser.',
    url: `${SITE_URL}/privacy-policy`,
  };

  return (
    <>
      <SEO
        title="Privacy Policy — LegalBates"
        description="LegalBates privacy policy. Zero data collection, zero tracking, zero uploads. All PDF processing happens locally in your browser."
        canonicalPath="/privacy-policy"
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
            Privacy Policy
          </h1>
          <p className="mt-4 text-lg text-nordic-600">
            Last updated: {lastUpdated}
          </p>
        </header>

        <section className="card overflow-hidden mb-8 border-l-4 border-green-500">
          <div className="p-8 bg-green-50">
            <h2 className="text-xl font-semibold text-green-900 mb-3 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Our Privacy Commitment
            </h2>
            <p className="text-green-800 text-lg">
              <strong>LegalBates collects zero personal data. Zero tracking. Zero uploads. Zero cookies.</strong>
              All PDF processing happens entirely in your browser's memory. Your files never leave your device.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Data We Do Not Collect</h2>
            <ul className="space-y-3 text-nordic-600">
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Your PDF files</p>
                  <p className="text-sm">Never uploaded, never stored, never transmitted</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Personal identifiers</p>
                  <p className="text-sm">No names, emails, IPs, device fingerprints</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Usage analytics</p>
                  <p className="text-sm">No Google Analytics, no Mixpanel, no tracking pixels</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Cookies or localStorage</p>
                  <p className="text-sm">No persistent identifiers of any kind</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Account data</p>
                  <p className="text-sm">No accounts, no login, no user profiles</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">How It Works (Technical)</h2>
            <div className="space-y-4 text-nordic-600">
              <p>
                LegalBates is a <strong>client-side only</strong> web application built with React, TypeScript, and WebAssembly.
                The PDF processing libraries (<code className="font-mono bg-nordic-100 px-1.5 py-0.5 rounded text-accent">pdf-lib</code> and <code className="font-mono bg-nordic-100 px-1.5 py-0.5 rounded text-accent">pdfjs-dist</code>)
                run entirely in your browser using WebAssembly.
              </p>
              <p>
                When you drop a PDF file:
              </p>
              <ol className="list-decimal list-inside space-y-2 ml-4">
                <li>The file is read into browser memory via the File API</li>
                <li>Processing (Bates stamping, redaction, metadata sanitization) occurs in RAM</li>
                <li>The output PDF is generated in memory</li>
                <li>You download the result via a blob URL — no server involvement</li>
                <li>Refreshing the page clears all data instantly</li>
              </ol>
              <p>
                The application uses a local PDF.js worker (<code className="font-mono bg-nordic-100 px-1.5 py-0.5 rounded text-accent">/pdf.worker.min.mjs</code>)
                served from the same origin — no CDN requests for PDF rendering.
              </p>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Third-Party Services</h2>
            <p className="text-nordic-600 mb-4">
              LegalBates does not use any third-party analytics, tracking, or advertising services.
              The only external resources are:
            </p>
            <ul className="space-y-2 text-nordic-600">
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>Google Fonts (Inter, JetBrains Mono):</strong> Loaded via <code className="font-mono bg-nordic-100 px-1.5 py-0.5 rounded text-accent">preconnect</code> and <code className="font-mono bg-nordic-100 px-1.5 py-0.5 rounded text-accent">preload</code> for performance. No cookies set.
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>npm dependencies:</strong> All bundled at build time. No runtime CDN requests.
              </li>
            </ul>
            <p className="mt-4 text-sm text-nordic-500">
              Note: If Google AdSense is enabled in the future (commented in CSP headers), it would introduce third-party scripts.
              This privacy policy will be updated before any such change.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Your Rights</h2>
            <div className="space-y-4 text-nordic-600">
              <p>Since we collect no data, there is no data to:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Access or port</li>
                <li>Rectify or complete</li>
                <li>Erase (right to be forgotten)</li>
                <li>Restrict processing</li>
                <li>Object to processing</li>
              </ul>
              <p className="font-medium text-nordic-900">You are always in full control of your files and your privacy.</p>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Security</h2>
            <ul className="space-y-3 text-nordic-600">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>HTTPS everywhere:</strong> Served via Cloudflare Pages with TLS 1.3
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>Security headers:</strong> CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>No server-side attack surface:</strong> Static files only — no database, no API, no backend
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <strong>Content Security Policy:</strong> Restricts scripts, styles, and connections to self only
              </li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Children's Privacy</h2>
            <p className="text-nordic-600">
              LegalBates does not knowingly collect any information from children under 13.
              Since we collect no information from anyone, COPPA compliance is inherent.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Changes to This Policy</h2>
            <p className="text-nordic-600 mb-4">
              Any changes to this privacy policy will be posted on this page with an updated "Last updated" date.
              Material changes (such as introducing data collection) will be prominently announced.
            </p>
            <p className="text-nordic-600">
              The zero-data architecture makes policy changes that reduce privacy structurally impossible
              without a complete rewrite of the application.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Contact</h2>
            <p className="text-nordic-600 mb-4">
              Questions about this privacy policy or LegalBates:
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