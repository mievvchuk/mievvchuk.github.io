import { useState } from 'react';
import controls from '@/components/ui/controls.module.css';
import { Icon } from '@/components/ui/Icon';
import { recycleBin } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import { sound } from '@/utils/sound';
import styles from './System.module.css';

export default function RecycleBin() {
  const [files, setFiles] = useState(recycleBin);
  const open = useDesktop((state) => state.open);

  return (
    <div className={styles.bin}>
      <div className={styles.files} tabIndex={0} role="region" aria-label="Файли в кошику">
        {files.length ? (
          <table>
            <thead>
              <tr>
                <th scope="col">Назва</th>
                <th scope="col">Розмір</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.name}>
                  <td>
                    <button type="button" onClick={() => open('notepad', file.name)}>
                      <Icon name={file.name.includes('node_modules') ? 'folder' : 'text'} size={22} />
                      {file.name}
                    </button>
                  </td>
                  <td>{file.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Кошик порожній. Баги й незавершені ідеї зникли, але ненадовго.</p>
        )}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={controls.button}
          disabled={!files.length}
          onClick={() => {
            sound.click();
            setFiles([]);
          }}
        >
          Очистити кошик
        </button>
        <button type="button" className={controls.button} disabled={files.length === recycleBin.length} onClick={() => setFiles(recycleBin)}>
          Відновити все
        </button>
      </div>
    </div>
  );
}
