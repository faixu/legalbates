import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { PDFDocument, PDFName, StandardFonts, rgb } from 'pdf-lib';
import {
  calculateBatesPosition,
  clampPaddingDigits,
  formatBatesLabel,
  MAX_PDF_FILE_SIZE_BYTES,
  validatePdfFile,
  type StampAlignment,
  type StampFontFamily,
} from './src/utils/legalWorkflows';
import {
  CONSOLIDATED_CANONICAL_MAP,
  renderStaticRouteHtml,
  PERMANENTLY_REMOVED_GONE_ROUTES,
} from './src/data/seoRoutesRegistry';

import {
  getIndexNowKey,
  notifyIndexNowAsync,
  submitToIndexNow,
  verifyIndexNowAdminAuth,
} from './src/utils/indexNow';
import {
  appendVoteToSummary,
  EMPTY_APP_RATING_SUMMARY,
  isValidAppRatingSummary,
  validateStarRating,
  type AppRatingSummary,
} from './src/utils/appRatings';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS ||
  'https://legalbates.com,https://www.legalbates.com,https://legalbates.vercel.app,http://localhost:3000,http://localhost:5173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const VALID_SPA_PATHS = new Set([
  '/',
  '/index.html',
  '/bates-stamp-pdf',
  '/bates-numbering',
  '/redact-pdf',
  '/redact-text-in-pdf',
  '/strip-pdf-metadata',
  '/exhibit-sticker-pdf',
  '/sanitize-pdf-metadata',
  '/privilege-watermark-pdf',
  '/merge-court-exhibits',
  '/evidence-photo-prep',
  '/split-discovery-pdf',
  '/normalize-pdf-margins',
  '/compress-pdf-efiling',
  '/redact-pdf-300dpi',
  '/auto-redact-pii',
  '/pleading-paper-generator',
  '/bates-production-log',
  // High-intent workflow preset routes
  '/bates-stamp-court-exhibits',
  '/redact-ssn-pii-pdf',
  '/hipaa-compliant-pdf-redaction',
  '/remove-pdf-metadata-before-filing',
  // Topic-cluster Pillar Hubs
  '/bates-numbering-guide',
  '/pdf-redaction-guide',
  // Category-intent commercial landing pages
  '/free-pdf-redaction-tool',
  '/bates-numbering-software',
  // Competitor & privacy comparison landing pages
  '/compare/legalbates-vs-smallpdf-sejda',
  '/compare/adobe-acrobat-bates-stamping-alternative',
  '/compare/legalbates-vs-xodo-pdf-redaction',
  '/compare/legalbates-vs-adobe-acrobat',
  '/compare/legalbates-vs-foxit-pdf-editor',
  '/compare/legalbates-vs-ilovepdf',
  '/compare/legalbates-vs-logikcull-everlaw',
  '/compare/all-tools',
  // Legal practice presets & info routes
  '/court-exhibits',
  '/discovery-productions',
  '/redact-ssn-pii',
  '/confidential-stamps',
  '/financial-redaction',
  '/hipaa-medical-records',
  '/guides',
  '/guides/how-to-add-bates-numbers-to-pdf',
  '/guides/bates-numbering-without-adobe-acrobat',
  '/guides/why-black-boxes-fail-pdf-redaction',
  '/guides/client-side-bates-stamping-vs-cloud-ediscovery',
  '/guides/how-to-bates-stamp-a-pdf-for-court-exhibits',
  '/guides/how-to-permanently-redact-ssns-and-phi-in-a-pdf',
  '/guides/pdf-metadata-removal-before-discovery-production',
  '/guides/how-client-side-redaction-works',
  '/guides/bates-numbering-best-practices',
  '/guides/bates-number-examples',
  '/guides/bates-numbering-machine-history',
  '/guides/adobe-acrobat-redaction-bates-alternative',
  '/guides/how-to-check-if-pdf-is-properly-redacted',
  '/guides/malformed-pdf-structure',
  '/guides/legal-pdf-how-to-questions',
  '/guides/how-to-redact-bank-statements-pdf',
  '/guides/can-you-remove-bates-numbers-from-pdf',
  '/guides/remove-comments-and-tracked-changes-from-pdf',
  '/guides/redacting-pdfs-for-government-contracts-foia',
  '/guides/how-to-redact-a-pdf-on-mac-or-windows',
  '/guides/batch-redact-pdfs-and-reduce-file-size',
  '/guides/what-information-should-be-redacted-from-documents',
  '/guides/what-happens-if-pdf-is-not-redacted-properly',
  '/guides/free-vs-paid-pdf-redaction-software',
  '/guides/bates-numbering-requirements-for-legal-discovery',
  '/guides/how-to-add-exhibit-stickers-to-pdf',
  '/guides/pdf-metadata-sanitization-legal-guide',
  '/guides/confidentiality-watermarks-for-legal-pdfs',
  '/guides/legal-exhibit-stickers-pdf-exhibit-stamps',
  '/guides/redact-pdf-permanently-free',
  '/guides/compress-pdf-for-court-efiling',
  '/guides/regex-pattern-auto-redaction-guide',
  '/guides/numbered-line-pleading-paper-guide',
  '/guides/bates-production-log-csv-guide',
  '/guides/permanent-pdf-redaction-guide',
  '/guides/client-side-vs-cloud-ediscovery',
  '/guides/pdf-metadata-risks-legal',
  '/guides/court-efiling-pdf-compression-limits',
  '/research/state-of-client-side-pdf-security-2026',
  '/tools',
  '/tools/redact-medical-records-pdf',
  '/about',
  '/author/faisal-hassan-dar',
  '/privacy',
  '/terms',
  '/contact',
  '/sitemap',
]);

