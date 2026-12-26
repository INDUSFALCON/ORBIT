import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const SIZE = 256;
const pixels = Buffer.alloc(SIZE * SIZE * 4);

function setPixel(x, y, r, g, b, a = 255) {
  const idx = (y * SIZE + x) * 4;
  pixels[idx] = r;
  pixels[idx + 1] = g;
  pixels[idx + 2] = b;
  pixels[idx + 3] = a;
}

function blendPixel(x, y, r, g, b, alpha) {
  const idx = (y * SIZE + x) * 4;
  const srcA = Math.max(0, Math.min(1, alpha));
  const dstA = pixels[idx + 3] / 255;
  const outA = srcA + dstA * (1 - srcA);
  if (outA <= 0) return;
  pixels[idx] = Math.round((r * srcA + pixels[idx] * dstA * (1 - srcA)) / outA);
  pixels[idx + 1] = Math.round((g * srcA + pixels[idx + 1] * dstA * (1 - srcA)) / outA);
  pixels[idx + 2] = Math.round((b * srcA + pixels[idx + 2] * dstA * (1 - srcA)) / outA);
  pixels[idx + 3] = Math.round(outA * 255);
}

// Draw dark charcoal squircle with subtle purple orbital ring
const cx = SIZE / 2;
const cy = SIZE / 2;
const half = 114;
const corner = 44;

for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const dx = Math.max(Math.abs(x - cx) - (half - corner), 0);
    const dy = Math.max(Math.abs(y - cy) - (half - corner), 0);
    const dist = Math.hypot(dx, dy) - corner;
    if (dist <= 1) {
      const aa = Math.max(0, Math.min(1, 1 - dist));
      // Subtle radial depth inside squircle
      const rDist = Math.hypot(x - cx, y - cy) / 140;
      const bgR = Math.round(24 - rDist * 10);
      const bgG = Math.round(22 - rDist * 9);
      const bgB = Math.round(38 - rDist * 18);
      setPixel(x, y, bgR, bgG, bgB, Math.round(aa * 255));

      // Subtle border ring
      if (dist > -2.5) {
        blendPixel(x, y, 139, 92, 246, 0.35 * aa);
      }

      // Outer orbital ring
      const orbitDist = Math.abs(Math.hypot(x - cx, y - cy) - 62);
      if (orbitDist < 9) {
        const ringAlpha = Math.max(0, Math.min(1, (9 - orbitDist) / 2.5));
        blendPixel(x, y, 139, 92, 246, ringAlpha);
      }

      // Tilted orbit highlight dot
      const dotDist = Math.hypot(x - (cx + 44), y - (cy - 44));
      if (dotDist < 12) {
        const dotAlpha = Math.max(0, Math.min(1, (12 - dotDist) / 2));
        blendPixel(x, y, 216, 180, 254, dotAlpha);
      }

      // Center core dot
      const coreDist = Math.hypot(x - cx, y - cy);
      if (coreDist < 20) {
        const coreAlpha = Math.max(0, Math.min(1, (20 - coreDist) / 2));
        blendPixel(x, y, 236, 236, 242, coreAlpha);
      }
    }
  }
}

// CRC32 helper for PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

const rawRows = Buffer.alloc((SIZE * 4 + 1) * SIZE);
for (let y = 0; y < SIZE; y++) {
  const rowOffset = y * (SIZE * 4 + 1);
  rawRows[rowOffset] = 0; // Filter None
  pixels.copy(rawRows, rowOffset + 1, y * SIZE * 4, (y + 1) * SIZE * 4);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0);
ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(rawRows)),
  chunk('IEND', Buffer.alloc(0)),
]);

const outPath = path.resolve('resources/icons/icon.png');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, png);
console.log('Generated icon:', outPath);
