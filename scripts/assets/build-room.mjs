// Будує кімнату: монітор, системний блок, клавіатуру, мишу, лампу, стіл. Результат: public/models/room.glb
// Одиниця довжини: 10 см. Поверхня столу лежить на y = 0, центр екрана в точці SCREEN.
import { writeFile, mkdir } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, meshopt, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { box, finish, lathe, loft, merge, put, rod, tube, turned } from './geo.mjs';
import { keys, LAYOUT } from './keyboard-layout.mjs';

const SCREEN = [0, 2.62, 0];
const parts = { plastic: [], keys: [], metal: [], enamel: [], cable: [], paper: [], desk: [], bulb: [] };
const add = (group, geometry, options) => parts[group].push(put(geometry, options));

// Пластик пожовк нерівномірно, тому відтінки трохи різні.
const BEIGE = '#d9cba6';
const BEIGE_AGED = '#cfbd90';
const BEIGE_TOWER = '#d6cab0';
const SEAM = '#8d8163';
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
  for (let i = 0; i < 13; i++) add('plastic', box(0.09, 0.02, 0.62, { r: 0.008, bevel: 0.008 }), { at: [-1.5 + i * 0.25, SCREEN[1] + 1.593, -1.02], color: DARK });
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) add('plastic', box(0.02, 0.07, 0.7, { r: 0.008, bevel: 0.008 }), { at: [side * 2.066, SCREEN[1] + 0.7 - i * 0.16, -1.02], color: DARK });
  // Нижня панель: кнопки, живлення, індикатор, шильдик.
  const chin = SCREEN[1] - 1.64;
  for (let i = 0; i < 4; i++) add('plastic', box(0.2, 0.09, 0.08, { r: 0.03, bevel: 0.02 }), { at: [0.42 + i * 0.27, chin, 0.14], color: BEIGE_AGED });
  add('plastic', box(0.36, 0.2, 0.1, { r: 0.09, bevel: 0.03 }), { at: [1.66, chin, 0.15], color: BEIGE_AGED });
  add('plastic', box(0.42, 0.26, 0.04, { r: 0.12, bevel: 0.01 }), { at: [1.66, chin, 0.125], color: SEAM });
  add('bulb', box(0.07, 0.07, 0.05, { r: 0.03, bevel: 0.015 }), { at: [1.36, chin, 0.14], color: '#39ff5a' });
  add('metal', box(0.52, 0.13, 0.03, { r: 0.02, bevel: 0.01 }), { at: [-1.05, chin, 0.142], color: '#a8a8a4' });
  // Підставка: шийка та поворотний диск.
  add('plastic', loft([{ z: 0, w: 2.0, h: 1.7, r: 0.5 }, { z: 0.12, w: 1.7, h: 1.5, r: 0.5 }, { z: 0.42, w: 1.6, h: 1.4, r: 0.5 }], { capEnd: false, corner: 8 }), { at: [0, 0.22, -1.35], rot: [-Math.PI / 2, 0, 0], color: BEIGE_AGED });
  const disc = turned([[0, 0.24], [1.0, 0.24], [1.32, 0.2], [1.52, 0.12], [1.56, 0.05], [1.53, 0], [0, 0]], 72);
  add('plastic', disc.scale(1.04, 1, 0.94), { at: [0, 0, -1.3], color: BEIGE });
  // Наліпка на рамці.
  const note = new THREE.PlaneGeometry(0.62, 0.62, 8, 8);
  const p = note.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.pow(Math.max(0, 0.5 - p.getY(i) / 0.62), 2.4) + 0.012 * p.getX(i));
  const uv = note.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i));
  add('paper', finish(note, 1), { at: [-1.86, SCREEN[1] - 1.42, 0.16], rot: [0, 0, 0.07] });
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

