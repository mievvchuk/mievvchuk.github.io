import type { Ref } from 'react';
import { Logo } from '@/components/ui/Logo';
import { profile } from '@/data/profile';
import { system } from '@/data/system';
import { useSystem } from '@/stores/useSystem';
import styles from './BootScreen.module.css';

/** Завантаження системи. Лишається на екрані, доки код робочого столу справді не завантажиться. */
export function BootScreen({ ref }: { ref: Ref<HTMLDivElement> }) {
  const ready = useSystem((state) => state.desktopReady);
  return (
    <div ref={ref} className={styles.boot} data-hold={!ready || undefined} aria-hidden>
      <div className={styles.brand}>
        <Logo className={styles.logo} />
        <p className={styles.name}>{system.name}</p>
        <p className={styles.edition}>{system.edition}</p>
      </div>
      <div className={styles.track}>
        <div className={styles.blocks}>
          <i />
          <i />
          <i />
        </div>
      </div>
      <p className={styles.footer}>{profile.nameLatin}, 2026</p>
    </div>
  );
}
