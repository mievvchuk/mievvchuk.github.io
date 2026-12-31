import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, type Ref } from 'react';
import { story } from '@/animations/scroll';
import { useSound } from '@/hooks/useSound';
import { useSystem } from '@/stores/useSystem';
import styles from './IntroBar.module.css';

/** Рядок клавіш унизу, як у меню BIOS. Кожну дію можна виконати і клавішею, і кнопкою. */
export function IntroBar({ ref }: { ref: Ref<HTMLDivElement> }) {
  const visible = useSystem((state) => state.phase === 'intro');
  const [sound, toggleSound] = useSound();

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === 'Escape') story.skip();
      else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('a, button')) story.play();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [visible]);

  return (
    <nav ref={ref} className={styles.bar} aria-label="Керування вступом" inert={!visible}>
      <button type="button" onClick={story.skip}>
        <kbd>Esc</kbd>Пропустити вступ
      </button>
      <button type="button" onClick={story.play} className={styles.play}>
        <kbd>Enter</kbd>Увійти
      </button>
      <a href="/cv/">Резюме без анімації</a>
      <button type="button" onClick={toggleSound} aria-pressed={sound} className={styles.sound}>
        {sound ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
        <span>{sound ? 'Вимкнути звук' : 'Увімкнути звук'}</span>
      </button>
    </nav>
  );
}
