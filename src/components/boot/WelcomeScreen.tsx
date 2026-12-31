import type { Ref } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Logo } from '@/components/ui/Logo';
import { profile } from '@/data/profile';
import { system } from '@/data/system';
import styles from './WelcomeScreen.module.css';

/** Екран входу між завантаженням і робочим столом. */
export function WelcomeScreen({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={styles.welcome} aria-hidden>
      <div className={styles.middle}>
        <div className={styles.brand}>
          <Logo size={84} />
          <p>{system.name}</p>
        </div>
        <div className={styles.user}>
          {profile.photo ? <img src={profile.photo.src} alt="" /> : <Icon name="user" size={72} />}
          <div>
            <p className={styles.name}>{profile.name}</p>
            <p>Завантаження особистих параметрів…</p>
          </div>
        </div>
      </div>
    </div>
  );
}