const AGENT_LINK_HEADER =
  '</llms.txt>; rel="llms-txt"; type="text/plain", </llms-full.txt>; rel="llms-full-txt"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown", </.well-known/ard.json>; rel="ard"; type="application/json", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

const STRICT_CSP_HEADER =
  "default-src 'self'; script-src 'self' blob: 'sha256-jYHg7tXSuuVUqjy+JeRT8vyG97+Spkw5IFHdQEBbmrw=' https://www.googletagmanager.com https://www.google-analytics.com https://news.google.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://partner.googleadservices.com https://*.googleadservices.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://www.googletagservices.com https://fundingchoicesmessages.google.com https://tpc.googlesyndication.com https://*.adtrafficquality.google https://www.google.com https://www.clarity.ms https://*.clarity.ms; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://fundingchoicesmessages.google.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; worker-src 'self' blob:; connect-src 'self' blob: data: https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://news.google.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.googleadservices.com https://*.doubleclick.net https://fundingchoicesmessages.google.com https://*.adtrafficquality.google https://www.google.com https://www.clarity.ms https://*.clarity.ms; frame-src 'self' blob: https://www.youtube-nocookie.com https://www.youtube.com https://news.google.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com https://fundingchoicesmessages.google.com https://*.adtrafficquality.google https://www.google.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';";

// In-memory sliding-window rate limiter per client IP
const rateLimitStore = new Map<string, number[]>();

function createRateLimiter(maxRequestsPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      '127.0.0.1';
    const now = Date.now();
    const windowStart = now - 60_000;
    const timestamps = (rateLimitStore.get(ip) || []).filter((t) => t > windowStart);

    if (timestamps.length >= maxRequestsPerMinute) {
      res.setHeader('Retry-After', '60');
      res.status(429).json({
        detail: `Rate limit exceeded (${maxRequestsPerMinute}/minute). Please retry in 60 seconds.`,
      });
      return;
    }

    timestamps.push(now);
    rateLimitStore.set(ip, timestamps);
    res.setHeader('X-RateLimit-Limit', String(maxRequestsPerMinute));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequestsPerMinute - timestamps.length)));
    next();
  };
}

function stripPdfMetadataServer(pdfDoc: PDFDocument): void {
  pdfDoc.setTitle('');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('');
  pdfDoc.setKeywords([]);
  pdfDoc.setCreator('');
  pdfDoc.setProducer('');
  pdfDoc.setCreationDate(new Date(0));
  pdfDoc.setModificationDate(new Date(0));
  try {
    pdfDoc.catalog.delete(PDFName.of('Metadata'));
    pdfDoc.catalog.delete(PDFName.of('PieceInfo'));
  } catch {
    // Ignore if absent
  }
}

const RATINGS_DATA_PATH = path.join(__dirname, 'data', 'app-ratings.json');