/* Системний блок */
{
  const x = -4.35;
  const h = 4.25;
  const y = h / 2 + 0.06;
  const front = 0.15;
  const F = (px, py, pz = 0) => [x + px, y + py, front + pz];
  add('plastic', box(1.9, h, 4.1, { r: 0.05, bevel: 0.04, edge: 6 }), { at: [x, y, front - 2.2], color: BEIGE_TOWER });
  add('plastic', loft([
    { z: 0.05, w: 1.66, h: h - 0.26, r: 0.11 },
    { z: 0.05, w: 1.72, h: h - 0.2, r: 0.12 },
    { z: 0.03, w: 1.84, h: h - 0.08, r: 0.14 },
    { z: -0.05, w: 1.94, h: h + 0.02, r: 0.12 },
    { z: -0.26, w: 1.96, h: h + 0.04, r: 0.08 },
  ], { capStart: true, edge: 10 }), { at: [x, y, front], color: BEIGE });
  // Відсіки 5,25″: CD-ROM і дві заглушки.
  add('plastic', box(1.52, 1.42, 0.04, { r: 0.04, bevel: 0.01 }), { at: F(0, 1.25, 0.04), color: SEAM });
  for (let i = 0; i < 3; i++) add('plastic', box(1.46, 0.42, 0.07, { r: 0.02, bevel: 0.02 }), { at: F(0, 1.7 - i * 0.46, 0.055), color: i === 0 ? BEIGE_AGED : BEIGE });
  add('plastic', box(1.3, 0.13, 0.03, { r: 0.02, bevel: 0.01 }), { at: F(0, 1.78, 0.095), color: BEIGE });
  add('plastic', box(1.32, 0.012, 0.03, { r: 0.004, bevel: 0.003 }), { at: F(0, 1.705, 0.09), color: DARK });
  add('plastic', box(0.15, 0.07, 0.05, { r: 0.015, bevel: 0.012 }), { at: F(0.56, 1.59, 0.095), color: BEIGE });
  add('plastic', box(0.05, 0.03, 0.02, { r: 0.01, bevel: 0.005 }), { at: F(0.34, 1.59, 0.092), color: '#c98a2b' });
  add('plastic', lathe([[0, 0], [0.035, 0], [0.035, 0.02], [0, 0.02]], 16), { at: F(-0.55, 1.59, 0.085), rot: [Math.PI / 2, 0, 0], color: DARK });
  // Дисковод 3,5″.
  add('plastic', box(1.1, 0.34, 0.07, { r: 0.02, bevel: 0.02 }), { at: F(0, 0.24, 0.05), color: BEIGE_AGED });
  add('plastic', box(0.94, 0.045, 0.03, { r: 0.01, bevel: 0.008 }), { at: F(0, 0.28, 0.08), color: DARK });
  add('plastic', box(0.36, 0.13, 0.02, { r: 0.02, bevel: 0.008 }), { at: F(0, 0.27, 0.08), color: '#4a4538' });
  add('plastic', box(0.15, 0.07, 0.05, { r: 0.015, bevel: 0.012 }), { at: F(0.38, 0.15, 0.09), color: BEIGE });
  // Живлення, reset, індикатори.
  add('plastic', turned([[0, 0.07], [0.15, 0.07], [0.17, 0.05], [0.17, 0]], 36), { at: F(0, -0.4, 0.045), rot: [Math.PI / 2, 0, 0], color: BEIGE_AGED });
  add('plastic', turned([[0.18, 0.02], [0.23, 0.02], [0.24, 0]], 36), { at: F(0, -0.4, 0.045), rot: [Math.PI / 2, 0, 0], color: SEAM });
  add('plastic', turned([[0, 0.04], [0.05, 0.04], [0.06, 0]], 20), { at: F(0.42, -0.4, 0.045), rot: [Math.PI / 2, 0, 0], color: BEIGE_AGED });
  add('bulb', box(0.09, 0.04, 0.03, { r: 0.012, bevel: 0.008 }), { at: F(-0.45, -0.34, 0.055), color: '#39ff5a' });
  add('bulb', box(0.09, 0.04, 0.03, { r: 0.012, bevel: 0.008 }), { at: F(-0.45, -0.45, 0.055), color: '#ff9b28' });
  for (let i = 0; i < 9; i++) add('plastic', box(1.1 - Math.abs(i - 4) * 0.05, 0.045, 0.03, { r: 0.02, bevel: 0.008 }), { at: F(0, -0.95 - i * 0.115, 0.045), color: DARK });
  add('metal', box(0.3, 0.3, 0.025, { r: 0.03, bevel: 0.01 }), { at: F(-0.62, -1.85, 0.055), color: '#b9bcc0' });
  for (const fx of [-0.7, 0.7]) for (const fz of [-0.4, -3.8]) add('plastic', box(0.3, 0.1, 0.3, { r: 0.04 }), { at: [x + fx, 0.05, fz], color: DARK });
}

