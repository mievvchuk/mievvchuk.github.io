import type { KeyboardEvent } from 'react';

const STEP: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

/** Стрілки, Home та End переводять фокус між пунктами меню. */
export function moveFocus(event: KeyboardEvent, container: HTMLElement) {
  const items = [...container.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')];
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLElement);
  const step = STEP[event.key];
  let next: number;
  if (step) next = (current + step + items.length) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  items[next]!.focus();
}
