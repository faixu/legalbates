/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Vercel Serverless Function returning HTTP 410 Gone + X-Robots-Tag: noindex, nofollow
 * for permanently removed non-legal generic PDF/image utility URLs so search engines
 * de-index retired slugs immediately instead of treating homepage redirects as soft 404s.
 */

interface GoneResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
}

const GONE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Page Permanently Removed (410 Gone) — LegalBates</title>
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="stylesheet" href="/404.css" />
  </head>
  <body>
    <header>
      <div class="header-inner">
        <a href="/" class="brand" title="LegalBates Home" aria-label="LegalBates Home">Legal<span>Bates</span></a>
        <nav aria-label="Primary Navigation" class="nav-links">
          <a href="/bates-stamp-pdf" title="Bates Stamp PDF Tool">Bates Stamp PDF</a>
          <a href="/redact-pdf" title="Redact PDF Client-Side">Permanent Redaction</a>
          <a href="/sanitize-pdf-metadata" title="Sanitize PDF Metadata">Metadata Sanitizer</a>
          <a href="/guides" title="Legal PDF Guides">Practice Guides</a>
          <a href="/sitemap" title="HTML Sitemap">HTML Sitemap</a>
        </nav>
      </div>
    </header>
    <main>
      <section class="hero-card" aria-labelledby="gone-title">
        <p class="eyebrow">HTTP 410 · Permanently Removed</p>
        <h1 id="gone-title">This page has been permanently removed</h1>
        <p class="lead">
          LegalBates has retired non-legal generic utility pages to focus exclusively on client-side
          legal PDF tools—including sequential Bates numbering, permanent 300-DPI burn-in redaction,
          metadata/XMP sanitization, and court exhibit preparation.
        </p>
        <div class="actions">
          <a href="/" class="btn-primary" title="LegalBates Home">Go to LegalBates Workspace</a>
          <a href="/tools" class="btn-secondary" title="All Legal PDF Tools Directory">Browse Legal PDF Tools</a>
          <a href="/sitemap" class="btn-secondary" title="HTML Sitemap">View All Tools &amp; Guides</a>
        </div>
      </section>
    </main>
  </body>
</html>`;

export default function handler(_req: unknown, res: GoneResponse): void {
  res.statusCode = 410;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  res.end(GONE_HTML);
}