/* Колонки */
for (const side of [-1, 1]) {
  const at = [side * 2.72, 0, 0.35];
  const rot = [0, -side * 0.22, 0];
  const S = (g, p, color, group = 'plastic') => {
    g.translate(...p).rotateY(rot[1]);
    add(group, g, { at, color });
  };
  S(loft([{ z: 0.42, w: 0.7, h: 1.48, r: 0.13 }, { z: 0.42, w: 0.74, h: 1.52, r: 0.14 }, { z: 0.38, w: 0.82, h: 1.62, r: 0.16 }, { z: 0.1, w: 0.86, h: 1.66, r: 0.16 }, { z: -0.4, w: 0.76, h: 1.6, r: 0.12 }, { z: -0.46, w: 0.68, h: 1.5, r: 0.1 }], { capStart: true }), [0, 0.86, 0], BEIGE);
  S(turned([[0, 0.02], [0.08, 0.05], [0.12, 0.02], [0.25, 0.07], [0.29, 0.08], [0.31, 0.05], [0.31, 0]], 40).rotateX(Math.PI / 2), [0, 0.62, 0.41], '#35332e');
  S(turned([[0, 0.05], [0.07, 0.04], [0.13, 0.05], [0.15, 0.03], [0.15, 0]], 32).rotateX(Math.PI / 2), [0, 1.24, 0.41], '#35332e');
}

/* Клавіатура */
{
  const U = 0.19;
  const tilt = 0.09;
  const kw = LAYOUT.w * U;
  const kd = LAYOUT.h * U;
  const place = (g) => g.rotateX(tilt).translate(-0.05, 0.1, 3.1);
  const shell = loft([
    { z: 0.15, w: kw + 0.12, h: kd + 0.1, r: 0.05 },
    { z: 0.2, w: kw + 0.16, h: kd + 0.14, r: 0.06 },
    { z: 0.205, w: kw + 0.24, h: kd + 0.24, r: 0.09, y: 0.02 },
    { z: 0.17, w: kw + 0.36, h: kd + 0.42, r: 0.13, y: 0.04 },
    { z: 0.06, w: kw + 0.42, h: kd + 0.5, r: 0.15, y: 0.04 },
    { z: -0.02, w: kw + 0.4, h: kd + 0.48, r: 0.14, y: 0.04 },
  ], { capStart: true, corner: 6, edge: 14 }).rotateX(-Math.PI / 2);
  add('plastic', place(shell), { color: BEIGE_AGED });
  for (const key of keys) {
    const w = key.w * U - 0.014;
    const d = key.h * U - 0.014;
    const cap = loft([
      { z: 0.112, w: (w - 0.05) * 0.55, h: (d - 0.055) * 0.55, r: 0.02 },
      { z: 0.12, w: w - 0.055, h: d - 0.06, r: 0.022, y: 0.006 },
      { z: 0.112, w: w - 0.04, h: d - 0.045, r: 0.024, y: 0.005 },
      { z: 0, w, h: d, r: 0.014 },
    ], { capStart: true, capEnd: false, corner: 2, edge: 1, crease: 0.55 });
    const p = cap.attributes.position;
    const uv = cap.attributes.uv;
    const cx = key.x * U;
    const cy = key.y * U + 0.5 * key.h * U;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / kw, (cy - p.getY(i)) / kd);
    cap.rotateX(-Math.PI / 2).translate(cx - kw / 2, 0.16, cy - kd / 2);
    // Середній ряд трохи нижчий, як у справжніх клавіатур.
    cap.translate(0, 0.03 * Math.pow((cy / kd - 0.55) * 2, 2), 0);
    add('keys', place(cap));
  }
  for (let i = 0; i < 3; i++) add('bulb', place(box(0.05, 0.02, 0.03, { r: 0.008, bevel: 0.006 }).translate(1.62 + i * 0.2, 0.21, -kd / 2 + 0.08)), { color: i === 0 ? '#39ff5a' : '#21301f' });
}

