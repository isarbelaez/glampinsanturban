import { closeSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

export interface Size {
  width: number;
  height: number;
}

const FALLBACK: Size = { width: 1600, height: 1067 };
const cache = new Map<string, Size>();

function readHead(file: string, bytes = 65536): Buffer {
  const fd = openSync(file, 'r');
  try {
    const buf = Buffer.alloc(bytes);
    const n = readSync(fd, buf, 0, bytes, 0);
    return buf.subarray(0, n);
  } finally {
    closeSync(fd);
  }
}

function parse(b: Buffer): Size | null {
  // PNG
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  // WebP
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') {
      return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    }
    if (kind === 'VP8 ') {
      return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    }
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  // JPEG: walk segments until a SOF marker.
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = b[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

/** Real pixel size of an image served from /public (build/SSR time only). */
export function getImageSize(src: string): Size {
  const hit = cache.get(src);
  if (hit) return hit;
  let size = FALLBACK;
  try {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    let rel = decodeURIComponent(src.split('?')[0]);
    if (base && rel.startsWith(base + '/')) rel = rel.slice(base.length);
    size = parse(readHead(join(process.cwd(), 'public', rel))) ?? FALLBACK;
  } catch {
    // keep fallback
  }
  cache.set(src, size);
  return size;
}
