import { useState } from 'react';
import { projects } from '../data.js';
import { duration, formatDate } from '../utils.js';

const filters = [
  { id: 'all', label: 'Усі', test: () => true },
  { id: 'done', label: 'Готові', test: (p) => p.done },
  { id: 'wip', label: 'У розробці', test: (p) => !p.done },
];

export default function Projects({ onOpen }) {
  const [filter, setFilter] = useState('all');
  const shown = projects.filter(filters.find((f) => f.id === filter).test);

  return (
    <section id="projects" className="projects">
      <div className="projects-head">
        <div>
          <h2>Проєкти</h2>
          <p className="lead">Час розробки рахую від першого до останнього коміту. Натисни на проєкт, щоб побачити скриншоти й стек.</p>
        </div>
        <div className="filters" role="group" aria-label="Фільтр проєктів">
          {filters.map((f) => (
            <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
              <span>{projects.filter(f.test).length}</span>
            </button>
          ))}
        </div>
      </div>

      <ul className="rows">
        {shown.map((p) => (
          <li key={p.id}>
            <button className="row" onClick={() => onOpen(p)}>
              <span className="row-name">{p.name}</span>
              <span className="row-short">{p.short}</span>
              <span className="row-stack">{p.stack.slice(0, 3).join(', ')}</span>
              <span className={`row-time${p.done ? '' : ' live'}`}>
                {p.done ? duration(p) : `з ${formatDate(p.from)}`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
