import { useState } from 'react';
import { stack, projects } from '../data.js';
import { projectsUsing } from '../utils.js';
import TechIcon, { brandColor } from './TechIcon.jsx';

// Стек технологій: при наведенні (або фокусі з клавіатури) на технологію
// праворуч показуємо її іконку, опис і проєкти, де вона використана.
export default function Stack({ dark }) {
  const [active, setActive] = useState(stack[0].items[2]); // спочатку React
  const used = projectsUsing(active, projects);

  return (
    <section id="stack" className="stack">
      <h2>Стек технологій</h2>
      <p className="lead">Наведи на технологію, щоб побачити, що це і де я її використав.</p>

      <div className="stack-grid">
        <div className="groups">
          {stack.map((g) => (
            <div key={g.group} className="group">
              <h3>{g.group}</h3>
              <ul>
                {g.items.map((tech) => (
                  <li key={tech.name}>
                    <button
                      className={`tech${active.name === tech.name ? ' on' : ''}`}
                      onMouseEnter={() => setActive(tech)}
                      onFocus={() => setActive(tech)}
                      onClick={() => setActive(tech)}
                    >
                      <TechIcon tech={tech} size={18} />
                      {tech.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <aside className="tech-card" aria-live="polite">
          <div key={active.name} className="tech-card-in">
            <div className="tech-badge">
              <TechIcon tech={active} size={44} color={brandColor(active, dark)} />
            </div>
            <h3>{active.name}</h3>
            <p>{active.text}</p>
            {used.length > 0 && (
              <p className="used">
                <span>Використовую в проєктах</span>
                {used.map((p) => p.name).join(', ')}
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
