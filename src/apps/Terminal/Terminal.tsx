import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { system } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import { commandNames, run } from './commands';
import styles from './Terminal.module.css';

const PROMPT = 'C:\\Портфоліо>';
const GREETING = [`${system.name} ${system.edition} [версія ${system.version}]`, 'Введіть help, щоб побачити команди.', ''];

export default function Terminal() {
  const [lines, setLines] = useState(GREETING);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [position, setPosition] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  const submit = () => {
    const result = run(value);
    setLines((current) => (result.clear ? [] : [...current, `${PROMPT}${value}`, ...result.lines, '']));
    if (value.trim()) {
      setHistory((items) => [...items, value]);
      setPosition(history.length + 1);
    }
    setValue('');
    if (result.open) useDesktop.getState().open(result.open.app, result.open.param);
  };

  const recall = (index: number) => {
    const next = Math.max(0, Math.min(history.length, index));
    setPosition(next);
    setValue(history[next] ?? '');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') submit();
    else if (event.key === 'ArrowUp') recall(position - 1);
    else if (event.key === 'ArrowDown') recall(position + 1);
    else if (event.key === 'Tab' && value && !event.shiftKey) {
      const match = commandNames.find((name) => name.startsWith(value) && name !== value);
      if (!match) return;
      setValue(match);
    } else return;
    event.preventDefault();
  };

  return (
    // Натискання будь-де у вікні повертає курсор у рядок вводу, як у справжній консолі.
    <div ref={screen} className={styles.screen} onClick={() => !getSelection()?.toString() && input.current?.focus({ preventScroll: true })}>
      <pre role="log">{lines.join('\n')}</pre>
      <label className={styles.prompt}>
        <span>{PROMPT}</span>
        <input ref={input} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown} aria-label="Команда" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
      </label>
    </div>
  );
}
