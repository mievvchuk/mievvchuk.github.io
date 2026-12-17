import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Кольори кристала для світлої й темної теми
const palette = {
  light: { body: 0xd9c9a3, edge: 0x10213a, ring: 0x8a6a32 },
  dark: { body: 0x22314d, edge: 0xc8a86b, ring: 0xc8a86b },
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Кристал на фоні сайту. Мишею його не крутять: він сам повертається
// і під час скролу переїжджає праворуч, звільняючи місце для тексту «Про мене».
export default function Scene({ dark }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(null); // функція, що перефарбовує сцену

  useEffect(() => {
    const canvas = canvasRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      // Без WebGL просто не показуємо 3D, решта сайту працює
      canvas.style.display = 'none';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 9;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc8a86b, 1.2);
    rim.position.set(-4, -2, -3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const shape = new THREE.IcosahedronGeometry(1.25, 0);
    const bodyMat = new THREE.MeshStandardMaterial({
      flatShading: true, metalness: 0.55, roughness: 0.32, transparent: true,
    });
    const edgeMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.7 });
    group.add(new THREE.Mesh(shape, bodyMat));
    group.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape), edgeMat));

    // Тонке кільце навколо кристала
    const ringMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.006, 8, 240), ringMat);
    ring.rotation.x = 1.25;
    group.add(ring);

    themeRef.current = (isDark) => {
      const c = isDark ? palette.dark : palette.light;
      bodyMat.color.setHex(c.body);
      edgeMat.color.setHex(c.edge);
      ringMat.color.setHex(c.ring);
    };
    themeRef.current(dark);

    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Куди має стати кристал при поточному скролі
    function target() {
      const about = document.getElementById('about');
      const vh = window.innerHeight;
      const y = window.scrollY;
      const wide = window.innerWidth > 900;
      // Ширина видимої області на глибині кристала
      const viewH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const viewW = viewH * camera.aspect;

      const toAbout = clamp(y / about.offsetTop, 0, 1); // 0 у шапці, 1 на початку «Про мене»
      const aboutEnd = about.offsetTop + about.offsetHeight - vh;
      const after = clamp((y - aboutEnd) / vh, 0, 1); // після «Про мене» кристал стає тлом

      return {
        x: lerp(0, wide ? viewW * 0.24 : viewW * 0.22, toAbout),
        y: lerp(viewH * 0.12, 0, toAbout) + after * viewH * 0.08,
        scale: lerp(1, wide ? 1.15 : 0.8, toAbout) * lerp(1, 0.8, after),
        opacity: lerp(wide ? 1 : lerp(1, 0.35, toAbout), 0.22, after),
        turn: y * 0.0022, // поворот залежить від скролу
      };
    }

    let frame;
    let spin = 0;
    function loop() {
      const t = target();
      const k = still ? 1 : 0.08; // плавне наближення до цілі
      group.position.x = lerp(group.position.x, t.x, k);
      group.position.y = lerp(group.position.y, t.y, k);
      group.scale.setScalar(lerp(group.scale.x, t.scale, k));
      bodyMat.opacity = lerp(bodyMat.opacity, t.opacity, k);
      edgeMat.opacity = bodyMat.opacity * 0.7;
      ringMat.opacity = bodyMat.opacity * 0.5;

      if (!still) spin += 0.003;
      group.rotation.y = lerp(group.rotation.y, spin + t.turn, k);
      group.rotation.x = lerp(group.rotation.x, 0.35 + t.turn * 0.4, k);
      ring.rotation.z = spin * 0.6;

      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
    };
  }, []);

  // Перефарбовуємо при зміні теми системи
  useEffect(() => {
    themeRef.current?.(dark);
  }, [dark]);

  return <canvas ref={canvasRef} className="scene" aria-hidden="true" />;
}
