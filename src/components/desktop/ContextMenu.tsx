import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useDesktop } from '@/stores/useDesktop';
import { moveFocus } from '@/utils/focus';
import styles from './ContextMenu.module.css';

export interface MenuPoint {
  x: number;
  y: number;
}

interface Props {
  at: MenuPoint;
  onClose: () => void;
  onRefresh: () => void;
}

export function ContextMenu({ at, onClose, onRefresh }: Props) {
  const menu = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(at);
  const { open, showDesktop } = useDesktop.getState();

  useLayoutEffect(() => {
    const { offsetWidth, offsetHeight } = menu.current!;
    setPosition({ x: Math.min(at.x, innerWidth - offsetWidth - 4), y: Math.min(at.y, innerHeight - offsetHeight - 4) });
    const previous = document.activeElement as HTMLElement | null;
    menu.current!.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [at]);

  useEffect(() => {
    const outside = (event: PointerEvent) => !menu.current?.contains(event.target as Node) && onClose();
    addEventListener('pointerdown', outside, true);
    return () => removeEventListener('pointerdown', outside, true);
  }, [onClose]);

  const items: ({ label: string; run: () => void } | null)[] = [
    { label: 'Оновити', run: onRefresh },
    { label: 'Згорнути всі вікна', run: showDesktop },
    null,
    { label: 'Відкрити провідник', run: () => open('projects') },
    { label: 'Командний рядок', run: () => open('terminal') },
    { label: 'Блокнот', run: () => open('notepad') },
    null,
    { label: 'Змінити шпалери', run: () => open('display') },
    { label: 'Про RE:BOOT', run: () => open('about') },
  ];

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      onClose();
    } else moveFocus(event, menu.current!);
  };

  return (
    <div ref={menu} role="menu" aria-label="Меню робочого столу" tabIndex={-1} className={styles.menu} style={{ left: position.x, top: position.y }} onKeyDown={onKeyDown} onContextMenu={(event) => event.preventDefault()}>
      {items.map((item, index) =>
        item ? (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              item.run();
            }}
          >
            {item.label}
          </button>
        ) : (
          <hr key={index} />
        ),
      )}
    </div>
  );
}
