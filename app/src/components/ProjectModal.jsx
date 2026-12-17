import { useEffect, useRef, useState } from 'react';
import { duration, formatDate } from '../utils.js';

export default function ProjectModal({ project, onClose }) {
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);
  const count = project.imgs.length;
  const go = (i) => setIndex((i + count) % count);

  // Блокуємо скрол сторінки, ставимо фокус на «Закрити», слухаємо клавіші
  useEffect(() => {
    const before = document.activeElement;
    document.body.style.overflow = 'hidden';
    closeRef.current.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (count > 1 && e.key === 'ArrowRight') setIndex((i) => (i + 1) % count);
      if (count > 1 && e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      before?.focus();
    };
  }, [count, onClose]);

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button ref={closeRef} className="close" onClick={onClose}>Закрити</button>

        <div className="gallery">
          {count > 0 ? (
            <img
              key={index}
              className={project.pixel ? 'pixel' : ''}
              src={project.imgs[index]}
              alt={`${project.name}, скриншот ${index + 1} з ${count}`}
            />
          ) : (
            <div className="no-shots">
              <span>{project.name}</span>
              <small>Скриншоти з'являться пізніше</small>
            </div>
          )}
          {count > 1 && (
            <>
              <button className="arrow prev" onClick={() => go(index - 1)} aria-label="Попередній скриншот">‹</button>
              <button className="arrow next" onClick={() => go(index + 1)} aria-label="Наступний скриншот">›</button>
              <div className="dots">
                {project.imgs.map((src, i) => (
                  <button key={src} className={i === index ? 'on' : ''} onClick={() => setIndex(i)} aria-label={`Скриншот ${i + 1}`} />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="modal-body">
          <h2 id="modal-title">{project.name}</h2>
          <p>{project.desc}</p>

          <dl className="meta">
            <div><dt>Час розробки</dt><dd>{duration(project)}</dd></div>
            <div><dt>Період</dt><dd>{formatDate(project.from)} – {project.to ? formatDate(project.to) : 'зараз'}</dd></div>
            <div><dt>Коміти</dt><dd>{project.commits}</dd></div>
          </dl>

          <ul className="tags">
            {project.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>

          <a className="btn" href={`https://github.com/mievvchuk/${project.repo}`} target="_blank" rel="noreferrer">
            Відкрити код на GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
