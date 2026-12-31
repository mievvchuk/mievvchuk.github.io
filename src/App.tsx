import { lazy, Suspense, useEffect, useRef } from 'react';
import { createStory } from '@/animations/scroll';
import { tourSteps } from '@/animations/tour';
import { BootScreen } from '@/components/boot/BootScreen';
import { IntroBar } from '@/components/boot/IntroBar';
import { ShutdownScreen } from '@/components/boot/ShutdownScreen';
import { Stage } from '@/components/boot/Stage';
import { profile } from '@/data/profile';
import { useDeepLink } from '@/hooks/useDeepLink';
import { useSystem } from '@/stores/useSystem';
import { prefersReducedMotion } from '@/utils/quality';
import styles from './App.module.css';

const Desktop = lazy(() => import('@/components/desktop/Desktop'));

export function App() {
  const intro = useRef<HTMLDivElement>(null);
  const tour = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const boot = useRef<HTMLDivElement>(null);
  const desktop = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const interactive = useSystem((state) => state.phase === 'desktop');

  useEffect(
    () =>
      createStory({
        intro: intro.current!,
        tour: tour.current!,
        stage: stage.current!,
        boot: boot.current!,
        desktop: desktop.current!,
        bar: bar.current!,
      }),
    [],
  );
  useDeepLink();

  return (
    <main>
      <h1 className="visually-hidden">
        {profile.name}, {profile.role}. Інтерактивне портфоліо RE:BOOT
      </h1>
      <IntroBar ref={bar} />
      <Stage ref={stage} />
      <BootScreen ref={boot} />
      <div ref={desktop} className={styles.desktop} inert={!interactive}>
        <Suspense fallback={null}>
          <Desktop />
        </Suspense>
      </div>
      <ShutdownScreen />
      <div ref={intro} className={prefersReducedMotion() ? styles.introShort : styles.intro} aria-hidden />
      <div ref={tour} style={{ height: `calc(${tourSteps.length * 70}svh + 100svh)` }} aria-hidden />
    </main>
  );
}
