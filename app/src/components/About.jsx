import { useEffect, useRef, useState } from 'react';
import { about, facts } from '../data.js';

// «Про мене»: блоки по черзі стають активними під час скролу,
// поки кристал стоїть праворуч.
export default function About() {
  const [current, setCurrent] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(Number(e.target.dataset.index))),
      { rootMargin: '-40% 0px -45% 0px' }
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" className="about">
      <div className="about-col">
        <div className="portrait" role="img" aria-label="Місце для фото">
          {/* Заміни на <img src="img/me.jpg" alt="Михайло Євчук" />, коли буде фото */}
          <span>МЄ</span>
        </div>
        <h2>Про мене</h2>

        {about.map((block, i) => (
          <article
            key={block.title}
            ref={(el) => (refs.current[i] = el)}
            data-index={i}
            className={`story${current === i ? ' on' : ''}`}
          >
            <h3>{block.title}</h3>
            <p>{block.text}</p>
          </article>
        ))}

        <dl className="facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
