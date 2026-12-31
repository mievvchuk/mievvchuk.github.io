import controls from '@/components/ui/controls.module.css';
import { Logo } from '@/components/ui/Logo';
import type { AppProps } from '@/components/windows/registry';
import { profile } from '@/data/profile';
import { system } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import styles from './System.module.css';

export default function About({ windowId }: AppProps) {
  const close = useDesktop((state) => state.close);
  return (
    <div className={styles.about}>
      <header>
        <Logo size={58} />
        <p>
          <b>{system.name}</b>
          {system.edition}
        </p>
      </header>
      <div className={styles.aboutText} tabIndex={0} role="region" aria-label="Відомості">
        <p>
          Версія {system.version}. Автор: {profile.name}.
        </p>
        <p>React, TypeScript, Three.js, React Three Fiber, GSAP, Lenis і Zustand. Кімнату змодельовано кодом, звуки синтезує браузер.</p>
        <p>{system.disclaimer}</p>
      </div>
      <div className={styles.actions}>
        <button type="button" className={controls.button} onClick={() => close(windowId)}>
          OK
        </button>
      </div>
    </div>
  );
}
