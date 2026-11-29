// Re-encodes heavy photos in public/images in place (same name and format, so no reference
// changes): long side capped at 1600 px, and the file is only replaced when the result is smaller.
// Run it after adding client photos: `node scripts/optimize-images.mjs`.
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/images';
// Hero layers are exported by scripts/hero-layers.py at their own sizes; videos are not images.
// portada.webp is only the source of the home social image, kept at full size.
const SKIP = new Set(['hero', 'Videos', 'icons', 'portada.webp']);
const MIN_BYTES = 150 * 1024;
const MAX_SIDE = 1600;
// The logo is shown at 80 px at most, so 3x that covers high-density screens.
const LIMITS = { 'logo.png': 240 };

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP.has(entry.name)) yield* walk(full);
    } else if (!SKIP.has(entry.name) && /\.(jpe?g|png|webp)$/i.test(entry.name)) {
      yield full;
    }
  }
}

const encoders = {
  '.jpg': (img) => img.jpeg({ quality: 78, mozjpeg: true }),
  '.jpeg': (img) => img.jpeg({ quality: 78, mozjpeg: true }),
  '.webp': (img) => img.webp({ quality: 74, effort: 6 }),
  '.png': (img) => img.png({ palette: true, quality: 80, effort: 10 }),
};

let saved = 0;
for await (const file of walk(ROOT)) {
  // Palette PNG suits the flat logo but bands photos: convert photo PNGs to WebP by hand instead.
  if (path.extname(file).toLowerCase() === '.png' && !LIMITS[path.basename(file)]) continue;
  const before = (await stat(file)).size;
  if (before < MIN_BYTES && !LIMITS[path.basename(file)]) continue;
  const side = LIMITS[path.basename(file)] ?? MAX_SIDE;
  const input = await readFile(file);
  const resized = sharp(input)
    .rotate()
    .resize({ width: side, height: side, fit: 'inside', withoutEnlargement: true });
  const output = await encoders[path.extname(file).toLowerCase()](resized).toBuffer();
  // Under 10% smaller means it was already optimized: re-encoding again would only lose quality.
  if (output.length > before * 0.9) continue;
  await writeFile(file, output);
  saved += before - output.length;
  console.log(`${Math.round(before / 1024)} -> ${Math.round(output.length / 1024)} KB  ${file}`);
}
console.log(`saved ${Math.round(saved / 1024)} KB`);
