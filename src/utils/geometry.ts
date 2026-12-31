export interface Size {
  w: number;
  h: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

export const MIN_WINDOW: Size = { w: 240, h: 160 };
/** Скільки пікселів заголовка завжди лишається в межах екрана. */
const GRAB = 72;
const TITLE = 30;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** Не дає вікну стати більшим за робочу область або повністю зникнути за її краєм. */
export function clampRect(rect: Rect, area: Size): Rect {
  const w = clamp(rect.w, MIN_WINDOW.w, area.w);
  const h = clamp(rect.h, MIN_WINDOW.h, area.h);
  return {
    w,
    h,
    x: clamp(rect.x, GRAB - w, area.w - GRAB),
    y: clamp(rect.y, 0, area.h - TITLE),
  };
}

/** Центрує нове вікно та зсуває кожне наступне каскадом. */
export function placeWindow(size: Size, area: Size, index: number): Rect {
  const w = Math.min(size.w, area.w - 16);
  const h = Math.min(size.h, area.h - 16);
  const shift = (index % 6) * 26;
  // Ліворуч лишаємо місце для ярликів, якщо ширини вистачає.
  const left = area.w > 1000 ? 110 : 0;
  return {
    w,
    h,
    x: clamp(Math.round(left + (area.w - left - w) / 2 - 40 + shift), 8, area.w - w - 8),
    y: clamp(Math.round((area.h - h) / 2 - 40 + shift), 8, area.h - h - 8),
  };
}

export type Edge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/** Новий прямокутник після перетягування краю на dx, dy. Протилежний край лишається на місці. */
export function resizeRect(start: Rect, edge: Edge, dx: number, dy: number, area: Size): Rect {
  let { x, y, w, h } = start;
  if (edge.includes('e')) w = clamp(start.w + dx, MIN_WINDOW.w, area.w - start.x);
  if (edge.includes('s')) h = clamp(start.h + dy, MIN_WINDOW.h, area.h - start.y);
  if (edge.includes('w')) {
    w = clamp(start.w - dx, MIN_WINDOW.w, start.x + start.w);
    x = start.x + start.w - w;
  }
  if (edge.includes('n')) {
    h = clamp(start.h - dy, MIN_WINDOW.h, start.y + start.h);
    y = start.y + start.h - h;
  }
  return { x, y, w, h };
}
