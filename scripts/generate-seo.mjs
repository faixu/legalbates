import fs from 'fs';
import path from 'path';

const SITE_URL = process.env.VITE_SITE_URL || 'https://legalbates.com';
const distDir = path.resolve('dist');

const routes = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/bates-stamp-court-exhibits', changefreq: 'monthly', priority: 0.8 },
  { path: '/discovery-production-bates-numbering', changefreq: 'monthly', priority: 0.8 },
  { path: '/redact-ssn-and-pii-pdf', changefreq: 'monthly', priority: 0.8 },
  { path: '/confidential-stamp-pdf', changefreq: 'monthly', priority: 0.8 },
  { path: '/financial-document-redaction', changefreq: 'monthly', priority: 0.8 },
  { path: '/hipaa-medical-records-redaction', changefreq: 'monthly', priority: 0.8 },
  { path: '/paralegal-exhibit-generator', changefreq: 'monthly', priority: 0.8 },
  { path: '/privacy-policy', changefreq: 'yearly', priority: 0.5 },
  { path: '/terms-of-service', changefreq: 'yearly', priority: 0.5 },
  { path: '/about', changefreq: 'yearly', priority: 0.5 },
  { path: '/contact', changefreq: 'yearly', priority: 0.5 },
];

const today = new Date().toISOString().split('T')[0];

// Generate sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${routes
  .map(
    (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${route.path}" />
  </url>`
  )
  .join('\n')}
</urlset>`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap);
console.log('✓ Generated sitemap.xml');

// Generate robots.txt
const robots = `# LegalBates robots.txt
# Generated on ${today}

User-agent: *
Allow: /

# Sitemap
Sitemap: ${SITE_URL}/sitemap.xml

# Host
Host: ${SITE_URL.replace('https://', '')}

# Crawl-delay (optional, be respectful)
Crawl-delay: 10

# Disallow nothing - all pages are public
`;

fs.writeFileSync(path.join(distDir, 'robots.txt'), robots);
console.log('✓ Generated robots.txt');

console.log('\nSEO files generated successfully!');
console.log(`Site URL: ${SITE_URL}`);