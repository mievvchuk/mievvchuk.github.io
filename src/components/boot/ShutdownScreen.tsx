import { useEffect, useState } from 'react';
import { story } from '@/animations/scroll';
import { Logo } from '@/components/ui/Logo';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';
import { prefersReducedMotion } from '@/utils/quality';
import { sound } from '@/utils/sound';
import styles from './ShutdownScreen.module.css';

type Step = 'message' | 'collapse' | 'fade';

/** Завершення роботи: повідомлення, згасання променя, повернення камери до столу. */
export function ShutdownScreen() {
  const running = useSystem((state) => state.phase === 'shutdown');
  const [step, setStep] = useState<Step>('message');

  useEffect(() => {
    if (!running) return;
    setStep('message');
    sound.shutdown();
    story.lock(true);
    const reduced = prefersReducedMotion();
    const timers = [
      setTimeout(() => setStep('collapse'), 1500),
      setTimeout(() => {
        setStep('fade');
        const { restartBios, setPhase } = useSystem.getState();
        useDesktop.getState().reset();
        restartBios();
        sound.quiet();
        story.lock(false);
        if (reduced) story.toTop();
        else story.rewind();
        setTimeout(() => setPhase('intro'), reduced ? 0 : 600);
      }, 2150),
    ];
    return () => timers.forEach(clearTimeout);
  }, [running]);

  if (!running) return null;
  return (
    <div className={styles.screen} data-step={step} role="status">
      <div className={styles.picture}>
        <Logo size={72} />
        <p>Завершення роботи RE:BOOT…</p>
      </div>
      <i className={styles.beam} />
    </div>
  );
}
