import { SCREEN_CENTER, SCREEN_SIZE } from '@/scenes/CRTMonitor/screen';
import { easeInOut, range, STAGE } from './introState';

export interface CameraPose {
  fov: number;
  position: [number, number, number];
  target: [number, number, number];
}

/** Положення камери для точки скролу. Залежить лише від аргументів, тому шлях назад такий самий. */
export function cameraPose(progress: number, aspect: number, pointerX = 0, pointerY = 0): CameraPose {
  const portrait = aspect < 1;
  const fov = portrait ? 44 : 31;
  const tan = Math.tan((fov * Math.PI) / 360);

  // Початок: монітор вміщується по ширині. Кінець: екран повністю закриває кадр.
  const start = Math.max(portrait ? 12.4 : 11.6, 2.75 / (tan * aspect));
  const cover = 0.8 * Math.min(SCREEN_SIZE.h / 2 / tan, SCREEN_SIZE.w / 2 / (tan * aspect));

  const t = easeInOut(range(progress, STAGE.dolly));
  const deeper = 1 - 0.45 * range(progress, STAGE.pass);
  // Геометрична інтерполяція відстані дає рівномірне відчуття наближення.
  const distance = start * Math.pow(cover / start, t) * deeper;
  const free = Math.pow(1 - t, 1.5);
  const side = portrait ? 0.5 : 1.25;

  return {
    fov,
    position: [
      SCREEN_CENTER[0] + (side + pointerX * 0.9) * free,
      SCREEN_CENTER[1] + (1.35 - pointerY * 0.5) * free,
      SCREEN_CENTER[2] + distance,
    ],
    target: [SCREEN_CENTER[0] + (portrait ? 0 : 0.12) * free, SCREEN_CENTER[1] - (portrait ? 0.5 : 0.72) * free, 0],
  };
}
