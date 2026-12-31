// Будує ЕПТ-монітор, який видно з усіх боків. Результат: public/models/monitor.glb і public/textures/label.webp
// Одиниця довжини: 10 см. Підставка стоїть на y = 0, центр екрана в точці SCREEN.
import { writeFile, mkdir } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, meshopt, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { box, finish, loft, merge, put, turned } from './geo.mjs';

const SCREEN = [0, 2.62, 0];
const parts = { plastic: [], metal: [], paper: [], bulb: [] };
// Дрібні накладки не затіняють корпус: на рідких вершинах їхня тінь перетворюється на плями.
const details = new Set();
const add = (group, geometry, options) => parts[group].push(put(geometry, options));
const detail = (group, geometry, options) => {
  add(group, geometry, options);
  details.add(parts[group].at(-1));
};

const BEIGE = '#ded8c8';
const BEIGE_AGED = '#cfc8b5';
const SEAM = '#99927f';
const DARK = '#2b2a27';

/* Монітор */
{
  const at = SCREEN;
  add(
    'plastic',
    loft([
      { z: -0.2, w: 3.16, h: 2.38, r: 0.2 },
      { z: -0.02, w: 3.3, h: 2.52, r: 0.24 },
      { z: 0.07, w: 3.38, h: 2.6, r: 0.26 },
      { z: 0.12, w: 3.5, h: 2.72, r: 0.28 },
      { z: 0.14, w: 3.62, h: 2.86, r: 0.28, y: -0.02 },
      { z: 0.13, w: 3.98, h: 3.44, r: 0.26, y: -0.2 },
      { z: 0.09, w: 4.08, h: 3.54, r: 0.28, y: -0.2 },
      { z: 0.0, w: 4.14, h: 3.6, r: 0.3, y: -0.2 },
      { z: -0.55, w: 4.16, h: 3.62, r: 0.3, y: -0.2 },
      { z: -0.56, w: 4.1, h: 3.56, r: 0.28, y: -0.2 },
      { z: -0.6, w: 4.1, h: 3.56, r: 0.28, y: -0.2 },
      { z: -0.61, w: 4.15, h: 3.61, r: 0.3, y: -0.2 },
      { z: -1.1, w: 4.12, h: 3.58, r: 0.32, y: -0.2 },
      { z: -1.65, w: 4.0, h: 3.46, r: 0.38, y: -0.22 },
      { z: -2.1, w: 3.55, h: 3.1, r: 0.45, y: -0.28 },
      { z: -2.9, w: 2.95, h: 2.6, r: 0.42, y: -0.4 },
      { z: -3.7, w: 2.7, h: 2.35, r: 0.4, y: -0.48 },
      { z: -3.9, w: 2.55, h: 2.2, r: 0.35, y: -0.48 },
      { z: -3.95, w: 2.3, h: 1.95, r: 0.3, y: -0.48 },
    ], { corner: 8, edge: 10, crease: 0.45 }),
    { at, color: BEIGE },
  );
  // Чорна маска навколо кінескопа.
  add('plastic', loft([{ z: -0.1, w: 3.28, h: 2.5, r: 0.22 }, { z: -0.16, w: 3.1, h: 2.32, r: 0.2 }, { z: -0.4, w: 3.0, h: 2.2, r: 0.2 }], { capEnd: false }), { at, color: '#141412' });
  // Вентиляція зверху та з боків.
  for (let i = 0; i < 13; i++) detail('plastic', box(0.09, 0.02, 0.62, { r: 0.008, bevel: 0.008 }), { at: [-1.5 + i * 0.25, SCREEN[1] + 1.593, -1.02], color: DARK });
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) detail('plastic', box(0.02, 0.07, 0.7, { r: 0.008, bevel: 0.008 }), { at: [side * 2.066, SCREEN[1] + 0.7 - i * 0.16, -1.02], color: DARK });
  // Нижня панель: кнопки, живлення, індикатор, шильдик.
  const chin = SCREEN[1] - 1.64;
  for (let i = 0; i < 4; i++) add('plastic', box(0.2, 0.09, 0.08, { r: 0.03, bevel: 0.02 }), { at: [0.42 + i * 0.27, chin, 0.14], color: BEIGE_AGED });
  add('plastic', box(0.36, 0.2, 0.1, { r: 0.09, bevel: 0.03 }), { at: [1.66, chin, 0.15], color: BEIGE_AGED });
  add('plastic', box(0.42, 0.26, 0.04, { r: 0.12, bevel: 0.01 }), { at: [1.66, chin, 0.125], color: SEAM });
  add('bulb', box(0.07, 0.07, 0.05, { r: 0.03, bevel: 0.015 }), { at: [1.36, chin, 0.14], color: '#39ff5a' });
  add('metal', box(0.52, 0.13, 0.03, { r: 0.02, bevel: 0.01 }), { at: [-1.05, chin, 0.142], color: '#a8a8a4' });
  // Підставка: шийка та поворотний диск.
  add('plastic', loft([{ z: 0, w: 2.0, h: 1.7, r: 0.5 }, { z: 0.12, w: 1.7, h: 1.5, r: 0.5 }, { z: 0.42, w: 1.6, h: 1.4, r: 0.5 }], { capEnd: false, corner: 8 }), { at: [0, 0.22, -1.35], rot: [-Math.PI / 2, 0, 0], color: BEIGE_AGED });
  const disc = turned([[0, 0.24], [0.55, 0.24], [0.7, 0.24], [0.85, 0.24], [1.0, 0.24], [1.16, 0.225], [1.32, 0.2], [1.52, 0.12], [1.56, 0.05], [1.53, 0], [0, 0]], 72);
  add('plastic', disc.scale(1.04, 1, 0.94), { at: [0, 0, -1.3], color: BEIGE });
  // Дрібна вентиляція на горбі ззаду.
  for (let row = 0; row < 2; row++) for (let i = 0; i < 11; i++) detail('plastic', box(0.08, 0.02, 0.26, { r: 0.008, bevel: 0.008 }), { at: [-1 + i * 0.2, 3.475 - row * 0.092, -3.12 - row * 0.36], rot: [-0.25, 0, 0], color: DARK });

  /* Задня стінка */
  const rear = -3.95;
  for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) detail('plastic', box(0.07, 0.24, 0.02, { r: 0.03, bevel: 0.008 }), { at: [-0.88 + i * 0.16, 2.86 - row * 0.32, rear], color: DARK });
  // Ніша з роз'ємами: живлення та VGA.
  detail('plastic', box(1.86, 0.44, 0.03, { r: 0.05, bevel: 0.01 }), { at: [0, 1.5, rear], color: SEAM });
  detail('plastic', box(0.42, 0.32, 0.08, { r: 0.05, bevel: 0.015 }), { at: [0.6, 1.5, rear - 0.02], color: DARK });
  detail('plastic', box(0.3, 0.2, 0.02, { r: 0.04, bevel: 0.006 }), { at: [0.6, 1.5, rear - 0.062], color: '#0d0d0c' });
  for (const [x, y] of [[0.52, 1.48], [0.68, 1.48], [0.6, 1.54]]) detail('metal', box(0.025, 0.06, 0.03, { r: 0.005, bevel: 0.004 }), { at: [x, y, rear - 0.07], color: '#c9c9c4' });
  detail('metal', box(0.62, 0.24, 0.03, { r: 0.03, bevel: 0.008 }), { at: [-0.42, 1.5, rear - 0.02], color: '#b9bab8' });
  detail('plastic', box(0.36, 0.15, 0.07, { r: 0.05, bevel: 0.012 }), { at: [-0.42, 1.5, rear - 0.05], color: '#2b4fa8' });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) detail('plastic', box(0.018, 0.018, 0.01, { r: 0.004, bevel: 0.002 }), { at: [-0.53 + i * 0.05 + (row % 2) * 0.02, 1.54 - row * 0.04, rear - 0.087], color: '#0b1430' });
  for (const x of [-0.67, -0.17]) detail('metal', turned([[0, 0.06], [0.04, 0.06], [0.045, 0]], 6), { at: [x, 1.5, rear - 0.03], rot: [-Math.PI / 2, 0, 0], color: '#d6d6d2' });
  // Гвинти в кутах.
  for (const x of [-1.02, 1.02]) for (const y of [1.32, 2.98]) {
    detail('plastic', turned([[0, 0.012], [0.07, 0.012], [0.075, 0]], 24), { at: [x, y, rear], rot: [-Math.PI / 2, 0, 0], color: SEAM });
    detail('metal', turned([[0, 0.02], [0.045, 0.018], [0.05, 0]], 20), { at: [x, y, rear - 0.008], rot: [-Math.PI / 2, 0, 0], color: '#8d8d88' });
  }

  // Заводська табличка ззаду та шильдик спереду. Обидва малюнки лежать в одній текстурі.
  const decal = (w, h, [u0, v0, u1, v1]) => {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    return finish(g);
  };
  detail('paper', decal(1.02, 0.56, [0, 0.25, 1, 1]), { at: [0, 2.08, rear - 0.004], rot: [0, Math.PI, 0] });
  detail('paper', decal(0.5, 0.11, [0, 0, 1, 0.25]), { at: [-1.05, chin, 0.159] });
}

