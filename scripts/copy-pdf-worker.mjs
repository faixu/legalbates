import fs from 'fs';
import path from 'path';

const source = path.resolve('node_modules/pdfjs-dist/build/pdf.worker.min.mjs');
const dest = path.resolve('public/pdf.worker.min.mjs');

try {
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, dest);
    console.log('✓ Copied pdf.worker.min.mjs to public/');
  } else {
    console.error('✗ Source pdf.worker.min.mjs not found at:', source);
    process.exit(1);
  }
} catch (err) {
  console.error('✗ Failed to copy pdf.worker.min.mjs:', err.message);
  process.exit(1);
}