import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import controls from '@/components/ui/controls.module.css';
import { Icon } from '@/components/ui/Icon';
import type { AppProps } from '@/components/windows/registry';
import { projectById } from '@/data/projects';
import styles from './ProjectDetails.module.css';

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function ProjectDetails({ param }: AppProps) {
  const project = projectById(param ?? '');
  const [index, setIndex] = useState(0);
  if (!project) return <p className={styles.missing}>Такого проєкту немає. Відкрийте «Мої проєкти», щоб побачити всі.</p>;

  const { shots } = project;
  const shot = shots[index];
  const move = (step: number) => setIndex((index + step + shots.length) % shots.length);

  return (
    <article className={styles.page} tabIndex={0} aria-label={project.name}>
      {shot && (
        <figure className={styles.viewer}>
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
          <figcaption>
            {shots.length > 1 && (
              <button type="button" onClick={() => move(-1)} aria-label="Попередній скриншот">
                <ChevronLeft size={20} aria-hidden />
              </button>
            )}
            <span aria-live="polite">
              {shot.alt}
              {shots.length > 1 && ` (${index + 1} з ${shots.length})`}
            </span>
            {shots.length > 1 && (
              <button type="button" onClick={() => move(1)} aria-label="Наступний скриншот">
                <ChevronRight size={20} aria-hidden />
              </button>
            )}
          </figcaption>
        </figure>
      )}

      <div className={styles.columns}>
        <div className={styles.main}>
          <header>
            <p className={styles.name}>{project.name}</p>
            <p className={styles.tagline}>{project.tagline}</p>
          </header>
          {project.description.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <List title="Можливості" items={project.features} />
          <List title="Як побудовано" items={project.architecture} />
        </div>

        <aside className={styles.side} aria-label="Відомості про проєкт">
          {project.status && (
            <div>
              <h3>Стан</h3>
              <p>{project.status}</p>
            </div>
          )}
          {project.tech.length > 0 && (
            <div>
              <h3>Технології</h3>
              <ul>
                {project.tech.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          )}
          {(project.repo || project.repoPrivate || project.demo) && (
            <div className={styles.links}>
              <h3>Посилання</h3>
              {project.demo && (
                <a className={controls.button} href={project.demo} target="_blank" rel="noopener">
                  <Icon name="globe" size={18} />
                  Відкрити демо
                </a>
              )}
              {project.repo && (
                <a className={controls.button} href={project.repo} target="_blank" rel="noopener">
                  <Icon name="github" size={18} />
                  Репозиторій
                </a>
              )}
              {project.repoPrivate && <p>Репозиторій закритий.</p>}
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
