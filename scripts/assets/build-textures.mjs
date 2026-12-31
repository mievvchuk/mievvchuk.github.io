// Генерує текстури для PBR-матеріалів. Без аргументів запускає всі завдання паралельно, окремими процесами.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { fbm, mix, noise, smooth } from './noise.mjs';
import { keys, LAYOUT } from './keyboard-layout.mjs';

const OUT = 'public/textures';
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

const tasks = {
  /** Горіхова стільниця: дошки, річні кільця, пори, потертості лаку. */
  async wood() {
    const w = 2048;
    const h = 1024;
    const color = Buffer.alloc(w * h * 3);
    const rough = Buffer.alloc(w * h);
    const height = new Float32Array(w * h);
    const planks = 6;
    const dark = [58, 30, 15];
    const light = [146, 88, 47];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = (y / h) * planks;
        const plank = Math.floor(v);
        const edge = Math.min(v - plank, plank + 1 - v) * (h / planks);
        const px = x / w + plank * 3.7;
        const py = v - plank + plank * 11.3;
        const warp = fbm(px * 2.2, py * 1.6, 4, 3) * 2.4;
        const rings = Math.sin((py * 9 + warp * 5 + fbm(px * 6, py * 3, 3, 9) * 1.4) * 2.6) * 0.5 + 0.5;
        const fibre = noise(px * 26, py * 210, 21) * 0.6 + noise(px * 60, py * 420, 22) * 0.4;
        const pore = smooth(0.74, 0.92, noise(px * 48, py * 300, 31)) * smooth(0.3, 0.7, noise(px * 9, py * 30, 32));
        const tone = 0.18 + 0.48 * Math.pow(rings, 1.4) + 0.3 * fibre + (noise(plank, 7, 40) - 0.5) * 0.28;
        const shade = (1 - pore * 0.5) * mix(0.35, 1, smooth(0, 2.2, edge));
        const i = y * w + x;
        for (let c = 0; c < 3; c++) color[i * 3 + c] = Math.max(0, Math.min(255, mix(dark[c], light[c], tone) * shade));
        const wear = fbm((x / w) * 7, (y / h) * 4, 5, 55);
        const scratch = smooth(0.93, 1, noise(x * 0.012 + y * 0.2, y * 0.9 - x * 0.1, 61));
        rough[i] = 255 * Math.min(1, 0.3 + 0.26 * wear + 0.24 * pore + 0.1 * fibre + 0.12 * scratch);
        height[i] = fibre * 0.25 - pore * 0.9 - (1 - smooth(0, 2.5, edge)) * 2.4;
      }
    await Promise.all([
      raw(color, w, h, 3).webp({ quality: 80 }).toFile(`${OUT}/wood-color.webp`),
      raw(rough, w, h, 1).resize(1024, 512).webp({ quality: 72 }).toFile(`${OUT}/wood-rough.webp`),
      raw(normalMap(height, w, h, 1.1), w, h, 3).resize(1024, 512).webp({ quality: 78 }).toFile(`${OUT}/wood-normal.webp`),
    ]);
  },

  /** Зернистість литого пластику, безшовна. */
  async plastic() {
    const s = 512;
    const height = new Float32Array(s * s);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) height[y * s + x] = noise((x / s) * 128, (y / s) * 128, 5, 128) * 0.7 + noise((x / s) * 256, (y / s) * 256, 6, 256) * 0.5;
    await raw(normalMap(height, s, s, 0.55), s, s, 3).webp({ quality: 80 }).toFile(`${OUT}/plastic-normal.webp`);
  },

  /** Стара фарбована штукатурка. */
  async wall() {
    const s = 1024;
    const color = Buffer.alloc(s * s * 3);
    const height = new Float32Array(s * s);
    const base = [150, 132, 104];
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const u = x / s;
        const v = y / s;
        const roller = noise(u * 128, v * 128, 12, 128) * 0.6 + noise(u * 256, v * 256, 13, 256) * 0.4;
        const stain = fbm(u * 4, v * 4, 5, 14, 4);
        const i = y * s + x;
        height[i] = roller + fbm(u * 16, v * 16, 3, 15, 16) * 1.4;
        for (let c = 0; c < 3; c++) color[i * 3 + c] = base[c] * (0.8 + stain * 0.32 + (roller - 0.5) * 0.06);
      }
    await Promise.all([
      raw(color, s, s, 3).resize(512).webp({ quality: 74 }).toFile(`${OUT}/wall-color.webp`),
      raw(normalMap(height, s, s, 1.3), s, s, 3).resize(768).webp({ quality: 72 }).toFile(`${OUT}/wall-normal.webp`),
    ]);
  },

  /** Написи на клавішах: одна текстура на всю клавіатуру. */
  async keys() {
    const k = 84;
    const w = LAYOUT.w * k;
    const h = LAYOUT.h * k;
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const text = (t, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}">${esc(t)}</text>`;
    const caps = keys.map((key) => {
      const x = (key.x - key.w / 2) * k;
      const y = key.y * k;
      const left = x + k * 0.24;
      const pair = key.label.length > 1 && key.label.includes('|') ? (key.label === '||\\' ? ['|', '\\'] : key.label.split('|')) : null;
      const legend = pair
        ? text(pair[0], left, y + k * 0.42, k * 0.23) + text(pair[1], left, y + k * 0.7, k * 0.23)
        : text(key.label, left, y + k * (key.label.length === 1 ? 0.5 : 0.42), k * (key.label.length === 1 ? 0.31 : 0.165));
      return `<rect x="${x}" y="${y}" width="${key.w * k}" height="${key.h * k}" fill="${key.dark ? '#a99d82' : '#ddd1b0'}"/>${legend}`;
    });
    // Потертість на найуживаніших клавішах.
    const worn = keys.filter((key) => 'WASDE'.includes(key.label) && key.label).map((key) => `<ellipse cx="${key.x * k}" cy="${(key.y + 0.5) * k}" rx="${k * 0.26}" ry="${k * 0.2}" fill="#efe6cc" opacity=".5"/>`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#ddd1b0"/><g font-family="Arial" font-weight="600" fill="#2d2a24">${caps.join('')}</g>${worn.join('')}</svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(`${OUT}/keys.webp`);
  },

  /** Атлас паперу: ліворуч наліпка, праворуч етикетка дискети. */
  async paper() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512">
      <defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cf55"/><stop offset="1" stop-color="#f7e27a"/></linearGradient></defs>
      <rect width="512" height="512" fill="url(#n)"/>
      <g font-family="Segoe Print, Comic Sans MS, cursive" fill="#26336b" font-size="66"><text x="46" y="150" transform="rotate(-3 46 150)">не забути:</text><text x="60" y="262" transform="rotate(-2 60 262)">git push</text><path d="M62 290 C160 276 260 292 340 278" stroke="#26336b" stroke-width="6" fill="none"/></g>
      <rect x="512" width="512" height="512" fill="#ece8dc"/><rect x="512" width="512" height="92" fill="#b23a2e"/>
      <g stroke="#9aa6b8" stroke-width="4"><path d="M548 220H988M548 320H988M548 420H988"/></g>
      <g font-family="Segoe Print, Comic Sans MS, cursive" fill="#1f2a55" font-size="60"><text x="560" y="206">portfolio</text><text x="560" y="306">backup 2</text></g>
    </svg>`;
    await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(`${OUT}/paper.webp`);
  },
};

const requested = process.argv[2];
await mkdir(OUT, { recursive: true });
if (requested) await tasks[requested]();
else {
  const file = fileURLToPath(import.meta.url);
  const codes = await Promise.all(Object.keys(tasks).map((name) => new Promise((done) => spawn(process.execPath, [file, name], { stdio: 'inherit' }).on('exit', done))));
  if (codes.some(Boolean)) process.exit(1);
}