/* Кінескоп: опукле скло з власними UV */
const glass = (() => {
  const g = new THREE.PlaneGeometry(3.24, 2.46, 40, 30);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 1.62;
    const y = p.getY(i) / 1.23;
    p.setZ(i, -0.02 - 0.13 * (x * x * 0.6 + y * y * 0.4));
  }
  g.computeVertexNormals();
  return g.translate(...SCREEN);
})();

/* Запікання ambient occlusion променями */
const solids = merge(Object.entries(parts).filter(([name]) => name !== 'bulb').flatMap(([, list]) => list.filter((g) => !details.has(g)).map((g) => g.clone())));
const triangles = merge([solids]).attributes.position.array;

/** Ділить точки між ядрами процесора, лишаючи два вільними. */
async function occlusion(points, normals, samples, reach) {
  const count = points.length / 3;
  const threads = Math.max(1, Math.min(12, availableParallelism() - 1));
  const size = Math.ceil(count / threads);
  const chunks = await Promise.all(
    Array.from({ length: Math.ceil(count / size) }, (_, i) =>
      new Promise((resolve, reject) => {
        const part = (array) => Float32Array.from(array.slice(i * size * 3, (i + 1) * size * 3));
        const worker = new Worker(new URL('./ao-worker.mjs', import.meta.url), { workerData: { triangles, points: part(points), normals: part(normals), samples, reach } });
        worker.once('message', resolve).once('error', reject);
      }),
    ),
  );
  return chunks.flatMap((chunk) => Array.from(chunk));
}

