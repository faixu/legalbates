import {
  INDEXABLE_CANONICAL_SITEMAP_ROUTES,
  PERMANENTLY_REMOVED_GONE_ROUTES,
} from '../src/data/seoRoutesRegistry';
import { submitToIndexNow } from '../src/utils/indexNow';

async function main() {
  const rawArgs = process.argv.slice(2).map((arg) => arg.trim()).filter(Boolean);
  const includeRemoved = rawArgs.includes('--include-removed');
  const explicitUrls = rawArgs.filter((arg) => arg !== '--include-removed');
  const urlsToSubmit =
    explicitUrls.length > 0
      ? explicitUrls
      : includeRemoved
        ? [...INDEXABLE_CANONICAL_SITEMAP_ROUTES, ...PERMANENTLY_REMOVED_GONE_ROUTES]
        : undefined;
  const result = await submitToIndexNow(urlsToSubmit);
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
