import { describe, expect, it } from 'vitest';
import { cameraPose } from '@/scenes/CameraTransition/cameraPose';
import { SCREEN_CENTER, SCREEN_SIZE } from '@/scenes/CRTMonitor/screen';
import { clampRect, MIN_WINDOW, placeWindow, resizeRect } from '@/utils/geometry';

const area = { w: 1000, h: 600 };

describe('геометрія вікон', () => {
  it('заголовок завжди лишається досяжним', () => {
    const far = clampRect({ x: 5000, y: 5000, w: 400, h: 300 }, area);
    expect(far.x).toBeLessThan(area.w);
    expect(far.y).toBeLessThan(area.h);
    expect(clampRect({ x: -5000, y: -50, w: 400, h: 300 }, area).x + 400).toBeGreaterThan(0);
    expect(clampRect({ x: 0, y: -50, w: 400, h: 300 }, area).y).toBe(0);
  });

  it('зміна розміру за лівий край не рухає правий', () => {
    const start = { x: 200, y: 100, w: 400, h: 300 };
    const next = resizeRect(start, 'w', 60, 0, area);
    expect(next.x + next.w).toBe(600);
    const tiny = resizeRect(start, 'nw', 900, 900, area);
    expect([tiny.w, tiny.h]).toEqual([MIN_WINDOW.w, MIN_WINDOW.h]);
    expect(tiny.x + tiny.w).toBe(600);
  });

  it('нове вікно вміщується навіть на малому екрані', () => {
    const rect = placeWindow({ w: 900, h: 700 }, { w: 390, h: 700 }, 3);
    expect(rect.x + rect.w).toBeLessThanOrEqual(390);
    expect(rect.y + rect.h).toBeLessThanOrEqual(700);
  });
});

describe('шлях камери', () => {
  const aspects = [0.46, 0.75, 1, 1.6, 2.4];
  const distance = (progress: number, aspect: number) => cameraPose(progress, aspect).position[2] - SCREEN_CENTER[2];

  it('безперервно наближається до екрана', () => {
    for (const aspect of aspects) {
      for (let p = 0; p < 1; p += 0.02) expect(distance(p + 0.02, aspect)).toBeLessThanOrEqual(distance(p, aspect) + 1e-9);
    }
  });

  it('наприкінці екран закриває весь кадр, а камера лишається перед склом', () => {
    for (const aspect of aspects) {
      const { fov, position } = cameraPose(0.64, aspect);
      const height = 2 * Math.tan((fov * Math.PI) / 360) * (position[2] - SCREEN_CENTER[2]);
      expect(height).toBeLessThan(SCREEN_SIZE.h);
      expect(height * aspect).toBeLessThan(SCREEN_SIZE.w);
      expect(distance(1, aspect)).toBeGreaterThan(0.05);
    }
  });
});
