import { useEffect, useState } from 'react';
import { story } from '@/animations/scroll';
import { tourSteps } from '@/animations/tour';
import { Icon } from '@/components/ui/Icon';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import styles from './TourBalloon.module.css';

/** Підказка з трея: пояснює, що скрол веде екскурсію, і дає повернутися до неї після ручного керування. */
export function TourBalloon() {
  const control = useDesktop((state) => state.control);
  const step = useDesktop((state) => state.tourIndex);
  const ready = useSystem((state) => state.phase === 'desktop');
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState({ tour: false, manual: false });
  const paused = control === 'manual';

  useEffect(() => {
    if (!ready || seen[control]) return;
    const show = setTimeout(() => {
      setOpen(true);
      setSeen((value) => ({ ...value, [control]: true }));
    }, 900);
    return () => clearTimeout(show);
  }, [ready, control, seen]);

  useEffect(() => {
    if (!open) return;
    const hide = setTimeout(() => setOpen(false), 9000);
    return () => clearTimeout(hide);
  }, [open, control]);

  const act = () => {
    setOpen(false);
    if (paused) {
      useDesktop.getState().resumeTour();
      story.toStep(step);
    } else story.toStep(Math.min(step + 1, tourSteps.length - 1));
  };

  return (
    <>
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
            {paused ? 'Екскурсію призупинено' : `Екскурсія: ${tourSteps[step]?.label}`}
          </p>
          <p>{paused ? 'Тепер вікнами керуєте ви. Скрол їх не змінює.' : 'Гортайте, щоб побачити все по черзі, або відкривайте вікна самі.'}</p>
          <button type="button" className={styles.action} onClick={act}>
            {paused ? 'Продовжити екскурсію' : 'Далі'}
          </button>
        </div>
      )}
    </>
  );
}
