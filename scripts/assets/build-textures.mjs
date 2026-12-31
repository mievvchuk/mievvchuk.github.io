// Генерує зернисту поверхню литого пластику: public/textures/plastic-normal.webp
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { noise } from './noise.mjs';

const raw = (data, w, h, channels) => sharp(data, { raw: { width: w, height: h, channels } });

/** Карта нормалей із функції висоти. */
function normalMap(height, w, h, strength) {
  const data = Buffer.alloc(w * h * 3);
  const at = (x, y) => height[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 3;
      data[i] = (dx / len) * 127.5 + 127.5;
      data[i + 1] = (dy / len) * 127.5 + 127.5;
      data[i + 2] = (1 / len) * 127.5 + 127.5;
    }
  return data;
}

// Розмір шуму кратний розміру текстури, тому шви не помітні.
const s = 512;
const height = new Float32Array(s * s);
for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) height[y * s + x] = noise((x / s) * 128, (y / s) * 128, 5, 128) * 0.7 + noise((x / s) * 256, (y / s) * 256, 6, 256) * 0.5;
await mkdir('public/textures', { recursive: true });
await raw(normalMap(height, s, s, 0.55), s, s, 3).webp({ quality: 80 }).toFile('public/textures/plastic-normal.webp');
