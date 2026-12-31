import { ArrowUp } from 'lucide-react';
import { useEffect, useRef } from 'react';
import controls from '@/components/ui/controls.module.css';
import { Icon } from '@/components/ui/Icon';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { useDesktop } from '@/stores/useDesktop';
import styles from './Projects.module.css';

const github = profile.contacts.find((contact) => contact.id === 'github')?.href;

export default function Projects() {
  const selectedId = useDesktop((state) => state.selectedProject);
  const select = useDesktop((state) => state.selectProject);
  const open = useDesktop((state) => state.open);
  const project = projects.find((item) => item.id === selectedId) ?? projects[0]!;
  const shot = project.shots[0];
  const list = useRef<HTMLUListElement>(null);

  // Під час туру виділена папка завжди в полі зору.
  useEffect(() => {
    list.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  return (
    <div className={styles.explorer}>
      <div className={styles.toolbar}>
        <button type="button" onClick={() => open('profile')}>
          <ArrowUp size={16} aria-hidden />
          Мій профіль
        </button>
        <button type="button" onClick={() => open('project', project.id)}>
          <Icon name="folder" size={20} />
          Відкрити
        </button>
        {github && (
          <a href={`${github}?tab=repositories`} target="_blank" rel="noopener">
            <Icon name="github" size={20} />
            Усі репозиторії
          </a>
        )}
      </div>
      <p className={styles.address}>
        Адреса: <span>C:\Портфоліо\Проєкти\{project.name}</span>
      </p>

      <div className={styles.body}>
        <ul ref={list} className={styles.folders} aria-label="Проєкти">
          {projects.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === project.id}
                onClick={(event) => (event.detail === 0 ? open('project', item.id) : select(item.id))}
                onDoubleClick={() => open('project', item.id)}
              >
                <span className={styles.folder}>
                  <Icon name="folder" size={54} />
                  {item.shots[0] ? <img src={item.shots[0].src} alt="" loading="lazy" /> : <i style={{ background: item.color }}>{item.name[0]}</i>}
                </span>
                <span className={styles.label}>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <article key={project.id} className={styles.preview} aria-live="polite">
          {shot ? (
            <img className={styles.shot} src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
          ) : (
            <div className={styles.cover} style={{ backgroundColor: project.color }}>
              <Icon name="folder" size={88} />
            </div>
          )}
          <div className={styles.info}>
            <h3>{project.name}</h3>
            <p className={styles.tagline}>{project.tagline}</p>
            <p>{project.description[0]}</p>
            {project.tech.length > 0 && <p className={styles.tech}>{project.tech.join(', ')}</p>}
            <button type="button" className={controls.button} onClick={() => open('project', project.id)}>
              Відкрити проєкт
            </button>
          </div>
        </article>
      </div>
      <p className={styles.status}>
        Об’єктів: {projects.length}
        {project.status && <span>{project.status}</span>}
      </p>
    </div>
  );
}
