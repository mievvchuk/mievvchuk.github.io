import { SCREEN_CENTER, SCREEN_SIZE } from '@/scenes/CRTMonitor/screen';
import { easeInOut, range, STAGE } from './introState';

export interface CameraPose {
  fov: number;
  position: [number, number, number];
  target: [number, number, number];
}

/** Кут монітора. На початку і наприкінці він стоїть екраном до відвідувача. */
export const monitorTurn = (progress: number) => easeInOut(range(progress, STAGE.turn)) * Math.PI * 2;

/** Габарити монітора разом із підставкою. */
const BODY = { w: 4.16, h: 4.3, middle: 2.1 };

/** Положення камери для точки скролу. Залежить лише від аргументів, тому шлях назад такий самий. */
export function cameraPose(progress: number, aspect: number, pointerX = 0, pointerY = 0): CameraPose {
  const portrait = aspect < 1;
  const fov = portrait ? 34 : 26;
  const tan = Math.tan((fov * Math.PI) / 360);

  // Початок: монітор видно повністю, з повітрям навколо. Кінець: екран повністю закриває кадр.
  const start = Math.max(BODY.h / (0.66 * 2 * tan), BODY.w / (0.72 * 2 * tan * aspect));
  const cover = 0.8 * Math.min(SCREEN_SIZE.h / 2 / tan, SCREEN_SIZE.w / 2 / (tan * aspect));

  const t = easeInOut(range(progress, STAGE.dolly));
  const deeper = 1 - 0.45 * range(progress, STAGE.pass);
  // Геометрична інтерполяція відстані дає рівномірне відчуття наближення.
  const distance = start * Math.pow(cover / start, t) * deeper;
  const free = Math.pow(1 - t, 1.5);

  return {
    fov,
    position: [SCREEN_CENTER[0] + pointerX * 1.6 * free, SCREEN_CENTER[1] + (0.9 - pointerY * 0.8) * free, SCREEN_CENTER[2] + distance],
    target: [SCREEN_CENTER[0], SCREEN_CENTER[1] + (BODY.middle - SCREEN_CENTER[1]) * free, 0],
  };
}
