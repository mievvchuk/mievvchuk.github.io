// Примітиви для моделювання техніки: лофт по заокруглених перерізах, фаски, кабелі.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

/** Контур заокругленого прямокутника проти годинникової стрілки. Кількість точок однакова для всіх перерізів. */
function ring({ w, h, r = 0.05, x = 0, y = 0 }, corner = 6, edge = 6) {
  const rad = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  const cx = w / 2 - rad;
  const cy = h / 2 - rad;
  const corners = [[cx, cy, 0], [-cx, cy, 1], [-cx, -cy, 2], [cx, -cy, 3]];
  const points = [];
  corners.forEach(([px, py, quarter], i) => {
    for (let k = 0; k <= corner; k++) {
      const a = (quarter + k / corner) * (Math.PI / 2);
      points.push([x + px + Math.cos(a) * rad, y + py + Math.sin(a) * rad]);
    }
    const [qx, qy, nq] = corners[(i + 1) % 4];
    const from = points[points.length - 1];
    const to = [x + qx + Math.cos((nq * Math.PI) / 2) * rad, y + qy + Math.sin((nq * Math.PI) / 2) * rad];
    for (let k = 1; k < edge; k++) points.push([from[0] + ((to[0] - from[0]) * k) / edge, from[1] + ((to[1] - from[1]) * k) / edge]);
  });
  return points;
}

/** Натягує поверхню на перерізи вздовж осі z (від ближчого до дальшого). */
export function loft(sections, { capStart = false, capEnd = true, corner = 6, edge = 6, crease = 0.6 } = {}) {
  const rings = sections.map((s) => ring(s, corner, edge).map(([x, y]) => [x, y, s.z]));
  const n = rings[0].length;
  const position = rings.flat(2);
  const index = [];
  for (let s = 0; s < rings.length - 1; s++) {
    for (let i = 0; i < n; i++) {
      const a = s * n + i;
      const b = s * n + ((i + 1) % n);
      index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const cap = (s, flip) => {
    const c = position.length / 3;
    const { x = 0, y = 0, z } = sections[s];
    position.push(x, y, z);
    for (let i = 0; i < n; i++) {
      const a = s * n + i;
      const b = s * n + ((i + 1) % n);
      index.push(...(flip ? [c, b, a] : [c, a, b]));
    }
  };
  if (capStart) cap(0, false);
  if (capEnd) cap(sections.length - 1, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  return finish(g, crease);
}

/** Єдиний набір атрибутів, щоб геометрії можна було об'єднувати. */
export function finish(g, crease = 0.6) {
  const out = toCreasedNormals(g.index ? g.toNonIndexed() : g, crease);
  if (!out.attributes.uv) out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2));
  for (const name of Object.keys(out.attributes)) if (!['position', 'normal', 'uv'].includes(name)) out.deleteAttribute(name);
  return out;
}

/** Паралелепіпед із фаскою, центр у початку координат. */
export function box(w, h, d, { r = 0.04, bevel = 0.03, corner = 3, edge = 2 } = {}) {
  const b = Math.min(bevel, w / 2.01, h / 2.01, d / 2.01, Math.min(w, h) / 3.2);
  const k = 0.3;
  return loft(
    [
      // Внутрішнє кільце у тій самій площині тримає грань пласкою: згладжується лише фаска.
      { z: d / 2, w: w - 2.8 * b, h: h - 2.8 * b, r: Math.max(r - b, 0.004) },
      { z: d / 2, w: w - 2 * b, h: h - 2 * b, r: Math.max(r - b, 0.004) },
      { z: d / 2 - b * k, w: w - 2 * b * k, h: h - 2 * b * k, r: Math.max(r - b * k, 0.006) },
      { z: d / 2 - b, w, h, r },
      { z: -d / 2 + b, w, h, r },
      { z: -d / 2 + b * k, w: w - 2 * b * k, h: h - 2 * b * k, r: Math.max(r - b * k, 0.006) },
      { z: -d / 2, w: w - 2 * b, h: h - 2 * b, r: Math.max(r - b, 0.004) },
      { z: -d / 2, w: w - 2.8 * b, h: h - 2.8 * b, r: Math.max(r - b, 0.004) },
    ],
    { capStart: true, corner, edge, crease: 0.9 },
  );
}

/** Профіль має йти знизу вгору, тоді нормалі дивляться назовні. */
export const lathe = (points, segments = 48, crease = 0.5) =>
  finish(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments), crease);

/** Те саме для профілю, описаного від верхнього центра назовні й униз. */
export const turned = (points, segments, crease) => lathe([...points].reverse(), segments, crease);

export const tube = (points, radius, segments = 64, radial = 8) =>
  finish(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), segments, radius, radial), 1.5);

/** Циліндр між двома точками. */
export function rod(from, to, radius, radial = 16) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const g = new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), radial);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q).translate(...a.add(b).multiplyScalar(0.5).toArray());
  return finish(g);
}

/** Рухає, повертає та фарбує геометрію. Колір потрапляє у вершини. */
export function put(g, { at = [0, 0, 0], rot = [0, 0, 0], color = '#ffffff' } = {}) {
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...at));
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const data = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) data.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(data, 3));
  return g;
}

export const merge = (parts) => mergeGeometries(parts, false);