/* Миша та килимок */
{
  const at = [3.25, 0.05, 3.2];
  const L = 1.12;
  const W = 0.62;
  const grid = 40;
  const position = [];
  const index = [];
  const height = (u) => 0.36 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(u, 0.78) * 0.96 + 0.03)), 0.55);
  const width = (u) => (W / 2) * Math.pow(Math.sin(Math.PI * (u * 0.9 + 0.05)), 0.32);
  for (let i = 0; i <= grid; i++) {
    const u = i / grid;
    for (let j = 0; j <= grid; j++) {
      const a = Math.PI * (j / grid);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.75) * width(u);
      let y = Math.pow(s, 0.7) * height(u);
      // Щілина між кнопками та поперечний шов.
      if (u < 0.46 && Math.abs(x) < 0.012) y -= 0.02;
      position.push(x, y, (u - 0.5) * L);
      if (i < grid && j < grid) {
        const n = i * (grid + 1) + j;
        index.push(n, n + 1, n + grid + 1, n + 1, n + grid + 2, n + grid + 1);
      }
    }
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  body.setIndex(index);
  const rot = [0, -0.12, 0];
  add('plastic', finish(body, 1.1), { at, rot, color: BEIGE });
  add('plastic', box(0.018, 0.02, 0.44, { r: 0.004, bevel: 0.004 }).rotateX(0.33).translate(0, 0.262, -0.29), { at, rot, color: SEAM });
  add('plastic', finish(new THREE.CylinderGeometry(0.085, 0.085, 0.07, 28).rotateZ(Math.PI / 2)).translate(0, 0.265, -0.27), { at, rot, color: '#57534a' });
  add('cable', box(2.2, 0.035, 1.9, { r: 0.12, bevel: 0.012, corner: 5, edge: 6 }), { at: [3.3, 0.018, 3.2], rot: [0, -0.05, 0], color: '#26384d' });
}

/* Кабелі */
add('cable', tube([[3.17, 0.13, 2.68], [3.1, 0.08, 2.3], [2.9, 0.04, 1.7], [2.05, 0.04, 1.2], [1.75, 0.04, 0.3], [1.95, 0.04, -1.2], [1.4, 0.04, -3.2]], 0.028, 90), { color: '#b9ad8c' });
add('cable', tube([[-0.6, 0.12, 2.42], [-0.7, 0.05, 2.1], [-1.35, 0.04, 1.6], [-1.75, 0.04, 0.6], [-1.85, 0.04, -1.2], [-3.0, 0.04, -4.0]], 0.036, 90), { color: '#b9ad8c' });
add('cable', tube([[0.5, 1.9, -3.9], [0.6, 1.4, -4.3], [0.3, 0.5, -4.25], [-0.8, 0.06, -4.2], [-2.6, 0.06, -4.3], [-4.2, 0.6, -4.2], [-4.3, 1.4, -4.0]], 0.055, 90), { color: DARK });
add('cable', tube([[-0.4, 1.7, -3.9], [-0.6, 1.0, -4.3], [0.4, 0.06, -4.1], [2.6, 0.05, -4.35], [5.4, 0.05, -4.3], [6.4, 1.2, -4.72]], 0.045, 90), { color: DARK });
add('cable', tube([[4.95, 0.12, -1.4], [5.1, 0.05, -2.4], [5.5, 0.05, -3.6], [5.9, 0.4, -4.4], [6.6, 1.2, -4.72]], 0.036, 70), { color: DARK });
add('plastic', box(1.3, 0.8, 0.08, { r: 0.08 }), { at: [6.5, 1.25, -4.76], color: '#cfc8b4' });

