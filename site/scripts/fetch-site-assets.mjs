// One-off: downloads the page images (headers, portraits, book photos) from the live WordPress site
// into public/assets so the new site no longer depends on it. Run while the old site is still online,
// then commit public/assets.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/assets');
const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'data/assets-manifest.json'), 'utf8'));
await fs.mkdir(OUT, { recursive: true });
let ok = 0, fail = 0;
for (const url of manifest) {
  const file = path.join(OUT, decodeURIComponent(url.split('/').pop()));
  try { await fs.access(file); ok++; continue; } catch {}
  const res = await fetch(url);
  if (!res.ok) { console.warn(`✗ ${res.status} ${url}`); fail++; continue; }
  await fs.writeFile(file, Buffer.from(await res.arrayBuffer())); ok++; console.log(`✓ ${path.basename(file)}`);
}
console.log(`${ok} ready, ${fail} failed.`);
