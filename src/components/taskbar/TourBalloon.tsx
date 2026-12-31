import { useEffect, useRef, useState } from 'react';
import { nextSection } from '@/animations/tour';
import { Icon } from '@/components/ui/Icon';
import { apps } from '@/data/apps';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import styles from './TourBalloon.module.css';

/** Підказка з трея: веде розділами по черзі. Розділ змінюється лише після натискання «Далі». */
export function TourBalloon() {
  const current = useDesktop((state) => state.windows.find((win) => win.id === state.activeId)?.app);
  const touched = useDesktop((state) => state.touched);
  const ready = useSystem((state) => state.phase === 'desktop');
  const [open, setOpen] = useState(false);
  const [greeted, setGreeted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const next = nextSection(current);

  // Хто сам почав відкривати вікна, підказки вже не потребує.
  useEffect(() => {
    if (!ready || greeted || touched) return;
    const show = setTimeout(() => {
      setOpen(true);
      setGreeted(true);
    }, 1400);
    return () => clearTimeout(show);
  }, [ready, greeted, touched]);

  // Кожен новий розділ дає підказці ще трохи часу, далі вона не затуляє вміст.
  useEffect(() => {
    if (!open) return;
    const hide = setTimeout(() => setOpen(false), 15_000);
    // Перше ж натискання деінде прибирає підказку, щоб вона не заважала працювати з вікнами.
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    addEventListener('pointerdown', outside, true);
    return () => {
      clearTimeout(hide);
      removeEventListener('pointerdown', outside, true);
    };
  }, [open, current]);

  return (
    <div ref={root} className={styles.root}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label="Екскурсія портфоліо">
        <Icon name="about" />
      </button>
      {open && (
        <div className={styles.balloon} role="status">
          <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Закрити підказку">
            ×
          </button>
          <p className={styles.title}>
            <Icon name="about" />
            Екскурсія портфоліо
          </p>
          <p>Читайте у своєму темпі: колесо гортає лише вміст вікна. Коли будете готові, відкрийте наступний розділ.</p>
          <button type="button" className={styles.action} onClick={() => useDesktop.getState().open(next)}>
            Далі: {apps[next].title}
          </button>
        </div>
      )}
    </div>
  );
}
