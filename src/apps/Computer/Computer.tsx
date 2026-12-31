import { Icon } from '@/components/ui/Icon';
import { Explorer, Group, PaneBox, PaneLink } from '@/components/windows/Explorer';
import type { AppProps } from '@/components/windows/registry';
import { apps, type AppId } from '@/data/apps';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { system } from '@/data/system';
import { useDesktop } from '@/stores/useDesktop';
import styles from './Computer.module.css';

const files: { app: AppId; note: string }[] = [
  { app: 'projects', note: `Проєктів: ${projects.length}` },
  { app: 'profile', note: profile.role },
  { app: 'skills', note: profile.headline.join(', ') },
  { app: 'experience', note: 'Навчання та цілі' },
  { app: 'resume', note: 'Одна сторінка' },
  { app: 'contacts', note: 'Як зі мною зв’язатися' },
];

export default function Computer({ windowId }: AppProps) {
  const { open, navigate } = useDesktop.getState();
  const links = profile.contacts.filter((contact) => contact.href);
  const go = (app: AppId) => (app === 'projects' ? navigate(windowId, app) : open(app));

  return (
    <Explorer
      windowId={windowId}
      icon="computer"
      address="Мій комп’ютер"
      status={`Об’єктів: ${files.length + 1 + links.length}`}
      pane={
        <>
          <PaneBox title="Системні завдання">
            <PaneLink icon="chip" onClick={() => open('skills')}>
              Переглянути відомості про систему
            </PaneLink>
            <PaneLink icon="display" onClick={() => open('display')}>
              Змінити шпалери
            </PaneLink>
          </PaneBox>
          <PaneBox title="Інші місця">
            <PaneLink icon="bin" onClick={() => open('recycle')}>
              Кошик
            </PaneLink>
            <PaneLink icon="terminal" onClick={() => open('terminal')}>
              Командний рядок
            </PaneLink>
          </PaneBox>
          <PaneBox title="Докладно">
            <p>
              <b>{system.name}</b>
              <br />
              {system.edition}, версія {system.version}
            </p>
          </PaneBox>
        </>
      }
    >
      <div className={styles.groups}>
        <Group title="Файли, що зберігаються на цьому комп’ютері">
          <ul className={styles.tiles}>
            {files.map(({ app, note }) => (
              <li key={app}>
                <button type="button" onClick={() => go(app)}>
                  <Icon name={apps[app].icon} size={48} />
                  <span>
                    {apps[app].title}
                    <small>{note}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Group>
        <Group title="Жорсткі диски">
          <ul className={styles.tiles}>
            <li>
              <button type="button" onClick={() => navigate(windowId, 'projects')}>
                <Icon name="drive" size={48} />
                <span>
                  Локальний диск (C:)
                  <small>Портфоліо</small>
                </span>
              </button>
            </li>
          </ul>
        </Group>
        <Group title="Мережні розташування">
          <ul className={styles.tiles}>
            {links.map((link) => (
              <li key={link.id}>
                <a href={link.href!} target="_blank" rel="noopener">
                  <Icon name={link.id} size={48} />
                  <span>
                    {link.label}
                    <small>{link.value}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Group>
      </div>
    </Explorer>
  );
}
