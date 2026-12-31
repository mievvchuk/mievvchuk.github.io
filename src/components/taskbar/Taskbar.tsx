import { Volume2, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { story } from '@/animations/scroll';
import { Icon } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { windowTitle } from '@/components/windows/registry';
import { apps } from '@/data/apps';
import { useSound } from '@/hooks/useSound';
import { useDesktop } from '@/stores/useDesktop';
import { sound } from '@/utils/sound';
import { Clock } from './Clock';
import { StartMenu } from './StartMenu';
import { TourBalloon } from './TourBalloon';
import styles from './Taskbar.module.css';

export function Taskbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const start = useRef<HTMLButtonElement>(null);
  const windows = useDesktop((state) => state.windows);
  const activeId = useDesktop((state) => state.activeId);
  const toggle = useDesktop((state) => state.toggleFromTaskbar);
  const [soundOn, toggleSound] = useSound();

  const closeMenu = (restoreFocus: boolean) => {
    setMenuOpen(false);
    if (restoreFocus) start.current?.focus({ preventScroll: true });
  };

  return (
    <>
      {menuOpen && <StartMenu anchor={start} onClose={closeMenu} />}
      <footer className={styles.bar} aria-label="Панель завдань">
        <button
          ref={start}
          type="button"
          className={styles.start}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => {
            sound.click();
            setMenuOpen((open) => !open);
          }}
        >
          <Logo size={20} />
          Пуск
        </button>
        <div className={styles.quick} role="group" aria-label="Швидкий запуск">
          <button type="button" onClick={useDesktop.getState().showDesktop} title="Згорнути всі вікна" aria-label="Згорнути всі вікна">
            <Icon name="desktop" size={20} />
          </button>
          <button type="button" onClick={story.leave} title="На головну сторінку" aria-label="На головну сторінку">
            <Icon name="globe" size={20} />
          </button>
        </div>
        <ul className={styles.tasks} aria-label="Відкриті вікна">
          {windows.map(({ id, app, param }) => (
            <li key={id}>
              <button id={`task-${id}`} type="button" className={styles.task} data-active={id === activeId || undefined} aria-pressed={id === activeId} onClick={() => toggle(id)} title={windowTitle(app, param)}>
                <Icon name={apps[app].icon} />
                <span>{windowTitle(app, param)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.tray}>
          <TourBalloon />
          <button type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Вимкнути звук' : 'Увімкнути звук'}>
            {soundOn ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
          </button>
          <Clock />
        </div>
      </footer>
    </>
  );
}
