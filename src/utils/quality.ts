export interface Quality {
  dpr: number;
  minDpr: number;
  shadowSize: number;
}

/** Початкова якість сцени. Далі роздільність змінює PerformanceMonitor за реальною частотою кадрів. */
export function detectQuality(): Quality {
  const { hardwareConcurrency = 4 } = navigator;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const phone = matchMedia('(pointer: coarse)').matches;
  const weak = hardwareConcurrency <= 4 || memory <= 4;
  return {
    dpr: Math.min(devicePixelRatio, weak ? 1 : phone ? 1.5 : 1.75),
    minDpr: 0.6,
    // Тіні рахуються один раз, тому велика карта майже нічого не коштує.
    shadowSize: phone ? 1024 : 2048,
  };
}

/** Програмний рендер без відеокарти не рахуємо: кілька кадрів на секунду гірші за готове зображення. */
export function hasWebGL(): boolean {
  try {
    const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
