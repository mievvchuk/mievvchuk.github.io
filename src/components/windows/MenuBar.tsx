import { useEffect, useRef, useState } from 'react';
import { moveFocus } from '@/utils/focus';
import styles from './MenuBar.module.css';

export interface MenuItem {
  label: string;
  run: () => void;
}
export interface Menu {
  label: string;
  items: (MenuItem | null)[];
}

/** Рядок меню під заголовком вікна. Після першого натискання сусідні меню відкриваються наведенням. */
export function MenuBar({ menus }: { menus: Menu[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const outside = (event: PointerEvent) => !bar.current?.contains(event.target as Node) && setOpen(null);
    addEventListener('pointerdown', outside, true);
    return () => removeEventListener('pointerdown', outside, true);
  }, [open]);

  return (
    <div
      ref={bar}
      className={styles.bar}
      onKeyDown={(event) => {
        if (open === null) return;
        const popup = bar.current!.querySelector<HTMLElement>('[data-popup]')!;
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (event.key === 'Escape') {
          setOpen(null);
          bar.current!.querySelectorAll<HTMLElement>('[aria-haspopup]')[open]?.focus();
        } else if (step) {
          const next = (open + step + menus.length) % menus.length;
          setOpen(next);
          bar.current!.querySelectorAll<HTMLElement>('[aria-haspopup]')[next]?.focus();
        } else moveFocus(event, popup);
      }}
    >
      {menus.map((menu, index) => (
        <div key={menu.label} className={styles.slot}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={open === index}
            onClick={() => setOpen(open === index ? null : index)}
            onPointerEnter={() => open !== null && setOpen(index)}
          >
            {menu.label}
          </button>
          {open === index && (
            <div className={styles.popup} data-popup role="group" aria-label={menu.label}>
              {menu.items.map((item, i) =>
                item ? (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setOpen(null);
                      item.run();
                    }}
                  >
                    {item.label}
                  </button>
                ) : (
                  <hr key={i} />
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
