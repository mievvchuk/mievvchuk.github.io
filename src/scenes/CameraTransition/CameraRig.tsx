import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { PerspectiveCamera, Vector3 } from 'three';
import { SCREEN_CENTER, SCREEN_SIZE } from '@/scenes/CRTMonitor/screen';
import { easeInOut, introState, range, STAGE } from './introState';

const target = new Vector3();

/** Рухає камеру від столу до скла. Положення залежить лише від скролу, тому шлях назад такий самий. */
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
    const portrait = aspect < 1;
    const fov = portrait ? 44 : 31;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const tan = Math.tan((fov * Math.PI) / 360);

    // Початок: монітор вміщується по ширині. Кінець: екран повністю закриває кадр.
    const start = Math.max(portrait ? 12.4 : 11.6, 2.75 / (tan * aspect));
    const cover = 0.8 * Math.min(SCREEN_SIZE.h / 2 / tan, SCREEN_SIZE.w / 2 / (tan * aspect));

    const t = easeInOut(range(introState.progress, STAGE.dolly));
    const deeper = 1 - 0.45 * range(introState.progress, STAGE.pass);
    // Геометрична інтерполяція відстані дає рівномірне відчуття наближення.
    const distance = start * Math.pow(cover / start, t) * deeper;
    const free = Math.pow(1 - t, 1.5);

    const p = pointer.current;
    const damp = 1 - Math.exp(-delta * 4);
    p.sx += (p.x - p.sx) * damp;
    p.sy += (p.y - p.sy) * damp;

    const side = portrait ? 0.5 : 1.25;
    camera.position.set(
      SCREEN_CENTER[0] + (side + p.sx * 0.9) * free,
      SCREEN_CENTER[1] + (1.35 - p.sy * 0.5) * free,
      SCREEN_CENTER[2] + distance,
    );
    target.set(SCREEN_CENTER[0] + (portrait ? 0 : 0.12) * free, SCREEN_CENTER[1] - (portrait ? 0.5 : 0.72) * free, 0);
    camera.lookAt(target);
  });

  return null;
}
