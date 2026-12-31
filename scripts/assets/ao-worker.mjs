// Рахує ambient occlusion для списку точок. Працює у пулі воркерів.
import { parentPort, workerData } from 'node:worker_threads';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const { triangles, points, normals, samples, reach } = workerData;
const g = new THREE.BufferGeometry();
g.setAttribute('position', new THREE.BufferAttribute(triangles, 3));
const bvh = new MeshBVH(g);
const golden = Math.PI * (3 - Math.sqrt(5));
const ray = new THREE.Ray();
const [p, n, t, b] = Array.from({ length: 4 }, () => new THREE.Vector3());
const result = new Float32Array(points.length / 3);

for (let i = 0; i < result.length; i++) {
  p.fromArray(points, i * 3);
  n.fromArray(normals, i * 3);
  t.set(...(Math.abs(n.y) < 0.9 ? [0, 1, 0] : [1, 0, 0])).cross(n).normalize();
  b.copy(n).cross(t);
  ray.origin.copy(p).addScaledVector(n, 0.012);
  let hit = 0;
  for (let s = 0; s < samples; s++) {
    const r = Math.sqrt((s + 0.5) / samples);
    const a = s * golden;
    ray.direction.set(0, 0, 0).addScaledVector(t, r * Math.cos(a)).addScaledVector(b, r * Math.sin(a)).addScaledVector(n, Math.sqrt(1 - r * r));
    const found = bvh.raycastFirst(ray, THREE.DoubleSide, 0, reach);
    if (found) hit += 1 - found.distance / reach;
  }
  result[i] = 1 - hit / samples;
}
parentPort.postMessage(result, [result.buffer]);
