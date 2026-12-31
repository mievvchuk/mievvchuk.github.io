import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Explorer, PaneBox, PaneLink } from '@/components/windows/Explorer';
import type { AppProps } from '@/components/windows/registry';
import { projectById, projects } from '@/data/projects';
import type { Project } from '@/types/content';
import { useDesktop } from '@/stores/useDesktop';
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

function Shots({ shots }: { shots: Project['shots'] }) {
  const [index, setIndex] = useState(0);
  const shot = shots[index];
  if (!shot) return null;
  const move = (step: number) => setIndex((index + step + shots.length) % shots.length);
  return (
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
  );
}

export default function ProjectDetails({ param, windowId }: AppProps) {
  const project = projectById(param ?? '');
  const { navigate, open } = useDesktop.getState();
  if (!project) return <p className={styles.missing}>Такого проєкту немає. Відкрийте «Мої проєкти», щоб побачити всі.</p>;

  const next = projects[(projects.indexOf(project) + 1) % projects.length]!;
  const toList = { label: 'Мої проєкти', run: () => navigate(windowId, 'projects') };
  const toNext = { label: `Наступний проєкт: ${next.name}`, run: () => navigate(windowId, 'project', next.id) };

  return (
    <Explorer
      windowId={windowId}
      icon="folder"
      address={`C:\\Портфоліо\\Проєкти\\${project.name}`}
      back={toList}
      forward={toNext}
      status={project.status ?? 'Готово'}
      pane={
        <>
          <PaneBox title="Завдання для проєкту">
            {project.demo && (
              <PaneLink icon="globe" href={project.demo}>
                Відкрити демо
              </PaneLink>
            )}
            {project.repo && (
              <PaneLink icon="github" href={project.repo}>
                Репозиторій
              </PaneLink>
            )}
            <PaneLink icon="mail" onClick={() => open('contacts')}>
              Запитати про проєкт
            </PaneLink>
            <PaneLink icon="folder" onClick={toNext.run}>
              Далі: {next.name}
            </PaneLink>
          </PaneBox>
          {project.tech.length > 0 && (
            <PaneBox title="Технології">
              <ul className={styles.tech}>
                {project.tech.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </PaneBox>
          )}
          {(project.status || project.repoPrivate) && (
            <PaneBox title="Докладно">
              {project.status && <p>{project.status}</p>}
              {project.repoPrivate && <p>Репозиторій закритий.</p>}
            </PaneBox>
          )}
        </>
      }
    >
      <article key={project.id} className={styles.page}>
        <header>
          <p className={styles.name}>{project.name}</p>
          <p className={styles.tagline}>{project.tagline}</p>
        </header>
        <Shots shots={project.shots} />
        {project.description.map((text) => (
          <p key={text}>{text}</p>
        ))}
        <List title="Можливості" items={project.features} />
        <List title="Як побудовано" items={project.architecture} />
      </article>
    </Explorer>
  );
}
