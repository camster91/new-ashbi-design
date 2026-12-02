import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Phones show gallery images ~380px wide at 1.75–3x, so they need ~650–800px.
// Without an 800w step between 640w and 1200w they all download the 1200w file.
const STEP = 800;
const file = 'src/data/portfolio-assets.json';
const assets = JSON.parse(await readFile(file, 'utf8'));
let added = 0;
for (const images of Object.values(assets)) {
  for (const image of images) {
    if (!image.srcset || image.width <= STEP) continue;
    const entries = image.srcset.split(',').map(entry => {
      const [src, w] = entry.trim().split(/\s+/);
      return { src, width: Number.parseInt(w, 10) };
    });
    if (entries.some(entry => entry.width === STEP)) continue;
    const largest = entries.reduce((a, b) => (b.width > a.width ? b : a));
    if (!largest.src.startsWith('/images/ashbi/') || largest.src.includes('..')) throw new Error(`Invalid gallery path: ${largest.src}`);
    // gallery/x-1620.webp -> gallery/x-800.webp; commerce/x.webp -> commerce/x-800.webp
    const output = largest.src.replace(/(-\d+)?\.(webp|png|jpe?g)$/, `-${STEP}.webp`);
    await sharp(path.join('public', largest.src)).resize({ width: STEP }).webp({ quality: 78, effort: 6 }).toFile(path.join('public', output));
    entries.push({ src: output, width: STEP });
    image.srcset = entries.sort((a, b) => a.width - b.width).map(entry => `${entry.src} ${entry.width}w`).join(', ');
    added++;
  }
}
await writeFile(file, `${JSON.stringify(assets, null, 2)}\n`);
console.log(`Added ${STEP}w gallery variants for ${added} images.`);
