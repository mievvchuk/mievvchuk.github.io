import { profile } from '../../data/profile.ts';
import { projects } from '../../data/projects.ts';
import { skillGroups } from '../../data/skills.ts';
import { timeline } from '../../data/timeline.ts';

/**
 * Семантичне резюме без стилів і скриптів. Його показує вікно «Резюме»,
 * а під час збірки з нього виходить статична сторінка /cv/.
 */
export function CvDocument({ level: H = 'h2' }: { level?: 'h2' | 'h3' }) {
  const contacts = profile.contacts.filter((contact) => contact.value && contact.href);
  const Sub = H === 'h2' ? 'h3' : 'h4';
  return (
    <>
      <p className="cv-lead">{profile.bio}</p>

      <section id="contacts">
        <H>Контакти</H>
        <ul className="cv-inline">
          {profile.location && <li>{profile.location}</li>}
          {contacts.map((contact) => (
            <li key={contact.id}>
              {contact.label}: <a href={contact.href!}>{contact.value}</a>
            </li>
          ))}
        </ul>
      </section>

      <section id="skills">
        <H>Технології</H>
        <dl className="cv-skills">
          {skillGroups.map((group) => (
            <div key={group.id}>
              <dt>{group.title}</dt>
              <dd>{group.items.map((item) => item.name).join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="projects">
        <H>Проєкти</H>
        {projects.map((project) => (
          <article key={project.id} id={project.id}>
            <Sub>{project.name}</Sub>
            <p className="cv-tagline">{project.tagline}</p>
            <p>{project.description[0]}</p>
            {project.features.length > 1 && (
              <ul>
                {project.features.slice(0, 4).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            )}
            {(project.tech.length > 0 || project.status) && (
              <p className="cv-meta">{[project.tech.join(', '), project.status].filter(Boolean).join('. ')}</p>
            )}
            {project.repo && (
              <p>
                <a href={project.repo}>Код проєкту «{project.name}» на GitHub</a>
              </p>
            )}
          </article>
        ))}
      </section>

      <section id="experience">
        <H>Освіта та розвиток</H>
        {timeline.map((entry) => (
          <article key={entry.id}>
            <Sub>
              {entry.title}
              {entry.period && <span className="cv-period">{entry.period}</span>}
            </Sub>
            <p>{entry.text}</p>
          </article>
        ))}
      </section>
    </>
  );
}
