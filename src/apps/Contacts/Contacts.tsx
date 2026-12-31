import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import styles from './Contacts.module.css';

type Copied = 'idle' | 'done' | 'failed';

export default function Contacts() {
  const contacts = profile.contacts.filter((contact) => contact.value && contact.href);
  const email = contacts.find((contact) => contact.id === 'email');
  const [copied, setCopied] = useState<Copied>('idle');

  const copy = async () => {
    const text = [profile.name, profile.role, ...contacts.map((contact) => `${contact.label}: ${contact.value}`)].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 3000);
  };

  return (
    <div className={styles.client}>
      <div className={styles.toolbar}>
        {email && (
          <a href={email.href!}>
            <Icon name="mail" size={30} />
            Написати листа
          </a>
        )}
        <button type="button" onClick={copy}>
          <Icon name="notepad" size={30} />
          Копіювати контакти
        </button>
        {profile.resumeFile ? (
          <a href={profile.resumeFile} download>
            <Icon name="document" size={30} />
            Завантажити резюме
          </a>
        ) : (
          <a href="/cv/" target="_blank" rel="noopener">
            <Icon name="document" size={30} />
            Резюме для друку
          </a>
        )}
      </div>
      <div className={styles.body}>
        <section className={styles.book} aria-label="Адресна книга">
          <h3>Адресна книга</h3>
          <ul>
            {contacts.map((contact) => (
              <li key={contact.id}>
                <a href={contact.href!} {...(contact.id !== 'email' && { target: '_blank', rel: 'noopener' })}>
                  <Icon name={contact.id === 'email' ? 'mail' : contact.id} size={32} />
                  <span>
                    <b>{contact.label}</b>
                    {contact.value}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <article className={styles.letter} tabIndex={0} aria-label="Лист">
          <dl>
            <dt>Від:</dt>
            <dd>{profile.name}</dd>
            <dt>Кому:</dt>
            <dd>Вам</dd>
            <dt>Тема:</dt>
            <dd>Давайте зробимо щось разом</dd>
          </dl>
          <div className={styles.text}>
            <p>Вітаю!</p>
            <p>
              Я {profile.role}, працюю з {profile.headline.join(', ')}. Можу розповісти про будь-який із {projects.length} проєктів портфоліо: чому він з’явився, як побудований і що в ньому ще не виходить.
            </p>
            <p>{profile.name}</p>
          </div>
        </article>
      </div>
      <p className={styles.status} role="status">
        {copied === 'done' ? 'Контакти скопійовано' : copied === 'failed' ? 'Браузер не дозволив копіювання. Виділіть адресу вручну.' : `Контактів: ${contacts.length}`}
      </p>
    </div>
  );
}
