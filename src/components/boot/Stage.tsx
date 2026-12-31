import { lazy, Suspense, useEffect, useRef, useState, type Ref } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { introState, range, STAGE } from '@/scenes/CameraTransition/introState';
import { useSystem } from '@/stores/useSystem';
import { hasWebGL, prefersReducedMotion } from '@/utils/quality';
import styles from './Stage.module.css';

const RoomCanvas = lazy(() => import('@/scenes/ComputerRoom/RoomCanvas'));

/** Центр екрана на резервних рендерах у частках ширини та висоти. Значення друкує scripts/assets/capture.mjs. */
const FOCUS = { landscape: [0.49, 0.391], portrait: [0.5, 0.458] } as const;

type Mode = 'waiting' | 'webgl' | 'poster';

/** Наближає резервне зображення до екрана, коли WebGL недоступний. */
function usePosterZoom(enabled: boolean) {
  const poster = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enabled) return;
    let frame = 0;
    const draw = () => {
      const t = range(introState.progress, STAGE.dolly);
      const pass = range(introState.progress, STAGE.pass);
      if (poster.current) {
        poster.current.style.transform = `scale(${Math.pow(5.2, t * t * (3 - 2 * t))})`;
        poster.current.style.filter = pass > 0 ? `blur(${pass * 14}px) brightness(${1 - pass * 0.85})` : '';
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [enabled]);
  return poster;
}

export function Stage({ ref }: { ref: Ref<HTMLDivElement> }) {
  const [mode, setMode] = useState<Mode>('waiting');
  const [active, setActive] = useState(true);
  const scene = useSystem((state) => state.scene);
  const setScene = useSystem((state) => state.setScene);
  const still = prefersReducedMotion();
  const fallback = mode === 'poster' || scene === 'unavailable';
  const poster = usePosterZoom(fallback && !still);

  useEffect(() => {
    if (still || !hasWebGL()) {
      setMode('poster');
      setScene('unavailable');
      return;
    }
    // Сцену вантажимо після першого показу сторінки, щоб не затримувати текст і кнопки.
    const start = () => setMode('webgl');
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 300);
    return () => clearTimeout(id);
  }, [setScene, still]);

  useEffect(() => {
    // Коли кімнату закрито завантаженням, рендер зупиняється.
    let previous = true;
    const check = () => {
      const next = introState.progress < STAGE.boot[1] + 0.02;
      if (next !== previous) setActive((previous = next));
    };
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);

  return (
    <div ref={ref} className={styles.stage}>
      <div
        ref={poster}
        className={styles.poster}
        data-hidden={scene === 'ready' || undefined}
        style={{
          ['--focus-landscape' as string]: FOCUS.landscape.map((v) => `${v * 100}%`).join(' '),
          ['--focus-portrait' as string]: FOCUS.portrait.map((v) => `${v * 100}%`).join(' '),
        }}
      >
        <picture>
          <source srcSet={fallback ? '/textures/room-portrait-bios.webp' : '/textures/room-portrait.webp'} media="(max-aspect-ratio: 1/1)" />
          <img src={fallback ? '/textures/room-bios.webp' : '/textures/room.webp'} alt="Старий комп’ютер на дерев’яному столі у світлі настільної лампи" fetchPriority="high" />
        </picture>
      </div>
      {mode === 'webgl' && scene !== 'unavailable' && (
        <div className={styles.canvas} data-ready={scene === 'ready' || undefined}>
          <ErrorBoundary fallback={null} onError={() => setScene('unavailable')}>
            <Suspense fallback={null}>
              <RoomCanvas active={active} />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}
      <div className={styles.vignette} />
    </div>
  );
}
