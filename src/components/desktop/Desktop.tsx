import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Taskbar } from '@/components/taskbar/Taskbar';
import { Window } from '@/components/windows/Window';
import { wallpapers } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import { ContextMenu, type MenuPoint } from './ContextMenu';
import { DesktopIcons } from './DesktopIcons';
import styles from './Desktop.module.css';

const COMPACT = '(max-width: 760px), (max-height: 480px)';

export default function Desktop() {
  const surface = useRef<HTMLDivElement>(null);
  const windows = useDesktop((state) => state.windows);
  const wallpaperId = useDesktop((state) => state.wallpaper);
  const wallpaper = wallpapers.find((item) => item.id === wallpaperId) ?? wallpapers[0]!;
  const [menu, setMenu] = useState<MenuPoint | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const element = surface.current!;
    const compact = matchMedia(COMPACT);
    const measure = () => useDesktop.getState().setArea({ w: element.clientWidth, h: element.clientHeight }, compact.matches);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    useSystem.getState().setDesktopReady();
    return () => observer.disconnect();
  }, []);

  const openMenu = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('[role="dialog"]')) return;
    event.preventDefault();
    const box = (event.target as HTMLElement).getBoundingClientRect();
    // Клавіша меню не дає координат, тому відкриваємо біля елемента у фокусі.
    setMenu(event.clientX || event.clientY ? { x: event.clientX, y: event.clientY } : { x: box.left + 20, y: box.top + 20 });
  };

  return (
    <div className={styles.desktop} style={{ backgroundColor: wallpaper.color }}>
      {wallpaper.src && <img key={wallpaper.id} className={styles.wallpaper} src={wallpaper.src} alt="" />}
      <div ref={surface} className={styles.surface} onContextMenu={openMenu}>
        <DesktopIcons key={refresh} />
        {windows.map((win) => (
          <Window key={win.key} win={win} />
        ))}
      </div>
      <Taskbar />
      {menu && <ContextMenu at={menu} onClose={() => setMenu(null)} onRefresh={() => setRefresh((count) => count + 1)} />}
    </div>
  );
}
