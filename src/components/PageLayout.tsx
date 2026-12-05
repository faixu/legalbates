import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const TOOLS_ROUTES = [
  { path: '/', label: 'Main Workspace' },
  { path: '/bates-stamp-court-exhibits', label: 'Bates Stamp Court Exhibits' },
  { path: '/discovery-production-bates-numbering', label: 'Discovery Production Bates' },
  { path: '/redact-ssn-and-pii-pdf', label: 'Redact SSN & PII' },
  { path: '/confidential-stamp-pdf', label: 'Confidential Stamp' },
  { path: '/financial-document-redaction', label: 'Financial Document Redaction' },
  { path: '/hipaa-medical-records-redaction', label: 'HIPAA Medical Records' },
  { path: '/paralegal-exhibit-generator', label: 'Paralegal Exhibit Generator' },
];

const LEGAL_LINKS = [
  { path: '/privacy-policy', label: 'Privacy' },
  { path: '/terms-of-service', label: 'Terms' },
  { path: '/about', label: 'About' },
];

export function PageLayout() {
  const location = useLocation();
  const [toolsOpen, setToolsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-legal-50 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="border-b border-legal-200 bg-white sticky top-0 z-40">
        <div className="section-container">
          <div className="flex items-center justify-between h-16">
            {/* Left: Brand */}
            <Link to="/" className="flex items-center gap-3" aria-label="LegalBates Home">
              <div className="w-9 h-9 rounded-lg bg-royal-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292 1.592-1.425 3.695-2.292 6-2.292a8.987 8.987 0 016-2.292V4.262a8.967 8.967 0 00-6-3.22m0-10.071c-2.62 0-4.922 1.062-6.59 2.83C4.222 5.325 2 8.31 2 11.5 2 16.121 5.695 19.96 11 21.719V21.72c4.305-1.759 8-5.598 8-10.221 0-3.19-2.222-6.175-5.207-7.708M10.5 10.5L12 12m1.5-1.5L12 12m0 0l-1.5 1.5m0 0l1.5 1.5" />
                </svg>
              </div>
              <span className="font-semibold text-xl text-legal-900">Legal<span className="text-royal-600">Bates</span></span>
            </Link>

            {/* Center: Tools Dropdown & Guides */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {/* Tools Dropdown */}
              <div className="relative" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
                <button
                  className="dropdown-trigger"
                  aria-haspopup="true"
                  aria-expanded={toolsOpen}
                >
                  Tools
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {toolsOpen && (
                  <div className="dropdown-menu" role="menu">
                    {TOOLS_ROUTES.map((route) => (
                      <Link
                        key={route.path}
                        to={route.path}
                        className={`dropdown-item ${location.pathname === route.path ? 'bg-royal-50 text-royal-700 font-medium' : ''}`}
                        role="menuitem"
                        onClick={() => setToolsOpen(false)}
                      >
                        {route.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Guides Link */}
              <Link to="/guides" className="nav-link">Guides</Link>
            </nav>

            {/* Right: Legal Links + Contact Link */}
            <div className="hidden md:flex items-center gap-4">
              {LEGAL_LINKS.map((link) => (
                <Link key={link.path} to={link.path} className="text-sm text-legal-500 hover:text-legal-700 transition-colors">
                  {link.label}
                </Link>
              ))}
              <Link to="/contact" className="text-sm text-legal-500 hover:text-legal-700 transition-colors font-medium">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 section-container py-8">
        <Outlet />
      </main>

      <footer className="border-t border-legal-200 bg-white">
        <div className="section-container py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h4 className="font-semibold text-legal-900 mb-3">LegalBates</h4>
              <p className="text-sm text-legal-600">
                Zero-upload legal PDF utility for Bates stamping, permanent redaction, and metadata sanitization.
                All processing runs locally in your browser.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-legal-900 mb-3">Tools</h4>
              <ul className="space-y-2 text-sm text-legal-600">
                {TOOLS_ROUTES.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="hover:text-royal-600 transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-legal-900 mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-legal-600">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path} className="hover:text-royal-600 transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-legal-900 mb-3">Privacy</h4>
              <ul className="space-y-2 text-sm text-legal-600">
                <li>No file uploads</li>
                <li>No tracking</li>
                <li>No account required</li>
                <li>Client-side only</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-legal-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-legal-500">
              &copy; {new Date().getFullYear()} LegalBates. All rights reserved.
            </p>
            <p className="text-xs text-legal-400">
              Not legal advice. Verify output before use in legal proceedings.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}