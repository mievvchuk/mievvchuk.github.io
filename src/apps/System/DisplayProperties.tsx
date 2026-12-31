import { useState } from 'react';
import controls from '@/components/ui/controls.module.css';
import type { AppProps } from '@/components/windows/registry';
import { wallpapers } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import styles from './System.module.css';

const thumb = (src: string) => src.replace('.webp', '-thumb.webp');

export default function DisplayProperties({ windowId }: AppProps) {
  const current = useDesktop((state) => state.wallpaper);
  const { setWallpaper, close } = useDesktop.getState();
  const [chosen, setChosen] = useState(current);
  const wallpaper = wallpapers.find((item) => item.id === chosen)!;

  return (
    <form
      className={styles.display}
      onSubmit={(event) => {
        event.preventDefault();
        setWallpaper(chosen);
        close(windowId);
      }}
    >
      <div className={styles.monitor}>
        <div style={{ background: wallpaper.src ? `center / cover url(${thumb(wallpaper.src)})` : wallpaper.color }} />
      </div>
      <fieldset className={controls.group}>
        <legend>Тло робочого столу</legend>
        {wallpapers.map((item) => (
          <label key={item.id}>
            <input type="radio" name="wallpaper" value={item.id} checked={item.id === chosen} onChange={() => setChosen(item.id)} />
            <i style={{ background: item.src ? `center / cover url(${thumb(item.src)})` : item.color }} />
            {item.name}
          </label>
        ))}
      </fieldset>
      <div className={styles.actions}>
        <button type="submit" className={controls.button}>
          OK
        </button>
        <button type="button" className={controls.button} onClick={() => close(windowId)}>
          Скасувати
        </button>
        <button type="button" className={controls.button} disabled={chosen === current} onClick={() => setWallpaper(chosen)}>
          Застосувати
        </button>
      </div>
    </form>
  );
}
