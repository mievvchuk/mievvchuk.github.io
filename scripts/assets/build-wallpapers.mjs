// Малює шпалери: пагорб під небом у трьох настроях. Кожен варіант рахує окремий процес.
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { fbm, mix, noise, smooth } from './noise.mjs';

const W = 1600;
const H = 1000;

const looks = {
  hill: { top: [38, 98, 196], low: [168, 208, 246], cloud: [255, 255, 255], cloudShade: [186, 206, 232], grassFar: [128, 178, 62], grassNear: [58, 128, 26], sun: [244, 240, 128], cover: 0.53, stars: 0 },
  evening: { top: [70, 78, 138], low: [250, 178, 112], cloud: [255, 206, 158], cloudShade: [152, 96, 118], grassFar: [142, 122, 52], grassNear: [52, 60, 26], sun: [255, 190, 90], cover: 0.5, stars: 0 },
  night: { top: [6, 13, 34], low: [44, 72, 118], cloud: [88, 112, 158], cloudShade: [22, 36, 68], grassFar: [30, 58, 58], grassNear: [8, 22, 26], sun: [120, 156, 190], cover: 0.56, stars: 1 },
};

/** Лінія горизонту: пологий пагорб праворуч і далекий схил ліворуч. */
const near = (u) => 0.6 - 0.115 * Math.exp(-Math.pow((u - 0.66) / 0.42, 2)) + 0.05 * Math.pow(1 - u, 2) + 0.006 * (fbm(u * 6, 2, 3, 71) - 0.5);
const far = (u) => 0.575 - 0.05 * Math.exp(-Math.pow((u - 0.12) / 0.3, 2)) + 0.012 * (fbm(u * 9, 5, 3, 81) - 0.5);

async function render(name) {
  const look = looks[name];
  const data = Buffer.alloc(W * H * 3);
  const c = [0, 0, 0];
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const horizon = near(u);
      const ridge = far(u);
      if (v < Math.min(horizon, ridge)) {
        const t = Math.pow(v / 0.6, 1.25);
        for (let i = 0; i < 3; i++) c[i] = mix(look.top[i], look.low[i], t);
        if (look.stars) {
          const cell = noise(x * 0.9, y * 0.9, 91);
          const star = smooth(0.982, 1, cell) * (1 - t);
          for (let i = 0; i < 3; i++) c[i] += star * 210;
        }
        // Хмари в перспективі: ближче до горизонту вони пласкіші й дрібніші.
        const depth = 1 / (0.72 - v);
        const px = (u - 0.5) * depth * 1.15 + 4;
        const py = depth * 1.5;
        const warp = fbm(px * 1.3, py * 1.3, 3, 5) * 0.7;
        const body = fbm(px * 1.25 + warp, py * 1.5 + warp * 0.6, 6, 7);
        const density = smooth(look.cover, look.cover + 0.2, body) * smooth(0, 0.12, v + 0.05) * (1 - smooth(0.52, 0.6, v) * 0.5);
        const lit = smooth(-0.05, 0.07, body - fbm(px * 1.25 + warp + 0.06, py * 1.5 + warp * 0.6 + 0.12, 5, 7));
        for (let i = 0; i < 3; i++) c[i] = mix(c[i], mix(look.cloudShade[i], look.cloud[i], 0.42 + 0.58 * lit), density * 0.93);
      } else {
        const front = v >= horizon;
        const edge = front ? horizon : ridge;
        const d = (v - edge) / (1 - edge);
        const scale = 1 / (0.05 + d * 0.95);
        const gx = u * W * 0.032 * scale;
        const gy = d * 130;
        // Травинки: витягнутий по вертикалі шум, крупніший на передньому плані.
        const blade = noise(gx * 6, gy * 1.6, 41) * 0.55 + noise(gx * 13, gy * 3.4, 42) * 0.45;
        const patch = fbm(u * 5 + d, d * 5, 4, 45);
        const sweep = smooth(0.25, 0.8, fbm(u * 2.2 - d * 0.8, d * 2.4 + u, 3, 49));
        const t = front ? Math.min(1, Math.pow(d, 0.62) * 1.05) : 0;
        for (let i = 0; i < 3; i++) {
          let g = mix(look.grassFar[i], look.grassNear[i], t);
          g *= 0.76 + blade * (0.2 + 0.34 * t) + (patch - 0.5) * 0.34;
          g = mix(g, look.sun[i] * 0.72, sweep * 0.24 * (1 - t * 0.7));
          if (!front) g = mix(g, look.low[i], 0.42);
          c[i] = mix(g, look.low[i], Math.exp(-d * 26) * 0.24);
        }
      }
      const grain = (noise(x * 1.7, y * 1.7, 99) - 0.5) * 3;
      const o = (y * W + x) * 3;
      for (let i = 0; i < 3; i++) data[o + i] = Math.max(0, Math.min(255, c[i] + grain));
    }
  }
  const image = sharp(data, { raw: { width: W, height: H, channels: 3 } });
  await Promise.all([
    image.clone().webp({ quality: 74 }).toFile(`public/wallpapers/${name}.webp`),
    image.clone().resize(160).webp({ quality: 70 }).toFile(`public/wallpapers/${name}-thumb.webp`),
  ]);
}

const requested = process.argv[2];
await mkdir('public/wallpapers', { recursive: true });
if (requested) await render(requested);
else {
  const file = fileURLToPath(import.meta.url);
  const codes = await Promise.all(Object.keys(looks).map((name) => new Promise((done) => spawn(process.execPath, [file, name], { stdio: 'inherit' }).on('exit', done))));
  if (codes.some(Boolean)) process.exit(1);
}
