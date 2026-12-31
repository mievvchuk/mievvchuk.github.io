import { Icon } from '@/components/ui/Icon';
import controls from '@/components/ui/controls.module.css';
import { profile } from '@/data/profile';
import { skillGroups } from '@/data/skills';
import { useDesktop } from '@/stores/useDesktop';
import styles from './Profile.module.css';

const LINKS = new Set(['github', 'linkedin', 'telegram']);

export default function Profile() {
  const open = useDesktop((state) => state.open);
  const { photo } = profile;

  return (
    <div className={styles.profile} tabIndex={0} role="region" aria-label="Мій профіль">
      <header className={styles.banner}>
        {photo ? <img src={photo.src} alt={photo.alt} className={styles.photo} /> : <Icon name="user" size={96} className={styles.photo} />}
        <div>
          <p className={styles.name}>{profile.name}</p>
          <p className={styles.role}>{profile.role}</p>
          <p>{profile.headline.join(', ')}</p>
        </div>
      </header>

      <div className={styles.content}>
        <p className={styles.bio}>{profile.bio}</p>

        <div className={styles.actions}>
          <button type="button" className={controls.button} onClick={() => open('projects')}>
            <Icon name="folder" size={18} />
            Мої проєкти
          </button>
          <button type="button" className={controls.button} onClick={() => open('resume')}>
            <Icon name="document" size={18} />
            Переглянути резюме
          </button>
          {profile.contacts
            .filter((contact) => contact.href && LINKS.has(contact.id))
            .map((contact) => (
              <a key={contact.id} className={controls.button} href={contact.href!} target="_blank" rel="noopener">
                <Icon name={contact.id} size={18} />
                {contact.label}
              </a>
            ))}
        </div>

        <section>
          <h3>Технологічний стек</h3>
          <ul className={styles.stack}>
            {skillGroups[0]!.items.map((item) => (
              <li key={item.name}>
                <Icon name={item.icon} size={32} />
                {item.name}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Поточні цілі</h3>
          <ul className={styles.goals}>
            {profile.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
