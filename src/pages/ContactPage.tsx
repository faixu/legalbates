import React from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/SEO';

export function ContactPage() {
  const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Contact — LegalBates',
    description: 'Contact LegalBates for questions, feedback, or support.',
    url: `${SITE_URL}/contact`,
  };

  return (
    <>
      <SEO
        title="Contact — LegalBates"
        description="Contact LegalBates for questions, feedback, or support."
        canonicalPath="/contact"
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
            Contact
          </h1>
          <p className="mt-4 text-lg text-nordic-600">
            Questions, feedback, or issues? We'd love to hear from you.
          </p>
        </header>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">GitHub (Preferred)</h2>
            <p className="text-nordic-600 mb-4">
              For bug reports, feature requests, and technical questions:
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://github.com/faixu/legalbates/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                Open an Issue
              </a>
              <a
                href="https://github.com/faixu/legalbates/discussions"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
                </svg>
                Start a Discussion
              </a>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Common Topics</h2>
            <div className="space-y-4 text-nordic-600">
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-1">Bug Reports</h3>
                <p className="text-sm">Include: browser version, PDF file details (page count, size), steps to reproduce, expected vs actual behavior.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-1">Feature Requests</h3>
                <p className="text-sm">Describe the use case, why it's needed, and how it fits the zero-upload privacy model.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-1">Court Compliance Questions</h3>
                <p className="text-sm">We can't provide legal advice, but we can discuss formatting options and technical capabilities.</p>
              </div>
              <div className="p-4 bg-nordic-50 border border-nordic-200 rounded-lg">
                <h3 className="font-medium text-nordic-900 mb-1">Security Concerns</h3>
                <p className="text-sm">Report privately via GitHub Security Advisories for responsible disclosure.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden mb-8">
          <div className="p-8">
            <h2 className="text-xl font-semibold text-nordic-900 mb-4">Contributing</h2>
            <p className="text-nordic-600 mb-4">
              LegalBates is open source. Contributions welcome:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4 text-nordic-600">
              <li>Code improvements (TypeScript, React, performance)</li>
              <li>Additional PII detection patterns</li>
              <li>Workflow presets for specific jurisdictions</li>
              <li>Documentation and translation</li>
              <li>Accessibility improvements</li>
            </ul>
            <p className="mt-4 text-nordic-600">
              See <a href="https://github.com/faixu/legalbates/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">CONTRIBUTING.md</a> for guidelines.
            </p>
          </div>
        </section>

        <section className="card overflow-hidden mb-8 border-l-4 border-accent">
          <div className="p-8 bg-nordic-50">
            <h2 className="text-xl font-semibold text-nordic-900 mb-3">Response Time</h2>
            <p className="text-nordic-700">
              This is an open-source project maintained by volunteers.
              We aim to respond to issues within a few business days.
              For urgent security issues, use GitHub Security Advisories.
            </p>
          </div>
        </section>

        <hr className="border-nordic-200 my-8" />

        <nav className="flex flex-wrap justify-center gap-4 text-sm text-nordic-500">
          <Link to="/privacy-policy" className="hover:text-accent">Privacy Policy</Link>
          <span aria-hidden="true">·</span>
          <Link to="/terms-of-service" className="hover:text-accent">Terms of Service</Link>
          <span aria-hidden="true">·</span>
          <Link to="/about" className="hover:text-accent">About</Link>
        </nav>

        <p className="text-center text-sm text-nordic-500 mt-6">
          <Link to="/" className="text-accent hover:underline">← Back to LegalBates Workspace</Link>
        </p>
      </article>
    </>
  );
}