function loadServerRatingSummary(): AppRatingSummary {
  try {
    if (!fs.existsSync(RATINGS_DATA_PATH)) {
      return EMPTY_APP_RATING_SUMMARY;
    }
    const raw = fs.readFileSync(RATINGS_DATA_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return isValidAppRatingSummary(parsed) ? parsed : EMPTY_APP_RATING_SUMMARY;
  } catch {
    return EMPTY_APP_RATING_SUMMARY;
  }
}

function saveServerRatingSummary(summary: AppRatingSummary): void {
  const dir = path.dirname(RATINGS_DATA_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${RATINGS_DATA_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(summary, null, 2), 'utf-8');
  fs.renameSync(tmpPath, RATINGS_DATA_PATH);
}

async function startServer() {
  const app = express();

  // Security headers & CORS middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Content-Security-Policy', STRICT_CSP_HEADER);
    }
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=()');
    res.setHeader('Link', AGENT_LINK_HEADER);

    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin, Accept');
    } else {
      res.setHeader('Vary', 'Accept');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, X-Requested-With');
    res.setHeader(
      'Access-Control-Expose-Headers',
      'X-LegalBates-Audit, X-Processed-Pages, X-Redactions-Applied, Content-Disposition, Link'
    );

    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Support up to 65MB JSON payloads (for base64-encoded 50MB PDF payloads)
  app.use(express.json({ limit: '68mb' }));

  // Google Search Console HTML file verification endpoint
  app.get('/google272431db41c0e72c.html', (_req: Request, res: Response) => {
    res.type('text/html').send('google-site-verification: google272431db41c0e72c.html');
  });

  // Bing Webmaster Tools XML file verification endpoint
  app.get('/BingSiteAuth.xml', (_req: Request, res: Response) => {
    res.type('application/xml').send(
      '<?xml version="1.0"?>\n<users>\n\t<user>C03D4600336468DEEC33EFE0AA979DA7</user>\n</users>'
    );
  });

  // Yandex Webmaster HTML file verification endpoint
  app.get('/yandex_e0653b89191fb4e0.html', (_req: Request, res: Response) => {
    res.type('text/html').send(
      '<html>\n    <head>\n        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    </head>\n    <body>Verification: e0653b89191fb4e0</body>\n</html>'
    );
  });

  // RFC 9309 compliant robots.txt
  app.get('/robots.txt', (_req: Request, res: Response) => {
    const robotsPath = path.join(__dirname, 'public', 'robots.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(robotsPath);
  });

  // Google-compliant UTF-8 XML sitemap
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const sitemapPath = path.join(__dirname, 'public', 'sitemap.xml');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.sendFile(sitemapPath);
  });

  // Google AdSense ads.txt publisher verification file
  app.get('/ads.txt', (_req: Request, res: Response) => {
    const adsTxtPath = path.join(__dirname, 'public', 'ads.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(adsTxtPath);
  });

  // IndexNow domain ownership verification file (serves UTF-8 plain text key)
  const activeIndexNowKey = getIndexNowKey();
  const activeIndexNowFilename = `${activeIndexNowKey}.txt`;
  app.get(`/${activeIndexNowFilename}`, (_req: Request, res: Response) => {
    const keyPath = path.join(__dirname, 'public', activeIndexNowFilename);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (fs.existsSync(keyPath)) {
      res.sendFile(keyPath);
      return;
    }
    res.send(activeIndexNowKey);
  });

  app.get('/3f444b0ab88046d5921eb5e25cdb37be.txt', (_req: Request, res: Response) => {
    const keyPath = path.join(__dirname, 'public', '3f444b0ab88046d5921eb5e25cdb37be.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (fs.existsSync(keyPath)) {
      res.sendFile(keyPath);
      return;
    }
    res.send('3f444b0ab88046d5921eb5e25cdb37be');
  });

  // llms.txt & llms-full.txt served as plain text
  app.get('/llms.txt', (_req: Request, res: Response) => {
    const llmsPath = path.join(__dirname, 'public', 'llms.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(llmsPath);
  });

  app.get('/llms-full.txt', (_req: Request, res: Response) => {
    const llmsFullPath = path.join(__dirname, 'public', 'llms-full.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(llmsFullPath);
  });

  // Markdown representation endpoint (/index.md)
  app.get('/index.md', (_req: Request, res: Response) => {
    const mdPath = path.join(__dirname, 'public', 'index.md');
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.sendFile(mdPath);
  });

  // SEP-1649 MCP Server Card endpoint (/.well-known/mcp/server-card.json)
  app.get('/.well-known/mcp/server-card.json', (_req: Request, res: Response) => {
    const cardPath = path.join(__dirname, 'public', '.well-known', 'mcp', 'server-card.json');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(cardPath);
  });

  // Agentic Resource Discovery (ARD) manifest endpoint (/.well-known/ard.json)
  app.get('/.well-known/ard.json', (_req: Request, res: Response) => {
    const ardPath = path.join(__dirname, 'public', '.well-known', 'ard.json');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(ardPath);
  });

  // AI Tool Catalog endpoint (/.well-known/ai-catalog.json)
  app.get('/.well-known/ai-catalog.json', (_req: Request, res: Response) => {
    const catalogPath = path.join(__dirname, 'public', '.well-known', 'ai-catalog.json');
    res.setHeader('Content-Type', 'application/ai-catalog+json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(catalogPath);
  });

  // RFC 9116 security.txt endpoint (/.well-known/security.txt)
  app.get('/.well-known/security.txt', (_req: Request, res: Response) => {
    const securityTxtPath = path.join(__dirname, 'public', '.well-known', 'security.txt');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.sendFile(securityTxtPath);
  });

  // Health Check endpoint (/health and /api/health)
  app.get(['/health', '/api/health'], createRateLimiter(120), (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'LegalBates Production Engine',
      version: '2.5.0',
      engine: 'Dual-Runtime (Zero-Upload WASM + FastAPI/PyMuPDF & Node API)',
      max_file_size_mb: 50,
      cors_origins: ALLOWED_ORIGINS,
      rate_limiting: 'slowapi / sliding-window active',
      timestamp: new Date().toISOString(),
    });
  });

  // Live practitioner rating summary endpoints (single source of truth for UI + WebApplication AggregateRating JSON-LD)
  app.get('/api/ratings', createRateLimiter(120), (_req: Request, res: Response) => {
    res.json(loadServerRatingSummary());
  });

  app.post('/api/ratings', createRateLimiter(15), (req: Request, res: Response) => {
    const rawStars = Number(req.body?.stars);
    if (!validateStarRating(rawStars)) {
      res.status(400).json({ detail: 'Rating must be an integer between 1 and 5.' });
      return;
    }
    const updated = appendVoteToSummary(loadServerRatingSummary(), rawStars);
    saveServerRatingSummary(updated);
    res.status(201).json(updated);
  });

  // Server-side Bates Stamping endpoint (/api/bates-stamp and /api/v1/bates-stamp)
  app.post(
    ['/api/bates-stamp', '/api/v1/bates-stamp'],
    createRateLimiter(25),
    async (req: Request, res: Response) => {
      const startedAt = performance.now();
      try {
        const {
          fileBase64,
          fileName = 'document.pdf',
          prefix = 'EXHIBIT-A-',
          suffix = '',
          startNumber = 1,
          padding = 4,
          fontFamily = 'Times-Roman',
          fontSize = 11,
          alignment = 'top-right',
          sanitizeMetadata = true,
          startOffset = 0,
        } = req.body || {};

        if (!fileBase64 || typeof fileBase64 !== 'string') {
          res.status(400).json({ detail: 'Missing PDF payload (fileBase64).' });
          return;
        }

        const rawBytes = new Uint8Array(Buffer.from(fileBase64, 'base64'));
        const validation = validatePdfFile(fileName, rawBytes.byteLength, rawBytes.slice(0, 8));
        if (!validation.valid) {
          const status = rawBytes.byteLength > MAX_PDF_FILE_SIZE_BYTES ? 413 : 415;
          res.status(status).json({ detail: validation.error });
          return;
        }

        const pdfDoc = await PDFDocument.load(rawBytes);
        const stdFont =
          fontFamily === 'Courier'
            ? StandardFonts.Courier
            : fontFamily === 'Helvetica'
            ? StandardFonts.Helvetica
            : StandardFonts.TimesRoman;
        const font = await pdfDoc.embedFont(stdFont);
        const pages = pdfDoc.getPages();

        const safePadding = clampPaddingDigits(Number(padding));
        const safeFontSize = Math.max(7, Math.min(24, Number(fontSize) || 11));
        const safeAlignment: StampAlignment = alignment;
        const safeFontFamily: StampFontFamily = fontFamily;

        let firstStamp = '';
        let lastStamp = '';

        pages.forEach((page, idx) => {
          const label = formatBatesLabel(
            {
              prefix: String(prefix),
              suffix: String(suffix),
              startNumber: Number(startNumber) || 1,
              padding: safePadding,
            },
            (Number(startOffset) || 0) + idx
          );
          if (idx === 0) firstStamp = label;
          if (idx === pages.length - 1) lastStamp = label;

          const { width, height } = page.getSize();
          const textWidth = font.widthOfTextAtSize(label, safeFontSize);
          const pos = calculateBatesPosition(width, height, textWidth, safeFontSize, safeAlignment, 32);

          page.drawText(label, {
            x: pos.x,
            y: pos.y,
            size: safeFontSize,
            font,
            color: rgb(0.07, 0.09, 0.15),
          });
        });

        if (sanitizeMetadata) {
          stripPdfMetadataServer(pdfDoc);
        }

        const outBytes = await pdfDoc.save({ useObjectStreams: true });
        const elapsedMs = Number((performance.now() - startedAt).toFixed(2));
        const auditPayload = {
          operation: 'bates_stamp',
          filename: fileName,
          pages: pages.length,
          range: `${firstStamp}..${lastStamp}`,
          font: `${safeFontFamily} ${safeFontSize}pt`,
          alignment: safeAlignment,
          metadata_sanitized: Boolean(sanitizeMetadata),
          elapsed_ms: elapsedMs,
        };

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="bates_${firstStamp}_${fileName}"`);
        res.setHeader('X-Processed-Pages', String(pages.length));
        res.setHeader('X-LegalBates-Audit', JSON.stringify(auditPayload));
        res.send(Buffer.from(outBytes));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to process PDF for Bates stamping.';
        res.status(400).json({ detail: msg });
      }
    }
  );

  // Server-side Forensic Metadata Sanitization & Verification endpoint
  app.post(
    ['/api/sanitize-metadata', '/api/v1/sanitize-metadata'],
    createRateLimiter(25),
    async (req: Request, res: Response) => {
      const startedAt = performance.now();
      try {
        const { fileBase64, fileName = 'document.pdf' } = req.body || {};
        if (!fileBase64 || typeof fileBase64 !== 'string') {
          res.status(400).json({ detail: 'Missing PDF payload (fileBase64).' });
          return;
        }

        const rawBytes = new Uint8Array(Buffer.from(fileBase64, 'base64'));
        const validation = validatePdfFile(fileName, rawBytes.byteLength, rawBytes.slice(0, 8));
        if (!validation.valid) {
          const status = rawBytes.byteLength > MAX_PDF_FILE_SIZE_BYTES ? 413 : 415;
          res.status(status).json({ detail: validation.error });
          return;
        }

        const pdfDoc = await PDFDocument.load(rawBytes);
        stripPdfMetadataServer(pdfDoc);
        const outBytes = await pdfDoc.save({ useObjectStreams: true });
        const elapsedMs = Number((performance.now() - startedAt).toFixed(2));

        const auditPayload = {
          operation: 'metadata_sanitization',
          filename: fileName,
          pages: pdfDoc.getPageCount(),
          metadata_sanitized: true,
          elapsed_ms: elapsedMs,
        };

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="sanitized_${fileName}"`);
        res.setHeader('X-Processed-Pages', String(pdfDoc.getPageCount()));
        res.setHeader('X-LegalBates-Audit', JSON.stringify(auditPayload));
        res.send(Buffer.from(outBytes));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to sanitize PDF metadata.';
        res.status(400).json({ detail: msg });
      }
    }
  );

  // Model Context Protocol (MCP) Streamable HTTP Discovery & JSON-RPC 2.0 Endpoint
  const mcpServerCardPath = path.join(__dirname, 'public', '.well-known', 'mcp', 'server-card.json');
  const readMcpServerCard = (): Record<string, unknown> => {
    try {
      const raw = fs.readFileSync(mcpServerCardPath, 'utf-8');
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {
        schemaVersion: '2025-03-26',
        mcpVersion: '2025-03-26',
        name: 'legalbates',
        title: 'LegalBates PDF Bates Stamping & Permanent Redaction Server',
        version: '2.5.0',
        url: 'https://www.legalbates.com/api/mcp',
        tools: [],
      };
    }
  };

  app.get('/api/mcp', createRateLimiter(60), (_req: Request, res: Response) => {
    const card = readMcpServerCard();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(200).json({
      ...card,
      status: 'ready',
      protocolVersion: '2025-03-26',
      executionNote:
        'Use POST /api/mcp with JSON-RPC 2.0 (initialize, tools/list, tools/call). Zero remote file retention.',
    });
  });

  app.post('/api/mcp', createRateLimiter(30), async (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const rpc = req.body as
      | { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> }
      | undefined;
    const rpcId = rpc?.id ?? null;

    if (!rpc || rpc.jsonrpc !== '2.0' || typeof rpc.method !== 'string') {
      res.status(400).json({
        jsonrpc: '2.0',
        id: rpcId,
        error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 payload with method.' },
      });
      return;
    }

    const card = readMcpServerCard();

    if (rpc.method === 'initialize') {
      res.status(200).json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          protocolVersion: '2025-03-26',
          capabilities: card.capabilities || { tools: { listChanged: false } },
          serverInfo: {
            name: String(card.name || 'legalbates'),
            title: String(card.title || 'LegalBates MCP Server'),
            version: String(card.version || '2.5.0'),
          },
          instructions:
            'LegalBates is a zero-retention legal PDF suite. Use tools/list to inspect tools or execute in-browser via https://www.legalbates.com/.',
        },
      });
      return;
    }

    if (rpc.method === 'notifications/initialized' || rpc.method === 'ping') {
      res.status(200).json({ jsonrpc: '2.0', id: rpcId, result: {} });
      return;
    }

    if (rpc.method === 'tools/list') {
      res.status(200).json({
        jsonrpc: '2.0',
        id: rpcId,
        result: {
          tools: Array.isArray(card.tools) ? card.tools : [],
        },
      });
      return;
    }

    if (rpc.method === 'tools/call') {
      const toolName = typeof rpc.params?.name === 'string' ? rpc.params.name : '';
      const args = (rpc.params?.arguments as Record<string, unknown>) || {};

      if (
        toolName !== 'bates_stamp_pdf' &&
        toolName !== 'sanitize_pdf_metadata' &&
        toolName !== 'permanently_redact_pdf'
      ) {
        res.status(404).json({
          jsonrpc: '2.0',
          id: rpcId,
          error: { code: -32601, message: `Unknown MCP tool: ${toolName}` },
        });
        return;
      }

      if (toolName === 'permanently_redact_pdf') {
        res.status(200).json({
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  status: 'client_side_required',
                  tool: 'permanently_redact_pdf',
                  message:
                    '300-DPI HTML5 Canvas raster-flattened redaction requires browser canvas execution so confidential PHI/SSNs never leave the device. Open https://www.legalbates.com/redact-pdf or https://www.legalbates.com/tools/redact-medical-records-pdf.',
                }),
              },
            ],
            isError: false,
          },
        });
        return;
      }

      const fileBase64 = typeof args.fileBase64 === 'string' ? args.fileBase64 : '';
      if (!fileBase64) {
        res.status(400).json({
          jsonrpc: '2.0',
          id: rpcId,
          error: { code: -32602, message: 'Missing required argument: fileBase64' },
        });
        return;
      }

      try {
        const cleanB64 = fileBase64.replace(/^data:application\/pdf;base64,/, '').trim();
        const rawBytes = new Uint8Array(Buffer.from(cleanB64, 'base64'));
        const fileName = typeof args.fileName === 'string' ? args.fileName : 'document.pdf';
        const validation = validatePdfFile(fileName, rawBytes.length, rawBytes);
        if (!validation.valid) {
          res.status(400).json({
            jsonrpc: '2.0',
            id: rpcId,
            error: { code: -32602, message: validation.error || 'Invalid PDF payload.' },
          });
          return;
        }

        const pdfDoc = await PDFDocument.load(rawBytes);

        if (toolName === 'bates_stamp_pdf') {
          const prefix = typeof args.prefix === 'string' ? args.prefix : 'EXHIBIT-A-';
          const suffix = typeof args.suffix === 'string' ? args.suffix : '';
          const startNum = typeof args.startNumber === 'number' ? Math.max(0, Math.floor(args.startNumber)) : 1;
          const padding = clampPaddingDigits(typeof args.padding === 'number' ? args.padding : 5);
          const fontFamily: StampFontFamily =
            args.fontFamily === 'Helvetica' || args.fontFamily === 'Courier' ? args.fontFamily : 'Times-Roman';
          const fontSize =
            typeof args.fontSize === 'number' ? Math.min(24, Math.max(8, args.fontSize)) : 11;
          const alignment: StampAlignment =
            args.alignment === 'top-left' ||
            args.alignment === 'top-center' ||
            args.alignment === 'bottom-left' ||
            args.alignment === 'bottom-center' ||
            args.alignment === 'bottom-right'
              ? args.alignment
              : 'top-right';
          const font = await pdfDoc.embedFont(
            fontFamily === 'Helvetica'
              ? StandardFonts.Helvetica
              : fontFamily === 'Courier'
              ? StandardFonts.Courier
              : StandardFonts.TimesRoman
          );
          const pages = pdfDoc.getPages();
          const batesCfg = { prefix, suffix, startNumber: startNum, padding };
          pages.forEach((page, idx) => {
            const label = formatBatesLabel(batesCfg, idx);
            const { width, height } = page.getSize();
            const textWidth = font.widthOfTextAtSize(label, fontSize);
            const pos = calculateBatesPosition(width, height, textWidth, fontSize, alignment, 32);
            page.drawText(label, { x: pos.x, y: pos.y, size: fontSize, font, color: rgb(0, 0, 0) });
          });
          if (args.sanitizeMetadata !== false) {
            stripPdfMetadataServer(pdfDoc);
          }
          const outBytes = await pdfDoc.save({ useObjectStreams: true });
          res.status(200).json({
            jsonrpc: '2.0',
            id: rpcId,
            result: {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify({
                    operation: 'bates_stamping',
                    pagesProcessed: pages.length,
                    firstBates: formatBatesLabel(batesCfg, 0),
                    lastBates: formatBatesLabel(batesCfg, Math.max(0, pages.length - 1)),
                    fileBase64: Buffer.from(outBytes).toString('base64'),
                  }),
                },
              ],
            },
          });
          return;
        }

        stripPdfMetadataServer(pdfDoc);
        const outBytes = await pdfDoc.save({ useObjectStreams: true });
        res.status(200).json({
          jsonrpc: '2.0',
          id: rpcId,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  operation: 'metadata_sanitization',
                  pagesProcessed: pdfDoc.getPageCount(),
                  metadataSanitized: true,
                  fileBase64: Buffer.from(outBytes).toString('base64'),
                }),
              },
            ],
          },
        });
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to process PDF via MCP.';
        res.status(400).json({
          jsonrpc: '2.0',
          id: rpcId,
          error: { code: -32603, message: msg },
        });
        return;
      }
    }

    res.status(400).json({
      jsonrpc: '2.0',
      id: rpcId,
      error: { code: -32601, message: `Method not found: ${rpc.method}` },
    });
  });

  // Protected IndexNow ping endpoint for Bing, Yandex, Naver, Seznam, and Yep
  app.post(
    '/api/indexnow',
    createRateLimiter(10),
    async (req: Request, res: Response) => {
      const auth = verifyIndexNowAdminAuth(req.headers.authorization);
      if (!auth.configured) {
        res.status(503).json({
          detail: 'INDEXNOW_ADMIN_SECRET is not configured on the server.',
        });
        return;
      }

      if (!auth.authorized) {
        res.status(401).json({ detail: 'Unauthorized IndexNow submission request.' });
        return;
      }

      try {
        const candidateUrls = Array.isArray(req.body?.urls)
          ? req.body.urls.filter((u: unknown): u is string => typeof u === 'string')
          : undefined;
        const result = await submitToIndexNow(candidateUrls);
        res.status(result.ok ? 200 : result.status || 502).json(result);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid IndexNow request payload.';
        res.status(400).json({ detail: msg });
      }
    }
  );

  const INLINE_404_HTML =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Page Not Found (404) — LegalBates</title></head><body><h1>404 Page Not Found</h1><p>The requested page does not exist on LegalBates.</p><p><a href="/">Return to LegalBates</a></p></body></html>';

  const sendNotFound = (req: Request, res: Response, preferredHtmlPath?: string): void => {
    const acceptHeader = (req.headers.accept || '').toLowerCase();
    res.status(404);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    if (req.path.startsWith('/api/') || acceptHeader.includes('application/json')) {
      res.json({ error: 'Not Found', status: 404, path: req.path });
      return;
    }

    if (acceptHeader.includes('text/markdown') || acceptHeader.includes('text/x-markdown')) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.send(
        `# 404 Page Not Found\n\nThe requested path \`${req.path}\` does not exist on LegalBates (https://www.legalbates.com/).\n`
      );
      return;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const candidates = [
      preferredHtmlPath,
      path.join(__dirname, 'dist', '404.html'),
      path.join(__dirname, 'public', '404.html'),
    ].filter((p): p is string => Boolean(p));

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        res.sendFile(candidate);
        return;
      }
    }
    res.send(INLINE_404_HTML);
  };

  // Return real JSON 404 for any unmatched /api/* route regardless of HTTP method
  app.all('/api/*', (req: Request, res: Response) => {
    sendNotFound(req, res);
  });

  // Content negotiation for Accept: text/markdown and real HTTP 404 enforcement for missing pages
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    const reqPath = req.path;
    const normalizedPath = reqPath.length > 1 ? reqPath.replace(/\/+$/, '').toLowerCase() : '/';

    const aliasTargets: Record<string, string> = CONSOLIDATED_CANONICAL_MAP;
    const permanentlyRemovedGoneRoutes = new Set<string>(PERMANENTLY_REMOVED_GONE_ROUTES);
    if (aliasTargets[normalizedPath]) {
      res.redirect(301, aliasTargets[normalizedPath]);
      return;
    }
    if (permanentlyRemovedGoneRoutes.has(normalizedPath)) {
      res.status(410);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
      const goneHtmlPath = path.join(__dirname, 'public', '410.html');
      if (fs.existsSync(goneHtmlPath)) {
        res.sendFile(goneHtmlPath);
      } else {
        res.send(
          '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>410 Gone — LegalBates</title></head><body><h1>410 Gone</h1><p>This page has been permanently removed.</p></body></html>'
        );
      }
      return;
    }

    // 1. Serve Markdown representation when agent sends Accept: text/markdown on homepage or valid SPA pages
    const acceptHeader = (req.headers.accept || '').toLowerCase();
    if (
      VALID_SPA_PATHS.has(normalizedPath) &&
      (acceptHeader.includes('text/markdown') || acceptHeader.includes('text/x-markdown'))
    ) {
      const mdPath = path.join(__dirname, 'public', 'index.md');
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.sendFile(mdPath);
      return;
    }

    // 2. Allow Vite internal module/asset routes in development
    if (
      reqPath.startsWith('/@') ||
      reqPath.startsWith('/src/') ||
      reqPath.startsWith('/node_modules/') ||
      reqPath.startsWith('/dev-sw.js') ||
      reqPath.startsWith('/workbox-') ||
      reqPath.startsWith('/sw.js') ||
      reqPath.startsWith('/manifest.webmanifest')
    ) {
      next();
      return;
    }

    // 3. Allow known SPA routes
    if (VALID_SPA_PATHS.has(normalizedPath)) {
      next();
      return;
    }

    // 4. Allow existing static files strictly inside public/ or dist/
    const relPath = reqPath.replace(/^\/+/, '');
    const publicRoot = path.resolve(__dirname, 'public');
    const distRoot = path.resolve(__dirname, 'dist');
    const publicCandidate = path.resolve(publicRoot, relPath);
    const distCandidate = path.resolve(distRoot, relPath);
    const isSafePublicFile =
      publicCandidate.startsWith(publicRoot + path.sep) &&
      fs.existsSync(publicCandidate) &&
      fs.statSync(publicCandidate).isFile();
    const isSafeDistFile =
      distCandidate.startsWith(distRoot + path.sep) &&
      fs.existsSync(distCandidate) &&
      fs.statSync(distCandidate).isFile();
    if (isSafePublicFile || isSafeDistFile) {
      next();
      return;
    }

    // 5. Return a real HTTP 404 for any non-existent URL
    sendNotFound(req, res, path.join(publicRoot, '404.html'));
  });

  // Helper supporting Googlebot/AdsBot conditional crawl requests (If-None-Match / If-Modified-Since -> 304 Not Modified)
  const sendHtmlWithConditionalCache = (
    req: Request,
    res: Response,
    html: string,
    lastModifiedDate: Date
  ): void => {
    const etag = `"${crypto.createHash('sha256').update(html).digest('hex').slice(0, 24)}"`;
    const lastModifiedMs = Math.floor(lastModifiedDate.getTime() / 1000) * 1000;
    const lastModifiedHttp = new Date(lastModifiedMs).toUTCString();

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('ETag', etag);
    res.setHeader('Last-Modified', lastModifiedHttp);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=86400, stale-while-revalidate=86400, must-revalidate');

    const ifNoneMatch = req.headers['if-none-match'];
    if (typeof ifNoneMatch === 'string') {
      const clientTags = ifNoneMatch.split(',').map((t) => t.trim().replace(/^W\//, ''));
      if (clientTags.includes('*') || clientTags.includes(etag)) {
        res.status(304).end();
        return;
      }
    }

    const ifModifiedSince = req.headers['if-modified-since'];
    if (typeof ifModifiedSince === 'string') {
      const parsedSince = Date.parse(ifModifiedSince);
      if (!Number.isNaN(parsedSince) && lastModifiedMs <= parsedSince) {
        res.status(304).end();
        return;
      }
    }

    if (req.method === 'HEAD') {
      res.status(200).end();
      return;
    }
    res.status(200).send(html);
  };

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';

    // Serve a WebSocket-free @vite/client so cached pages or service workers never throw "WebSocket closed without opened"
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
      res.send(`import "/node_modules/vite/dist/client/env.mjs";
const sheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
const BaseHTMLElement = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
export class ErrorOverlay extends BaseHTMLElement {
  close() { if (typeof this.remove === "function") this.remove(); }
}
export function updateStyle(id, content) {
  if (!("document" in globalThis)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const reqPath = req.path;
      const normalizedPath =
        reqPath === '/index.html'
          ? '/'
          : reqPath.length > 1
          ? reqPath.replace(/\/+$/, '').toLowerCase()
          : '/';
      if (!VALID_SPA_PATHS.has(normalizedPath)) {
        // Return true HTTP 404 with custom 404.html for nonexistent page paths (never soft-404)
        const isAssetOrInternal =
          reqPath.startsWith('/@') ||
          reqPath.startsWith('/src/') ||
          reqPath.startsWith('/node_modules/') ||
          reqPath.startsWith('/api/') ||
          /\.[a-z0-9]{1,8}$/i.test(reqPath);
        if (!isAssetOrInternal) {
          sendNotFound(req, res, path.join(__dirname, 'public', '404.html'));
          return;
        }
        next();
        return;
      }
      // Enforce case-sensitive & non-trailing-slash canonical URLs via 301 redirect (IETF STD 66)
      if (reqPath !== normalizedPath) {
        res.redirect(301, normalizedPath);
        return;
      }
      try {
        const indexPath = path.join(__dirname, 'index.html');
        const rawTemplate = fs.readFileSync(indexPath, 'utf-8');
        const ratingSummary = normalizedPath === '/' ? loadServerRatingSummary() : undefined;
        const routeSpecificHtml = renderStaticRouteHtml(normalizedPath, rawTemplate, {
          ratingSummary,
        });
        const transformed = await vite.transformIndexHtml(req.originalUrl, routeSpecificHtml);
        const mtime = fs.statSync(indexPath).mtime;
        sendHtmlWithConditionalCache(req, res, transformed, mtime);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        index: false,
        etag: true,
        lastModified: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (filePath.endsWith('.xml') || filePath.endsWith('.txt')) {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );
    app.get('*', (req: Request, res: Response) => {
      const reqPath = req.path;
      const normalizedPath =
        reqPath === '/index.html'
          ? '/'
          : reqPath.length > 1
          ? reqPath.replace(/\/+$/, '').toLowerCase()
          : '/';

      // Return true HTTP 404 for nonexistent URLs to prevent soft-404s and infinite crawl spaces
      if (!VALID_SPA_PATHS.has(normalizedPath)) {
        sendNotFound(req, res, path.join(distPath, '404.html'));
        return;
      }

      // 301 redirect uppercase, trailing-slash, or /index.html variants to canonical lowercase path
      if (reqPath !== normalizedPath) {
        res.redirect(301, normalizedPath);
        return;
      }

      const routeStaticFile =
        normalizedPath === '/'
          ? path.join(distPath, 'index.html')
          : path.join(distPath, normalizedPath.slice(1), 'index.html');
      if (fs.existsSync(routeStaticFile)) {
        const html = fs.readFileSync(routeStaticFile, 'utf-8');
        const mtime = fs.statSync(routeStaticFile).mtime;
        if (normalizedPath === '/') {
          const ratingSummary = loadServerRatingSummary();
          if (ratingSummary.ratingCount > 0) {
            const hydratedHtml = renderStaticRouteHtml('/', html, { ratingSummary });
            sendHtmlWithConditionalCache(req, res, hydratedHtml, new Date());
            return;
          }
        }
        sendHtmlWithConditionalCache(req, res, html, mtime);
        return;
      }

      const baseIndexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(baseIndexPath)) {
        const rawTemplate = fs.readFileSync(baseIndexPath, 'utf-8');
        const ratingSummary = normalizedPath === '/' ? loadServerRatingSummary() : undefined;
        const routeSpecificHtml = renderStaticRouteHtml(normalizedPath, rawTemplate, {
          ratingSummary,
        });
        const mtime = fs.statSync(baseIndexPath).mtime;
        sendHtmlWithConditionalCache(req, res, routeSpecificHtml, mtime);
        return;
      }
      res.status(404).send('Not Found');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LegalBates full-stack server running on http://0.0.0.0:${PORT}`);
    if (process.env.NODE_ENV === 'production' && process.env.INDEXNOW_AUTO_SUBMIT === 'true') {
      notifyIndexNowAsync();
    }
  });
}

startServer();
