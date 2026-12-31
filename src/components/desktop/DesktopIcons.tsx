import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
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
  { label: 'Мій комп’ютер', icon: 'computer', app: 'computer' },
  { label: 'Мій профіль', icon: 'user', app: 'profile' },
  { label: 'Мої проєкти', icon: 'folder', app: 'projects' },
  { label: 'Технології', icon: 'chip', app: 'skills' },
  { label: 'Освіта та досвід', icon: 'book', app: 'experience' },
  ...(github ? [{ label: 'GitHub', icon: 'github', href: github }] : []),
  { label: 'Резюме', icon: 'document', app: 'resume' },
  { label: 'Контакти', icon: 'mail', app: 'contacts' },
  { label: 'Кошик', icon: 'bin', app: 'recycle' },
];

interface Frame {
  x: number;
  y: number;
  toX: number;
  toY: number;
}

const bounds = ({ x, y, toX, toY }: Frame) => ({ left: Math.min(x, toX), top: Math.min(y, toY), width: Math.abs(toX - x), height: Math.abs(toY - y) });

/** Мишею ярлик відкривається подвійним натисканням, а дотиком або клавішею Enter одразу. */
export function DesktopIcons() {
  const [selected, setSelected] = useState<string[]>([]);
  const [frame, setFrame] = useState<Frame | null>(null);
  const layer = useRef<HTMLElement>(null);
  const open = useDesktop((state) => state.open);

  const launch = ({ app, href }: Shortcut) => {
    sound.click();
    if (app) open(app);
    else if (href) window.open(href, '_blank', 'noopener');
  };
  const onClick = (event: MouseEvent, shortcut: Shortcut) => {
    setSelected([shortcut.label]);
    if (event.detail === 0 || matchMedia('(pointer: coarse)').matches) launch(shortcut);
  };

  // Рамка виділення: тягнемо мишею порожнім місцем робочого столу.
  const startFrame = (event: PointerEvent) => {
    if (event.target !== event.currentTarget || event.button !== 0) return;
    setSelected([]);
    if (event.pointerType !== 'mouse') return;
    layer.current!.setPointerCapture(event.pointerId);
    setFrame({ x: event.clientX, y: event.clientY, toX: event.clientX, toY: event.clientY });
  };
  const moveFrame = (event: PointerEvent) => {
    if (!frame) return;
    const next = { ...frame, toX: event.clientX, toY: event.clientY };
    const box = bounds(next);
    setFrame(next);
    setSelected(
      [...layer.current!.querySelectorAll('button')]
        .filter((button) => {
          const rect = button.getBoundingClientRect();
          return rect.left < box.left + box.width && rect.right > box.left && rect.top < box.top + box.height && rect.bottom > box.top;
        })
        .map((button) => button.textContent),
    );
  };

  return (
    <nav ref={layer} aria-label="Ярлики робочого столу" className={styles.layer} onPointerDown={startFrame} onPointerMove={moveFrame} onPointerUp={() => setFrame(null)} onPointerCancel={() => setFrame(null)}>
      <ul className={styles.icons}>
        {shortcuts.map((shortcut) => (
          <li key={shortcut.label}>
            <button
              type="button"
              className={styles.icon}
              data-selected={selected.includes(shortcut.label) || undefined}
              onClick={(event) => onClick(event, shortcut)}
              onDoubleClick={() => !matchMedia('(pointer: coarse)').matches && launch(shortcut)}
            >
              <Icon name={shortcut.icon} size={48} />
              <span>{shortcut.label}</span>
            </button>
          </li>
        ))}
      </ul>
      {frame && <div className={styles.frame} style={bounds(frame)} />}
    </nav>
  );
}
