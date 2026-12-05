# LegalBates

**Zero-upload legal PDF utility for Bates stamping, permanent redaction, and metadata sanitization.**

All processing runs client-side in your browser. Zero uploads. Zero tracking. Zero accounts.

## Features

- **Bates Numbering** — Live preview, configurable prefix/suffix, position, font, color
- **Permanent Redaction** — 200 DPI rasterization flattening (text destroyed, not masked)
- **PII Auto-Detection** — SSN, phone numbers, emails, custom keywords
- **Metadata Sanitization** — Strips all standard PDF metadata by default
- **Workflow Presets** — Court exhibits, discovery, HIPAA, financial, confidential stamps
- **Privacy First** — No server, no uploads, no analytics, no cookies

## Quick Start

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Deployment to Cloudflare Pages

### Option 1: Connect Repository (Recommended)

1. Push this repository to GitHub
2. Log in to [Cloudflare Pages](https://pages.cloudflare.com/)
3. Click "Create a project" → "Connect to Git"
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/`
6. Add environment variable:
   - `VITE_SITE_URL` = `https://your-domain.pages.dev` (or custom domain)
7. Deploy!

### Option 2: Direct Upload

```bash
npm run build
# Upload the `dist/` folder via Cloudflare Pages dashboard
```

### Required Headers

The `public/_headers` file is automatically copied to `dist/` and configures:
- Security headers (CSP, X-Frame-Options, etc.)
- Asset caching (1 year for `/assets/*`)
- SPA routing (Cloudflare Pages handles this automatically when no `404.html` exists)

## Project Structure

```
legalbates/
├── public/
│   ├── _headers          # Cloudflare Pages headers
│   ├── favicon.svg
│   ├── robots.txt        # Placeholder, generated at build
│   └── sitemap.xml       # Placeholder, generated at build
├── scripts/
│   ├── copy-pdf-worker.mjs   # Copies pdf.worker.min.mjs to public/
│   └── generate-seo.mjs      # Generates sitemap.xml & robots.txt
├── src/
│   ├── components/       # React components
│   ├── lib/              # PDF processing engines
│   ├── pages/            # Route pages
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css         # Tailwind + custom styles
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** for build tooling
- **Tailwind CSS** with custom Nordic design system
- **pdf-lib** for PDF modification
- **pdfjs-dist** for PDF rendering (WebAssembly)
- **React Router** for SPA routing

## Privacy Architecture

LegalBates is designed with privacy as a technical constraint, not a policy promise:

1. **Static hosting only** — No backend, no API, no database
2. **Client-side WebAssembly** — pdf-lib and pdfjs-dist run in browser
3. **Local PDF worker** — `pdf.worker.min.mjs` served from same origin
4. **No external requests** — CSP restricts to self, blob:, data:
5. **No persistence** — Refresh clears all data instantly

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_SITE_URL` | `https://legalbates.com` | Canonical URL for sitemap/robots |

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 14+
- Edge 80+

Requires WebAssembly and ES2020 support.

## License

MIT License — see [LICENSE](LICENSE) for details.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Security

Report security issues via [GitHub Security Advisories](https://github.com/faixu/legalbates/security/advisories).