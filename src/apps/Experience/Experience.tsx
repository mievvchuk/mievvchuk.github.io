import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { timeline } from '@/data/timeline';
import type { TimelineEntry } from '@/types/content';
import styles from './Experience.module.css';

const ICONS: Record<TimelineEntry['kind'], string> = { education: 'book', learning: 'react', projects: 'folder', goal: 'logo' };

/** Хронологія: зліва етапи, справа подробиці вибраного. */
export default function Experience() {
  const [selected, setSelected] = useState(timeline[0]!.id);
  const entry = timeline.find((item) => item.id === selected)!;

  return (
    <div className={styles.layout}>
      <ol className={styles.list} aria-label="Етапи">
        {timeline.map((item) => (
          <li key={item.id} data-kind={item.kind}>
            <button type="button" aria-pressed={item.id === selected} onClick={() => setSelected(item.id)}>
              <Icon name={ICONS[item.kind]} size={28} />
              <span>
                {item.title}
                {item.period && <small>{item.period}</small>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <article key={entry.id} className={styles.details} aria-live="polite">
        <Icon name={ICONS[entry.kind]} size={64} />
        <h3>{entry.title}</h3>
        {(entry.period || entry.place) && <p className={styles.meta}>{[entry.place, entry.period].filter(Boolean).join(', ')}</p>}
        <p>{entry.text}</p>
      </article>
    </div>
  );
}
