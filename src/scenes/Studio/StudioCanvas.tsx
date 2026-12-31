import { NeutralToneMapping } from 'three';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { CameraRig } from '@/scenes/CameraTransition/CameraRig';
import { useSystem } from '@/stores/useSystem';
import { detectQuality } from '@/utils/quality';
import { Studio } from './Studio';

/** Сцена з монітором. Поки її закриває робочий стіл, рендер повністю зупинено. */
export default function StudioCanvas({ active }: { active: boolean }) {
  const [quality] = useState(detectQuality);
  const [dpr, setDpr] = useState(quality.dpr);
  const setScene = useSystem((state) => state.setScene);
  const [compiled, setCompiled] = useState(false);
  // Перший кадр ще вантажить текстури у відеопам'ять, тому показуємо сцену після нього.
  const ready = useCallback(() => {
    setCompiled(true);
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => setScene('ready'))));
  }, [setScene]);

  // Перші кадри завжди нерівні, тож якість підлаштовуємо трохи згодом.
  const [monitor, setMonitor] = useState(false);
  useEffect(() => {
    if (!compiled) return;
    const id = setTimeout(() => setMonitor(true), 2500);
    return () => clearTimeout(id);
  }, [compiled]);

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      frameloop={active && compiled ? 'always' : 'never'}
      camera={{ fov: 31, near: 0.05, far: 60, position: [0, 3.2, 13] }}
      scene={{ environmentIntensity: 0.8 }}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, powerPreference: 'high-performance', preserveDrawingBuffer: import.meta.env.MODE === 'capture' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', () => setScene('unavailable'), { once: true });
      }}
      aria-hidden
    >
      {monitor && (
        <PerformanceMonitor
          // Нижче 48 кадрів роздільність спадає, понад 57 зростає.
          bounds={() => [48, 57]}
          flipflops={2}
          onDecline={() => setDpr((value) => Math.max(quality.minDpr, value - 0.35))}
          onIncline={() => setDpr((value) => Math.min(quality.dpr, value + 0.2))}
        />
      )}
      <CameraRig />
      <Suspense fallback={null}>
        <Studio shadowSize={quality.shadowSize} onReady={ready} />
      </Suspense>
    </Canvas>
  );
}
