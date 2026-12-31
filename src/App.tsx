import { lazy, Suspense, useEffect, useRef } from 'react';
import { createStory } from '@/animations/scroll';
import { BootScreen } from '@/components/boot/BootScreen';
import { ShutdownScreen } from '@/components/boot/ShutdownScreen';
import { Site } from '@/components/boot/Site';
import { Stage } from '@/components/boot/Stage';
import { WelcomeScreen } from '@/components/boot/WelcomeScreen';
import { profile } from '@/data/profile';
import { useDeepLink } from '@/hooks/useDeepLink';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import { prefersReducedMotion } from '@/utils/quality';
import styles from './App.module.css';

const Desktop = lazy(() => import('@/components/desktop/Desktop'));

export function App() {
  const intro = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const boot = useRef<HTMLDivElement>(null);
  const desktop = useRef<HTMLDivElement>(null);
  const welcome = useRef<HTMLDivElement>(null);
  const site = useRef<HTMLDivElement>(null);
  const interactive = useSystem((state) => state.phase === 'desktop');

  useEffect(
    () =>
      createStory({
        intro: intro.current!,
        stage: stage.current!,
        boot: boot.current!,
        desktop: desktop.current!,
        welcome: welcome.current!,
        site: site.current!,
      }),
    [],
  );
  useDeepLink();

  // Хто прийшов за посиланням на розділ, одразу читає його з клавіатури.
  useEffect(() => {
    if (interactive && useDesktop.getState().touched) desktop.current?.querySelector<HTMLElement>('[role="dialog"][data-active]')?.focus({ preventScroll: true });
  }, [interactive]);

  return (
    <main>
      <h1 className="visually-hidden">
        {profile.name}, {profile.role}. Інтерактивне портфоліо RE:BOOT
      </h1>
      <Site ref={site} />
      <Stage ref={stage} />
      <BootScreen ref={boot} />
      <WelcomeScreen ref={welcome} />
      <div ref={desktop} className={styles.desktop} inert={!interactive}>
        <Suspense fallback={null}>
          <Desktop />
        </Suspense>
      </div>
      <ShutdownScreen />
      <div ref={intro} className={prefersReducedMotion() ? styles.introShort : styles.intro} aria-hidden />
      <div className={styles.end} aria-hidden />
    </main>
  );
}
