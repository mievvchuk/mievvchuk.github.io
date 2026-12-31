import { Bomb, Flag, Frown, Laugh, Smile } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { AppProps } from '@/components/windows/registry';
import { useDesktop } from '@/stores/useDesktop';
import { clampRect } from '@/utils/geometry';
import { sound } from '@/utils/sound';
import { createGame, levels, minesLeft, openCell, toggleFlag, type Cell, type Level } from './game';
import styles from './Minesweeper.module.css';

const digits = (value: number) => String(Math.max(-99, Math.min(999, value))).padStart(3, '0');
const LONG_PRESS = 380;

function cellLabel(cell: Cell, index: number, cols: number) {
  const place = `Рядок ${Math.floor(index / cols) + 1}, стовпець ${(index % cols) + 1}: `;
  if (cell.flag) return `${place}прапорець`;
  if (!cell.open) return `${place}закрито`;
  if (cell.mine) return `${place}міна`;
  return `${place}${cell.near || 'порожньо'}`;
}

export default function Minesweeper({ windowId }: AppProps) {
  const [game, setGame] = useState(() => createGame(levels[0]!));
  const [seconds, setSeconds] = useState(0);
  const [cursor, setCursor] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const press = useRef<{ timer: number; long: boolean }>({ timer: 0, long: false });
  const { level, cells, status, exploded } = game;

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'lost') sound.error();
    if (status === 'won') sound.startup();
  }, [status]);

  // Вікно фіксованого розміру підлаштовується під поле.
  useLayoutEffect(() => {
    const { windows, area, control } = useDesktop.getState();
    const win = windows.find((item) => item.id === windowId);
    const frame = root.current?.closest('section');
    if (!win || !frame || !root.current) return;
    const w = root.current.scrollWidth + 6;
    const h = root.current.scrollHeight + frame.querySelector('header')!.offsetHeight + 3;
    useDesktop.setState({ control, windows: windows.map((item) => (item.id === windowId ? { ...item, ...clampRect({ ...win, w, h }, area) } : item)) });
  }, [level, windowId]);

  const restart = (next: Level) => {
    setGame(createGame(next));
    setSeconds(0);
    setCursor(0);
  };

  const flag = (index: number) => setGame((state) => toggleFlag(state, index));

  const onPointerDown = (event: PointerEvent, index: number) => {
    press.current.long = false;
    if (event.pointerType === 'mouse') return;
    press.current.timer = window.setTimeout(() => {
      press.current.long = true;
      navigator.vibrate?.(18);
      flag(index);
    }, LONG_PRESS);
  };
  const cancelPress = () => clearTimeout(press.current.timer);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -level.cols, ArrowDown: level.cols }[event.key];
    if (step) {
      event.preventDefault();
      const next = cursor + step;
      const wraps = Math.abs(step) === 1 && Math.floor(next / level.cols) !== Math.floor(cursor / level.cols);
      if (next < 0 || next >= cells.length || wraps) return;
      setCursor(next);
      (board.current?.children[next] as HTMLElement | undefined)?.focus();
    } else if (event.key.toLowerCase() === 'f' || event.key.toLowerCase() === 'а') flag(cursor);
  };

  const Face = status === 'lost' ? Frown : status === 'won' ? Laugh : Smile;

  return (
    <div ref={root} className={styles.game}>
      <div className={styles.menu}>
        {levels.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === level.id} onClick={() => restart(item)}>
            {item.name}
          </button>
        ))}
      </div>
      <div className={styles.frame}>
        <div className={styles.panel}>
          <output aria-label="Лишилося мін">{digits(minesLeft(game))}</output>
          <button type="button" onClick={() => restart(level)} aria-label="Нова гра">
            <Face size={20} strokeWidth={2.2} aria-hidden />
          </button>
          <output aria-label="Секунд">{digits(seconds)}</output>
        </div>
        <div ref={board} role="group" aria-label="Поле. Стрілки рухають курсор, Enter відкриває клітинку, F ставить прапорець" className={styles.board} style={{ ['--cols' as string]: level.cols }} onKeyDown={onKeyDown}>
          {cells.map((cell, index) => (
            <button
              key={index}
              type="button"
              tabIndex={index === cursor ? 0 : -1}
              aria-label={cellLabel(cell, index, level.cols)}
              data-open={cell.open || undefined}
              data-near={cell.open && !cell.mine ? cell.near : undefined}
              data-exploded={index === exploded || undefined}
              onFocus={() => setCursor(index)}
              onPointerDown={(event) => onPointerDown(event, index)}
              onPointerUp={cancelPress}
              onPointerCancel={cancelPress}
              onPointerLeave={cancelPress}
              onClick={() => !press.current.long && setGame((state) => openCell(state, index))}
              onContextMenu={(event) => {
                event.preventDefault();
                event.stopPropagation();
                // На дотик прапорець уже поставило довге натискання.
                if (!press.current.long && matchMedia('(pointer: fine)').matches) flag(index);
              }}
            >
              {cell.flag ? <Flag size={14} fill="#d8261c" color="#7a0f08" aria-hidden /> : cell.open && cell.mine ? <Bomb size={16} fill="#111" aria-hidden /> : cell.open && cell.near ? cell.near : null}
            </button>
          ))}
        </div>
      </div>
      <p className="visually-hidden" role="status">
        {status === 'won' ? `Перемога за ${seconds} с` : status === 'lost' ? 'Міна. Гру завершено' : ''}
      </p>
    </div>
  );
}
