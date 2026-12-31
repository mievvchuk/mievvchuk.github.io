/**
 * Прогрес вступу від 0 до 1. Змінюється на кожному кадрі скролу, тому живе поза станом React.
 * Керує ним ScrollTrigger, читають сцена та шейдер екрана.
 */
export const introState = { progress: 0 };

/** Межі етапів у частках прогресу. Етапи навмисно перекриваються: так не виникає порожніх проміжків. */
export const STAGE = {
  /** Один повний оберт монітора. */
  turn: [0, 0.5],
  dolly: [0.16, 0.66],
  pass: [0.6, 0.74],
  boot: [0.7, 0.76],
  loading: [0.76, 0.87],
  welcome: [0.86, 0.95],
  desktop: [0.94, 1],
} as const;

export const range = (value: number, [from, to]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

export const easeInOut = (t: number) => t * t * (3 - 2 * t);
