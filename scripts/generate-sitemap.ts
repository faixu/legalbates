import fs from 'node:fs';
import path from 'node:path';
import { buildSitemapXml, getSortedCanonicalSitemapRoutes } from '../src/utils/sitemapGenerator';

function main() {
  const rootDir = process.cwd();
  const routes = getSortedCanonicalSitemapRoutes();
  const sitemapXml = buildSitemapXml(routes);

  const publicSitemapPath = path.resolve(rootDir, 'public/sitemap.xml');
  fs.mkdirSync(path.dirname(publicSitemapPath), { recursive: true });
  fs.writeFileSync(publicSitemapPath, sitemapXml, 'utf-8');

  const distDir = path.resolve(rootDir, 'dist');
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  }

  console.log(`Generated public/sitemap.xml with ${routes.length} canonical URLs.`);
}

main();
