import { Icon } from '@/components/ui/Icon';
import { profile } from '@/data/profile';
import { CvDocument } from './CvDocument';
import styles from './Resume.module.css';

export default function Resume() {
  return (
    <div className={styles.viewer}>
      <div className={styles.toolbar}>
        <a href="/cv/" target="_blank" rel="noopener">
          <Icon name="document" size={20} />
          Відкрити для друку
        </a>
        {profile.resumeFile && (
          <a href={profile.resumeFile} download>
            <Icon name="text" size={20} />
            Завантажити PDF
          </a>
        )}
      </div>
      <div className={styles.desk} tabIndex={0} role="region" aria-label="Резюме">
        <div className={styles.paper}>
          <p className={styles.name}>{profile.name}</p>
          <p className={styles.role}>{profile.role}</p>
          <CvDocument level="h3" />
        </div>
      </div>
    </div>
  );
}
