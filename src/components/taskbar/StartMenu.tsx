import { useEffect, useRef, useState, type RefObject } from 'react';
import { story } from '@/animations/scroll';
import { Icon } from '@/components/ui/Icon';
import { apps, type AppId } from '@/data/apps';
import { profile } from '@/data/profile';
import { useDesktop } from '@/stores/useDesktop';
import { moveFocus } from '@/utils/focus';
import { PowerDialog } from './PowerDialog';
import styles from './StartMenu.module.css';

const main: AppId[] = ['profile', 'projects', 'skills', 'experience', 'contacts', 'resume'];
const side: AppId[] = ['computer', 'display', 'about'];
const all: AppId[] = ['computer', ...main, 'terminal', 'notepad', 'minesweeper', 'display', 'recycle', 'about'];

interface Props {
  anchor: RefObject<HTMLButtonElement | null>;
  onClose: (restoreFocus: boolean) => void;
}

export function StartMenu({ anchor, onClose }: Props) {
  const menu = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);
  const [power, setPower] = useState(false);
  const open = useDesktop((state) => state.open);
  const links = profile.contacts.filter((contact) => contact.href && contact.id !== 'email');

  useEffect(() => {
    if (power) return;
    menu.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menu.current?.contains(target) && !anchor.current?.contains(target)) onClose(false);
    };
    addEventListener('pointerdown', outside, true);
    return () => removeEventListener('pointerdown', outside, true);
  }, [anchor, onClose, power]);

  if (power) return <PowerDialog onCancel={() => onClose(true)} />;

  const launch = (app: AppId, size: number) => (
    <button key={app} type="button" onClick={() => (onClose(false), open(app))}>
      <Icon name={apps[app].icon} size={size} />
      {apps[app].title}
    </button>
  );

  return (
    <div
      ref={menu}
      className={styles.menu}
      role="group"
      aria-label="Меню «Пуск»"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose(true);
        else moveFocus(event, menu.current!);
      }}
    >
      <header className={styles.user}>
        <Icon name="user" size={50} />
        <span>{profile.name}</span>
      </header>
      <div className={styles.columns}>
        <div className={styles.main}>
          <div className={showAll ? styles.all : styles.pinned}>{(showAll ? all : main).map((app) => launch(app, showAll ? 20 : 32))}</div>
          <button type="button" className={styles.more} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Назад' : 'Усі програми'}
            <i data-back={showAll || undefined} />
          </button>
        </div>
        <div className={styles.side}>
          {side.map((app) => launch(app, 24))}
          <hr />
          {links.map((link) => (
            <a key={link.id} href={link.href!} target="_blank" rel="noopener">
              <Icon name={link.id} size={24} />
              {link.label}
            </a>
          ))}
          <hr />
          <button type="button" onClick={() => (onClose(false), story.leave())}>
            <Icon name="globe" size={24} />
            На головну
          </button>
        </div>
      </div>
      <footer className={styles.footer}>
        <button type="button" onClick={() => setPower(true)}>
          <Icon name="power" size={24} />
          Вимкнути комп’ютер
        </button>
      </footer>
    </div>
  );
}
