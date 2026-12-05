import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const NAV_LINKS = [
  { path: '/', label: 'Workspace' },
  { path: '/bates-stamp-court-exhibits', label: 'Court Exhibits' },
  { path: '/discovery-production-bates-numbering', label: 'Discovery Production' },
  { path: '/redact-ssn-and-pii-pdf', label: 'Redact PII' },
  { path: '/confidential-stamp-pdf', label: 'Confidential Stamp' },
  { path: '/financial-document-redaction', label: 'Financial Redaction' },
  { path: '/hipaa-medical-records-redaction', label: 'HIPAA Medical' },
  { path: '/paralegal-exhibit-generator', label: 'Exhibit Generator' },
];

const LEGAL_LINKS = [
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms-of-service', label: 'Terms of Service' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

export function PageLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-nordic-50 flex flex-col">
      <header className="border-b border-nordic-200 bg-white sticky top-0 z-40">
        <div className="section-container">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2" aria-label="LegalBates Home">
              <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" strokeWidth="2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9h6M9 12h6M9 15h4" />
              </svg>
              <span className="font-semibold text-xl text-nordic-900">LegalBates</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    location.pathname === link.path
                      ? 'bg-accent text-white'
                      : 'text-nordic-600 hover:text-nordic-900 hover:bg-nordic-100'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              {LEGAL_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-xs text-nordic-500 hover:text-nordic-700 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 section-container py-8">
        <Outlet />
      </main>

      <footer className="border-t border-nordic-200 bg-white">
        <div className="section-container py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold text-nordic-900 mb-3">LegalBates</h4>
              <p className="text-sm text-nordic-600">
                Zero-upload legal PDF utility for Bates stamping, permanent redaction, and metadata sanitization.
                All processing runs locally in your browser.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-nordic-900 mb-3">Tools</h4>
              <ul className="space-y-2 text-sm text-nordic-600">
                {NAV_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="hover:text-accent transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-nordic-900 mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-nordic-600">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="hover:text-accent transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-nordic-900 mb-3">Privacy</h4>
              <ul className="space-y-2 text-sm text-nordic-600">
                <li>No file uploads</li>
                <li>No tracking</li>
                <li>No account required</li>
                <li>Client-side only</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-nordic-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-nordic-500">
              &copy; {new Date().getFullYear()} LegalBates. All rights reserved.
            </p>
            <p className="text-xs text-nordic-400">
              Not legal advice. Verify output before use in legal proceedings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}