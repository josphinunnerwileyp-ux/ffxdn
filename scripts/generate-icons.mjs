import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

// CRC32 lookup table for PNG chunks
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

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0))
  ]);
}

function pointInTri(px, py, ax, ay, bx, by, cx, cy) {
  const s = (ax - cx) * (py - cy) - (ay - cy) * (px - cx);
  const t = (bx - ax) * (py - ay) - (by - ay) * (px - ay);
  if ((s < 0) !== (t < 0) && s !== 0 && t !== 0) return false;
  const d = (cx - bx) * (py - by) - (cy - by) * (px - bx);
  return d === 0 || (d < 0) === (s + t <= 0);
}

function inRoundedRect(x, y, rx, ry, rw, rh, r) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + r, Math.min(x, rx + rw - r));
  const cy = Math.max(ry + r, Math.min(y, ry + rh - r));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const s = size / 180;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / s;
      const v = y / s;
      const t = (u + v) / 360;

      // Dark-to-emerald diagonal gradient (#0d1117 -> #064e3b -> #047857)
      let r = Math.round(13 + t * (6 - 13) + Math.pow(t, 2.2) * 18);
      let g = Math.round(17 + t * (78 - 17) + Math.pow(t, 2) * 85);
      let b = Math.round(23 + t * (59 - 23) + Math.pow(t, 2) * 65);
      let a = 255;

      // Subtle inner glow border
      const distCenter = Math.hypot(u - 90, v - 96);
      if (distCenter < 72) {
        const glow = (1 - distCenter / 72) * 0.18;
        r = Math.min(255, Math.round(r + 0 * glow));
        g = Math.min(255, Math.round(g + 230 * glow));
        b = Math.min(255, Math.round(b + 118 * glow));
      }

      // Barbell plates + bar (centered slightly lower for lightning bolt)
      const inBarbell =
        inRoundedRect(u, v, 28, 76, 13, 46, 4) ||
        inRoundedRect(u, v, 45, 64, 16, 70, 5) ||
        inRoundedRect(u, v, 61, 92, 58, 14, 4) ||
        inRoundedRect(u, v, 119, 64, 16, 70, 5) ||
        inRoundedRect(u, v, 139, 76, 13, 46, 4);

      if (inBarbell) {
        r = 248;
        g = 250;
        b = 252;
      }

      // Lightning bolt above barbell (#fde047)
      const inBolt =
        pointInTri(u, v, 98, 22, 74, 54, 92, 54) ||
        pointInTri(u, v, 89, 50, 108, 46, 81, 82);

      if (inBolt) {
        r = 253;
        g = 224;
        b = 71;
      }

      const idx = (y * size + x) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = a;
    }
  }
  return encodePNG(size, size, buf);
}

const specs = [
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 }
];

for (const spec of specs) {
  const png = renderIcon(spec.size);
  fs.writeFileSync(path.join(outDir, spec.file), png);
}

// Sync 1024x1024 iOS native AppIcon if Capacitor ios/ exists
const iosIconPath = path.resolve(
  process.cwd(),
  'ios',
  'App',
  'App',
  'Assets.xcassets',
  'AppIcon.appiconset',
  'AppIcon-512@2x.png'
);
if (fs.existsSync(path.dirname(iosIconPath))) {
  fs.writeFileSync(iosIconPath, renderIcon(1024));
}

console.log('Generated PNG icons in public/icons/:', specs.map((s) => s.file).join(', '));
