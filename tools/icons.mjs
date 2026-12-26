// Clean geometric paw-shield emblem rendered via pure Node zlib (zero external deps).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function sdEllipse(x, y, cx, cy, rx, ry, rot = 0) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const dx = x - cx, dy = y - cy;
  const px = dx * cos + dy * sin;
  const py = -dx * sin + dy * cos;
  const qx = px / rx, qy = py / ry;
  return (Math.hypot(qx, qy) - 1) * Math.min(rx, ry);
}
function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}
function drawIcon(size) {
  const bg = [47, 93, 70];        // Calm sage green #2f5d46
  const fg = [246, 244, 238];     // Warm paper #f6f4ee
  const ring = [116, 165, 138];   // Soft sage outline
  const data = Buffer.alloc((size * 3 + 1) * size);
  const aa = 1.25 / size;
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 3 + 1);
    data[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      // Subtle inner circular frame
      const distCenter = Math.hypot(u - 0.5, v - 0.5);
      const ringAlpha = clamp01(1 - Math.abs(distCenter - 0.39) / 0.018);
      let col = mix(bg, ring, ringAlpha * 0.45);
      // Minimalist balanced paw print (main pad + 4 toe pads)
      const main = sdEllipse(u, v, 0.50, 0.585, 0.145, 0.118, 0);
      const t1 = sdEllipse(u, v, 0.325, 0.445, 0.056, 0.072, -0.42);
      const t2 = sdEllipse(u, v, 0.435, 0.365, 0.056, 0.076, -0.15);
      const t3 = sdEllipse(u, v, 0.565, 0.365, 0.056, 0.076, 0.15);
      const t4 = sdEllipse(u, v, 0.675, 0.445, 0.056, 0.072, 0.42);
      const d = Math.min(main, t1, t2, t3, t4);
      const pawAlpha = clamp01(0.5 - d / aa);
      col = mix(col, fg, pawAlpha);
      const idx = rowStart + 1 + x * 3;
      data[idx] = col[0];
      data[idx + 1] = col[1];
      data[idx + 2] = col[2];
    }
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(size), number(size), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  writeFileSync(`icons/app-${n}.png`, drawIcon(n));
}
console.log('Generated paw icons: 180, 192, 512');
