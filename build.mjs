import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const entries = ['index.html', '.nojekyll', 'css', 'js', 'assets'];

for (const entry of entries) {
  const src = path.join(__dirname, entry);
  const dest = path.join(distDir, entry);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dest, { recursive: true });
  }
}

console.log('Pure static website copied cleanly to dist/');
