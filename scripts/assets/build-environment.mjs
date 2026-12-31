// Запікає відбиття білої студії: шість граней куба та рівні розмиття для різної шорсткості (PMREM).
// У браузері цей розрахунок блокував би сторінку майже на секунду.
// Рівні рахує встановлена версія three, тому після її оновлення скрипт треба запустити знову.
// Потрібен запущений dev-сервер: npm run dev
import sharp from 'sharp';
import { launch } from './browser.mjs';

const url = process.env.CAPTURE_URL ?? 'http://localhost:5180/';
const browser = await launch();
const page = await browser.newPage();
await page.goto(new URL('/cv/', url).href);
const { levels, max } = await page.evaluate(async () => {
  const THREE = await import('/node_modules/three/build/three.module.js');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0.62, 0.64, 0.67);
  const panel = (color, intensity, position, [w, h], target) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...position);
    mesh.lookAt(...target);
    scene.add(mesh);
  };
  // Великі софтбокси зліва та згори, темні смуги з боків: без них світлий пластик губиться на білому.
  panel('#ffffff', 3.4, [-6, 6, 5], [6, 5], [0, 1, 0]);
  panel('#ffffff', 2.2, [1, 9, -1], [9, 6], [0, 0, 0]);
  panel('#f2f6ff', 1.6, [7, 4, 3], [2, 6], [0, 1, 0]);
  panel('#15161a', 1, [9, 1, -3], [5, 9], [0, 1, 0]);
  panel('#15161a', 1, [-9, 0, -3], [5, 7], [0, 1, 0]);
  panel('#2a2c31', 1, [0, 0.5, 9], [9, 3], [0, 1, 0]);

  const renderer = new THREE.WebGLRenderer();
  const target = new THREE.PMREMGenerator(renderer).fromScene(scene);
  const gl = renderer.getContext();
  const buffers = renderer.properties.get(target).__webglFramebuffer;
  let max = 0;
  const levels = target.texture.mipmaps.map(({ width: full }, lod) => {
    const size = full / 2;
    const faces = buffers.map((face) => {
      const half = new Uint16Array(full * full * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, face[lod]);
      gl.readPixels(0, 0, full, full, gl.RGBA, gl.HALF_FLOAT, half);
      const read = (x, y, k) => THREE.DataUtils.fromHalfFloat(half[(y * full + x) * 4 + k]);
      const bytes = [];
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++)
          for (let k = 0; k < 3; k++) {
            // Звичайні кубічні текстури дзеркальні щодо тих, які three малює сам.
            const fx = 2 * (size - 1 - x);
            const value = (read(fx, 2 * y, k) + read(fx + 1, 2 * y, k) + read(fx, 2 * y + 1, k) + read(fx + 1, 2 * y + 1, k)) / 4;
            max = Math.max(max, value);
            // Квадратний корінь зберігає плавні переходи в темних ділянках при 8 бітах на канал.
            bytes.push(Math.round(Math.sqrt(Math.min(1, value / 4)) * 255));
          }
      return bytes;
    });
    [faces[0], faces[1]] = [faces[1], faces[0]];
    return { size, faces };
  });
  return { levels, max };
});
await browser.close();

// Рівні йдуть згори вниз, грані зліва направо.
const width = levels[0].size * 6;
const height = levels.reduce((sum, { size }) => sum + size, 0);
let top = 0;
const tiles = levels.flatMap(({ size, faces }) => {
  const row = faces.map((bytes, face) => ({ input: Buffer.from(bytes), raw: { width: size, height: size, channels: 3 }, left: face * size, top }));
  top += size;
  return row;
});
const { size } = await sharp({ create: { width, height, channels: 3, background: '#000' } }).composite(tiles).webp({ lossless: true }).toFile('public/textures/environment.webp');
console.log(`environment.webp: ${width}×${height}, рівнів ${levels.length}, ${Math.round(size / 1024)} КБ, найбільша яскравість ${max.toFixed(2)}`);
