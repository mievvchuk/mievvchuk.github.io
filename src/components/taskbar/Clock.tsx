import { useEffect, useRef, useState } from 'react';
import { useClock } from '@/hooks/useClock';
import styles from './Clock.module.css';

const WEEK = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд'];

/** Годинник у треї. Натискання відкриває календар поточного місяця. */
export function Clock() {
  const { time, date, iso } = useClock();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    addEventListener('pointerdown', outside, true);
    return () => removeEventListener('pointerdown', outside, true);
  }, [open]);

  return (
    <div ref={root} className={styles.clock} onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} title={date}>
        <time dateTime={iso}>{time}</time>
      </button>
      {open && <Calendar today={new Date()} />}
    </div>
  );
}

function Calendar({ today }: { today: Date }) {
  const year = today.getFullYear();
  const month = today.getMonth();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();

  return (
    <div className={styles.popup} role="group" aria-label="Календар">
      <p className={styles.month}>{today.toLocaleDateString('uk', { month: 'long', year: 'numeric' })}</p>
      <div className={styles.grid}>
        {WEEK.map((day) => (
          <span key={day} className={styles.week}>
            {day}
          </span>
        ))}
        {Array.from({ length: days }, (_, index) => (
          <span key={index} style={index ? undefined : { gridColumnStart: offset + 1 }} aria-current={index + 1 === today.getDate() ? 'date' : undefined}>
            {index + 1}
          </span>
        ))}
      </div>
    </div>
  );
}