/* Настільна лампа */
{
  const base = [4.95, 0, -0.7];
  const elbow = [5.75, 2.75, -0.9];
  const head = [4.15, 4.7, 1.1];
  add('enamel', turned([[0, 0.2], [0.2, 0.2], [0.3, 0.17], [0.7, 0.13], [0.84, 0.09], [0.88, 0.03], [0.87, 0], [0, 0]], 64), { at: base, color: '#1e4a3a' });
  add('metal', turned([[0, 0.5], [0.09, 0.5], [0.11, 0.46], [0.11, 0], [0, 0]], 24), { at: [base[0], 0.16, base[2]], color: '#9b8653' });
  for (const s of [-0.06, 0.06]) {
    add('metal', rod([base[0] + s, 0.5, base[2] + s], [elbow[0] + s, elbow[1], elbow[2] + s], 0.032), { color: '#b8a06a' });
    add('metal', rod([elbow[0] + s, elbow[1], elbow[2] + s], [head[0] + s, head[1], head[2] + s], 0.032), { color: '#b8a06a' });
  }
  for (const joint of [elbow, head]) add('metal', finish(new THREE.SphereGeometry(0.12, 24, 16)), { at: joint, color: '#8f7a48' });
  // Плафон спрямовано на клавіатуру.
  const dir = new THREE.Vector3(-0.45, -1, 0.05).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  const aim = (g) => g.applyQuaternion(q);
  // Кілька опорних точок перетворюються на плавний профіль.
  const curve = (points) => new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40).map((p) => [Math.max(0.001, p.x), p.y]);
  const outer = [[0.1, 0.12], [0.2, 0.1], [0.24, 0], [0.25, -0.24], [0.34, -0.34], [0.62, -0.62], [0.82, -0.95], [0.9, -1.2], [0.92, -1.24]];
  const inner = [[0.9, -1.24], [0.87, -1.18], [0.79, -0.94], [0.59, -0.62], [0.3, -0.36], [0.05, -0.3]];
  add('enamel', aim(lathe(curve(outer).reverse(), 72)), { at: head, color: '#1e4a3a' });
  add('enamel', aim(lathe(curve(inner).reverse(), 72)), { at: head, color: '#f4ead2' });
  add('metal', aim(lathe([[0.9, -1.24], [0.935, -1.25], [0.935, -1.215], [0.915, -1.21]], 64)), { at: head, color: '#b8a06a' });
  add('bulb', aim(finish(new THREE.SphereGeometry(0.25, 24, 18)).translate(0, -0.78, 0)), { at: head, color: '#fff0c8' });
}

/* Кухоль і дискети */
{
  const at = [-3.05, 0, 2.75];
  add('enamel', turned([[0, 0.05], [0.34, 0.05], [0.345, 0.9], [0.37, 0.93], [0.4, 0.92], [0.4, 0.14], [0.36, 0.02], [0.3, 0], [0, 0]], 56), { at, color: '#8e3b2c' });
  add('enamel', finish(new THREE.CircleGeometry(0.345, 40).rotateX(-Math.PI / 2)), { at: [at[0], 0.72, at[2]], color: '#24120a' });
  add('enamel', finish(new THREE.TorusGeometry(0.25, 0.06, 14, 36, Math.PI * 1.1).scale(0.85, 1.05, 1).rotateZ(Math.PI * 0.45)), { at: [at[0] - 0.39, 0.48, at[2]], color: '#8e3b2c' });
  const floppy = [[4.6, 0.02, 1.25, 0.5, '#23262b'], [4.68, 0.055, 1.2, 0.18, '#27406e'], [4.62, 0.09, 1.28, -0.22, '#23262b']];
  for (const [x, y, z, a, color] of floppy) {
    const R = [0, a, 0];
    add('plastic', box(0.9, 0.033, 0.94, { r: 0.03, bevel: 0.008 }), { at: [x, y, z], rot: R, color });
    add('metal', box(0.44, 0.036, 0.3, { r: 0.02, bevel: 0.004 }).translate(0.06, 0, -0.32), { at: [x, y, z], rot: R, color: '#b5b8bb' });
    const label = new THREE.PlaneGeometry(0.7, 0.5).rotateX(-Math.PI / 2);
    const uv = label.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + uv.getX(i) * 0.5);
    add('paper', finish(label.translate(0, 0.018, 0.2)), { at: [x, y, z], rot: R });
  }
}

