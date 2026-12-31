import { Icon } from '@/components/ui/Icon';
import { Explorer, Group, PaneBox, PaneLink } from '@/components/windows/Explorer';
import type { AppProps } from '@/components/windows/registry';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { useDesktop } from '@/stores/useDesktop';
import styles from './Projects.module.css';

const github = profile.contacts.find((contact) => contact.id === 'github')?.href;

export default function Projects({ windowId }: AppProps) {
  const { open, navigate } = useDesktop.getState();

  return (
    <Explorer
      windowId={windowId}
      icon="folder"
      address="C:\Портфоліо\Проєкти"
      back={{ label: 'Мій комп’ютер', run: () => navigate(windowId, 'computer') }}
      status={`Об’єктів: ${projects.length}`}
      pane={
        <>
          <PaneBox title="Завдання для тек">
            {github && (
              <PaneLink icon="github" href={`${github}?tab=repositories`}>
                Усі репозиторії на GitHub
              </PaneLink>
            )}
            <PaneLink icon="mail" onClick={() => open('contacts')}>
              Обговорити проєкт
            </PaneLink>
          </PaneBox>
          <PaneBox title="Інші місця">
            <PaneLink icon="computer" onClick={() => navigate(windowId, 'computer')}>
              Мій комп’ютер
            </PaneLink>
            <PaneLink icon="user" onClick={() => open('profile')}>
              Мій профіль
            </PaneLink>
            <PaneLink icon="chip" onClick={() => open('skills')}>
              Технології
            </PaneLink>
          </PaneBox>
          <PaneBox title="Докладно">
            <p>
              <b>Проєкти</b>
              <br />
              Тека з файлами
            </p>
          </PaneBox>
        </>
      }
    >
      <div className={styles.page}>
        <Group title="Мої проєкти">
          <ul className={styles.tiles}>
            {projects.map((project) => {
              const shot = project.shots[0];
              return (
                <li key={project.id}>
                  <button type="button" onClick={() => navigate(windowId, 'project', project.id)}>
                    <span className={styles.thumb}>
                      {shot ? <img src={shot.src} alt="" width={shot.width} height={shot.height} loading="lazy" /> : <Icon name="folder" size={84} />}
                    </span>
                    <span className={styles.name}>{project.name}</span>
                    <span className={styles.tagline}>{project.tagline}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Group>
      </div>
    </Explorer>
  );
}
