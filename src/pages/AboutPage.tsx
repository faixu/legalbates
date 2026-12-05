import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';

export function AboutPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'About LegalBates',
    description: 'Learn about LegalBates - a zero-upload legal PDF utility for Bates stamping, redaction, and metadata sanitization.',
    url: `${SITE_URL}/about`,
  };

  return (
    <>
      <SEO
        title="About LegalBates"
        description="Learn about LegalBates - a zero-upload legal PDF utility for Bates stamping, redaction, and metadata sanitization."
        canonicalPath="/about"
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
            About LegalBates
          </h1>
          <p className="mt-4 text-lg text-nordic-600">
            A zero-upload legal PDF utility built for legal professionals who value privacy and precision.
          </p>
        </header>

        <section className="card overflow-hidden mb-8 border-l-4 border-accent">
          <div className="p-8 bg-nordic-50">
            <h2 className="text-xl font-semibold text-nordic-900 mb-3">Mission</h2>
            <p className="text-nordic-700">
              Legal professionals handle sensitive documents daily. Existing tools often require uploading
              confidential files to cloud servers, creating privacy risks and compliance concerns.
              LegalBates was built to eliminate that trade-off: professional-grade PDF processing
              with zero data leaving your device.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Core Principles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-2">Zero Uploads</h3>
                <p className="text-nordic-600 text-sm">Your PDFs never leave your browser. All processing runs in WebAssembly locally.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-2">Zero Tracking</h3>
                <p className="text-nordic-600 text-sm">No analytics, no cookies, no fingerprinting. Not even anonymous usage stats.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-2">Zero Accounts</h3>
                <p className="text-nordic-600 text-sm">No signup, no login, no email required. Open the page and start working.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-2">Standards Compliant</h3>
                <p className="text-nordic-600 text-sm">Produces valid PDFs that work with court filing systems and document review platforms.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Technology Stack</h2>
            <div className="space-y-4 text-nordic-600">
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">React 18</span>
                <span>UI framework with TypeScript</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">Vite</span>
                <span>Fast build tool and dev server</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">Tailwind CSS</span>
                <span>Utility-first styling with custom Nordic design system</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">pdf-lib</span>
                <span>PDF creation and modification (WebAssembly)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">pdfjs-dist</span>
                <span>PDF rendering and text extraction (WebAssembly)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-accent bg-nordic-100 px-2 py-1 rounded">Cloudflare Pages</span>
                <span>Static hosting with global CDN and security headers</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Features</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Bates Numbering with Live Preview</p>
                  <p className="text-sm text-nordic-600">Real-time canvas preview showing exact stamp placement before processing</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Permanent 200 DPI Redaction</p>
                  <p className="text-sm text-nordic-600">Rasterization-based flattening destroys underlying text — not just visual masking</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">PII Auto-Detection</p>
                  <p className="text-sm text-nordic-600">Regex-based detection for SSN, phone, email, plus custom keywords</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Metadata Sanitization</p>
                  <p className="text-sm text-nordic-600">Strips all standard PDF metadata fields by default</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="font-medium text-nordic-900">Workflow Presets</p>
                  <p className="text-sm text-nordic-600">Pre-configured settings for court exhibits, discovery, HIPAA, financial, and more</p>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Open Source</h2>
            <p className="text-nordic-600 mb-4">
              LegalBates is open source under the MIT License. The source code is available on GitHub:
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/faixu/legalbates"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                View on GitHub
              </a>
              <span className="text-nordic-500 text-sm">Contributions welcome</span>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Designed For</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ul className="space-y-2 text-nordic-600">
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Attorneys &amp; Law Firms</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Paralegals &amp; Legal Assistants</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Court Reporters</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Legal Operations</li>
              </ul>
              <ul className="space-y-2 text-nordic-600">
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Compliance Officers</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Privacy Professionals</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Healthcare (HIPAA)</li>
                <li className="flex items-center gap-2"><svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> Financial Services</li>
              </ul>
            </div>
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