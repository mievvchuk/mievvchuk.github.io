import { useId, useRef, useState, type KeyboardEvent } from 'react';
import controls from '@/components/ui/controls.module.css';
import { Icon } from '@/components/ui/Icon';
import type { AppProps } from '@/components/windows/registry';
import { profile } from '@/data/profile';
import { skillGroups } from '@/data/skills';
import { system } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import styles from './Skills.module.css';

/** Технології у вигляді властивостей системи: категорії замість вигаданих відсотків. */
export default function Skills({ windowId }: AppProps) {
  const [tab, setTab] = useState(0);
  const id = useId();
  const tabs = useRef<HTMLDivElement>(null);
  const close = useDesktop((state) => state.close);
  const group = skillGroups[tab]!;

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = (tab + step + skillGroups.length) % skillGroups.length;
    setTab(next);
    tabs.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <div className={styles.sheet}>
      <div ref={tabs} role="tablist" aria-label="Категорії технологій" className={styles.tabs} onKeyDown={onKeyDown}>
        {skillGroups.map((item, index) => (
          <button key={item.id} type="button" role="tab" id={`${id}-${item.id}`} aria-selected={index === tab} aria-controls={`${id}-panel`} tabIndex={index === tab ? 0 : -1} onClick={() => setTab(index)}>
            {item.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${group.id}`} tabIndex={0} className={styles.panel}>
        <div className={styles.summary}>
          <Icon name="display" size={84} />
          <dl>
            <dt>Система:</dt>
            <dd>
              {system.name} {system.edition}
            </dd>
            <dt>Зареєстровано на:</dt>
            <dd>
              {profile.name}
              <br />
              {profile.role}
            </dd>
          </dl>
        </div>
        <fieldset className={controls.group}>
          <legend>{group.title}</legend>
          <ul key={group.id} className={styles.list}>
            {group.items.map((item) => (
              <li key={item.name}>
                <Icon name={item.icon} size={36} />
                <span>
                  <b>{item.name}</b>
                  {item.usedIn && <small>{item.usedIn}</small>}
                </span>
              </li>
            ))}
          </ul>
        </fieldset>
        {group.note && <p className={styles.note}>{group.note}</p>}
      </div>
      <div className={styles.footer}>
        <button type="button" className={controls.button} onClick={() => close(windowId)}>
          OK
        </button>
      </div>
    </div>
  );
}
