import { useState, type MouseEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { AppId } from '@/data/apps';
import { profile } from '@/data/profile';
import { useDesktop } from '@/stores/useDesktop';
import { sound } from '@/utils/sound';
import styles from './DesktopIcons.module.css';

interface Shortcut {
  label: string;
  icon: string;
  app?: AppId;
  href?: string;
}

const github = profile.contacts.find((contact) => contact.id === 'github')?.href;

const shortcuts: Shortcut[] = [
  { label: 'Мій профіль', icon: 'user', app: 'profile' },
  { label: 'Мої проєкти', icon: 'folder', app: 'projects' },
  { label: 'Технології', icon: 'chip', app: 'skills' },
  { label: 'Освіта та досвід', icon: 'book', app: 'experience' },
  ...(github ? [{ label: 'GitHub', icon: 'github', href: github }] : []),
  { label: 'Резюме', icon: 'document', app: 'resume' },
  { label: 'Контакти', icon: 'mail', app: 'contacts' },
  { label: 'Кошик', icon: 'bin', app: 'recycle' },
];

/** Мишею ярлик відкривається подвійним натисканням, а дотиком або клавішею Enter одразу. */
export function DesktopIcons() {
  const [selected, setSelected] = useState<string | null>(null);
  const open = useDesktop((state) => state.open);

  const launch = ({ app, href }: Shortcut) => {
    sound.click();
    if (app) open(app);
    else if (href) window.open(href, '_blank', 'noopener');
  };
  const onClick = (event: MouseEvent, shortcut: Shortcut) => {
    setSelected(shortcut.label);
    if (event.detail === 0 || matchMedia('(pointer: coarse)').matches) launch(shortcut);
  };

  return (
    <nav aria-label="Ярлики робочого столу" className={styles.layer} onClick={(event) => event.target === event.currentTarget && setSelected(null)}>
      <ul className={styles.icons}>
        {shortcuts.map((shortcut) => (
          <li key={shortcut.label}>
            <button
              type="button"
              className={styles.icon}
              data-selected={selected === shortcut.label || undefined}
              onClick={(event) => onClick(event, shortcut)}
              onDoubleClick={() => !matchMedia('(pointer: coarse)').matches && launch(shortcut)}
            >
              <Icon name={shortcut.icon} size={48} />
              <span>{shortcut.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