/* Стіл */
const DESK = { w: 17, d: 9.4, z: 0.3 };
{
  const top = box(DESK.w, DESK.d, 0.34, { r: 0.1, bevel: 0.06, edge: 40 }).rotateX(-Math.PI / 2).translate(0, -0.17, DESK.z);
  const p = top.attributes.position;
  const uv = top.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / DESK.w + 0.5, (p.getZ(i) - DESK.z) / DESK.d + 0.5 + p.getY(i) * 0.1);
  add('desk', top);
}

/* Запікання ambient occlusion променями */
const solids = merge(Object.entries(parts).filter(([name]) => name !== 'bulb').flatMap(([, list]) => list.map((g) => g.clone())));
const wall = put(finish(new THREE.PlaneGeometry(40, 24)), { at: [0, 4, -4.82] });
const triangles = merge([solids, wall]).attributes.position.array;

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

/** Для чернеток: AO_SAMPLES=4 node scripts/assets/build-room.mjs */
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
  const light = (await occlusion(points, normals, SAMPLES, 2.2)).map((ao) => 0.12 + 0.88 * Math.pow(ao, 1.25));
  slot.forEach((k, i) => color.setXYZ(i, color.getX(i) * light[k], color.getY(i) * light[k], color.getZ(i) * light[k]));
}

// Для столу AO зберігаємо як текстуру: вершин там замало.
async function bakePlane(file, w, h, pointAt, normal) {
  const points = [];
  const normals = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      points.push(...pointAt((x + 0.5) / w, (y + 0.5) / h));
      normals.push(...normal);
    }
  const data = Buffer.from((await occlusion(points, normals, SAMPLES * 2, 2.6)).map((ao) => ao * 255));
  await sharp(data, { raw: { width: w, height: h, channels: 1 } }).blur(1.1).webp({ quality: 82 }).toFile(file);
}

console.time('ao');
await mkdir('public/textures', { recursive: true });
await mkdir('public/models', { recursive: true });
const merged = {};
for (const [name, list] of Object.entries(parts)) {
  merged[name] = merge(list);
  if (name !== 'bulb' && name !== 'desk') await bakeVertices(merged[name]);
}
await bakePlane('public/textures/desk-ao.webp', 224, 124, (u, v) => [(u - 0.5) * DESK.w, 0, (v - 0.5) * DESK.d + DESK.z], [0, 1, 0]);
console.timeEnd('ao');
merged.glass = glass;

// Коробкова проєкція UV: зерно пластику має однаковий масштаб на всіх деталях.
for (const name of ['plastic', 'enamel']) {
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
const scene = doc.createScene('room');
let count = 0;
for (const [name, g] of Object.entries(merged)) {
  const accessor = (attribute, type) => doc.createAccessor().setArray(new Float32Array(attribute.array)).setType(type).setBuffer(buffer);
  const primitive = doc.createPrimitive()
    .setAttribute('POSITION', accessor(g.attributes.position, 'VEC3'))
    .setAttribute('NORMAL', accessor(g.attributes.normal, 'VEC3'));
  if (!['metal', 'cable', 'bulb'].includes(name)) primitive.setAttribute('TEXCOORD_0', accessor(g.attributes.uv, 'VEC2'));
  if (g.attributes.color && name !== 'desk') primitive.setAttribute('COLOR_0', accessor(g.attributes.color, 'VEC3'));
  if (g.index) primitive.setIndices(doc.createAccessor().setArray(new Uint32Array(g.index.array)).setType('SCALAR').setBuffer(buffer));
  primitive.setMaterial(doc.createMaterial(name));
  count += (g.index ?? g.attributes.position).count / 3;
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(primitive)));
}
await doc.transform(weld(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const glb = await io.writeBinary(doc);
await writeFile('public/models/room.glb', glb);
console.log(`room.glb: ${(glb.byteLength / 1024).toFixed(0)} КБ, ${count} трикутників`);