/** Для чернеток: AO_SAMPLES=4 node scripts/assets/build-monitor.mjs */
const SAMPLES = Number(process.env.AO_SAMPLES ?? 24);

async function bakeVertices(g) {
  const { position, normal, color } = g.attributes;
  const unique = new Map();
  const points = [];
  const normals = [];
  const slot = Array.from({ length: position.count }, (_, i) => {
    const p = [position.getX(i), position.getY(i), position.getZ(i)];
    const n = [normal.getX(i), normal.getY(i), normal.getZ(i)];
    const id = `${p.map((c) => c.toFixed(2))},${n.map((c) => c.toFixed(1))}`;
    if (!unique.has(id)) {
      unique.set(id, unique.size);
      points.push(...p);
      normals.push(...n);
    }
    return unique.get(id);
  });
  console.log('AO, точок:', points.length / 3);
  const light = (await occlusion(points, normals, SAMPLES, 2.2)).map((ao) => 0.3 + 0.7 * Math.pow(ao, 1.2));
  slot.forEach((k, i) => color.setXYZ(i, color.getX(i) * light[k], color.getY(i) * light[k], color.getZ(i) * light[k]));
}

console.time('ao');
await mkdir('public/textures', { recursive: true });
await mkdir('public/models', { recursive: true });
const merged = {};
for (const [name, list] of Object.entries(parts)) {
  merged[name] = merge(list);
  if (name !== 'bulb') await bakeVertices(merged[name]);
}
console.timeEnd('ao');
merged.glass = glass;

