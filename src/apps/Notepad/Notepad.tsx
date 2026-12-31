import { useState } from 'react';
import type { AppProps } from '@/components/windows/registry';
import { notepadStory, recycleBin } from '@/data/system';
import styles from './Notepad.module.css';

const FILE = 'історія.txt';

export default function Notepad({ param }: AppProps) {
  const source = recycleBin.find((file) => file.name === param)?.text ?? notepadStory;
  const [text, setText] = useState(source);
  const [wrap, setWrap] = useState(true);

  const save = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: param ?? FILE });
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.notepad}>
      <div className={styles.menu}>
        <button type="button" onClick={() => setText('')}>
          Новий
        </button>
        <button type="button" onClick={() => setText(source)}>
          Відновити
        </button>
        <button type="button" onClick={save}>
          Зберегти як…
        </button>
        <button type="button" aria-pressed={wrap} onClick={() => setWrap(!wrap)}>
          Перенесення рядків
        </button>
      </div>
      <textarea value={text} onChange={(event) => setText(event.target.value)} wrap={wrap ? 'soft' : 'off'} aria-label={param ?? FILE} spellCheck={false} />
    </div>
  );
}
