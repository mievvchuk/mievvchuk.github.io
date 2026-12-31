import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { PerspectiveCamera } from 'three';
import { cameraPose } from './cameraPose';
import { introState } from './introState';

/** Рухає камеру від столу до скла слідом за скролом і трохи відхиляє її за курсором. */
export function CameraRig() {
  const pointer = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const aspect = useThree((state) => state.size.width / state.size.height);

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const move = (event: PointerEvent) => {
      pointer.current.x = event.clientX / innerWidth - 0.5;
      pointer.current.y = event.clientY / innerHeight - 0.5;
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  useFrame(({ camera }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const p = pointer.current;
    const damp = 1 - Math.exp(-delta * 4);
    p.sx += (p.x - p.sx) * damp;
    p.sy += (p.y - p.sy) * damp;

    const { fov, position, target } = cameraPose(introState.progress, aspect, p.sx, p.sy);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(...position);
    camera.lookAt(...target);
  });

  return null;
}