// Коробкова проєкція UV: зерно пластику має однаковий масштаб на всіх деталях.
for (const name of ['plastic']) {
  const { position, normal, uv } = merged[name].attributes;
  for (let i = 0; i < position.count; i++) {
    const axis = [normal.getX(i), normal.getY(i), normal.getZ(i)].map(Math.abs);
    const main = axis.indexOf(Math.max(...axis));
    uv.setXY(i, (main === 0 ? position.getZ(i) : position.getX(i)) * 1.1, (main === 1 ? position.getZ(i) : position.getY(i)) * 1.1);
  }
}


/* Запис GLB */
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('monitor');
let count = 0;
for (const [name, g] of Object.entries(merged)) {
  const accessor = (attribute, type) => doc.createAccessor().setArray(new Float32Array(attribute.array)).setType(type).setBuffer(buffer);
  const primitive = doc.createPrimitive()
    .setAttribute('POSITION', accessor(g.attributes.position, 'VEC3'))
    .setAttribute('NORMAL', accessor(g.attributes.normal, 'VEC3'));
  if (!['metal', 'bulb'].includes(name)) primitive.setAttribute('TEXCOORD_0', accessor(g.attributes.uv, 'VEC2'));
  if (g.attributes.color) primitive.setAttribute('COLOR_0', accessor(g.attributes.color, 'VEC3'));
  if (g.index) primitive.setIndices(doc.createAccessor().setArray(new Uint32Array(g.index.array)).setType('SCALAR').setBuffer(buffer));
  primitive.setMaterial(doc.createMaterial(name));
  count += (g.index ?? g.attributes.position).count / 3;
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(primitive)));
}
await doc.transform(weld(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const glb = await io.writeBinary(doc);
await writeFile('public/models/monitor.glb', glb);
console.log(`monitor.glb: ${(glb.byteLength / 1024).toFixed(0)} КБ, ${count} трикутників`);

/* Табличка та шильдик */
const bars = Array.from({ length: 46 }, (_, i) => `<rect x="${640 + i * 7}" y="236" width="${[2, 4, 3, 5][(i * 7 + (i >> 2)) % 4]}" height="84"/>`).join('');
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="750" font-family="Arial, sans-serif">
  <rect width="1024" height="562" fill="#eceae2"/><rect x="14" y="14" width="996" height="534" fill="none" stroke="#55534c" stroke-width="4"/>
  <g fill="#23221f"><text x="44" y="96" font-size="68" font-weight="700">RE:BOOT</text><text x="980" y="92" font-size="40" text-anchor="end">17″ Color Monitor</text>
  <rect x="44" y="124" width="936" height="4"/>
  <text x="44" y="188" font-size="38">Model: CRT-17 PE</text><text x="44" y="242" font-size="38">AC 100–240 V, 50/60 Hz, 1.5 A</text><text x="44" y="296" font-size="38">Designed in Ukraine</text>${bars}
  <rect x="44" y="352" width="936" height="4"/>
  <text x="44" y="412" font-size="34">CAUTION: high imagination inside.</text><text x="44" y="460" font-size="34">Do not open without git commit.</text><text x="44" y="508" font-size="34">No user-serviceable bugs.</text></g>
  <rect y="562" width="1024" height="188" fill="#c4c4bf"/><text x="512" y="694" font-size="118" font-weight="700" letter-spacing="14" text-anchor="middle" fill="#2b2b29">RE:BOOT</text>
</svg>`)).webp({ quality: 86 }).toFile('public/textures/label.webp');
