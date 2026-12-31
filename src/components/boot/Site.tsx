import { ArrowDown, Volume2, VolumeX } from 'lucide-react';
import { useEffect, type Ref } from 'react';
import { story } from '@/animations/scroll';
import { profile } from '@/data/profile';
import { useSound } from '@/hooks/useSound';
import { useSystem } from '@/stores/useSystem';
import styles from './Site.module.css';

const links = [
  { href: '#/skills', label: 'Технології' },
  { href: '#/projects', label: 'Проєкти' },
  { href: '#/experience', label: 'Досвід' },
  { href: '/cv/', label: 'Резюме', wide: true },
];

/** Шапка й підказки навколо монітора. Розділи відкриваються вже всередині системи. */
export function Site({ ref }: { ref: Ref<HTMLDivElement> }) {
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
    <div ref={ref} className={styles.site} inert={!visible}>
      <header className={styles.header}>
        <p className={styles.name}>{profile.name}</p>
        <nav aria-label="Розділи">
          <a href="/" aria-current="page" className={styles.wide}>
            Головна
          </a>
          {links.map(({ href, label, wide }) => (
            <a key={href} href={href} className={wide ? styles.wide : undefined}>
              {label}
            </a>
          ))}
          <a href="#/contacts" className={styles.contact}>
            Зв’язатися
          </a>
        </nav>
      </header>
      <footer className={styles.footer}>
        <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Вимкнути звук' : 'Увімкнути звук'}>
          {sound ? <Volume2 size={19} aria-hidden /> : <VolumeX size={19} aria-hidden />}
        </button>
        <button type="button" onClick={() => story.play()} className={styles.play}>
          Гортайте, щоб увійти
          <ArrowDown size={17} aria-hidden />
        </button>
        <button type="button" onClick={story.skip}>
          Пропустити вступ
        </button>
      </footer>
    </div>
  );
}
