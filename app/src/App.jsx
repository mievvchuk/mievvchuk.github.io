import { useCallback, useEffect, useState } from 'react';
import Scene from './components/Scene.jsx';
import Header from './components/Header.jsx';
import About from './components/About.jsx';
import Stack from './components/Stack.jsx';
import Projects from './components/Projects.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import TechIcon from './components/TechIcon.jsx';
import { timeline } from './data.js';

// Тема сайту повторює тему системи або браузера
function useSystemDark() {
  const query = '(prefers-color-scheme: dark)';
  const [dark, setDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (e) => setDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return dark;
}

export default function App() {
  const dark = useSystemDark();
  const [project, setProject] = useState(null);
  const close = useCallback(() => setProject(null), []);

  return (
    <>
      <Scene dark={dark} />
      <Header />

      <main id="top">
        <section className="hero">
          <p className="hero-role">Full-Stack розробник з Хмельницького</p>
          <h1>Михайло<br />Євчук</h1>
          <div className="hero-foot">
            <p>Пишу вебзастосунки на React і TypeScript, бекенди на NestJS і FastAPI, Telegram-ботів та інструменти з AI.</p>
            <div className="actions">
              <a className="btn" href="#projects">Переглянути проєкти</a>
              <a className="btn ghost" href="https://github.com/mievvchuk" target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </div>
        </section>

        <About />
        <Stack dark={dark} />
        <Projects onOpen={setProject} />

        <section id="path" className="path">
          <h2>Шлях</h2>
          <ol>
            {timeline.map((t) => (
              <li key={t.year}>
                <span>{t.year}</span>
                <p>{t.text}</p>
              </li>
            ))}
          </ol>
          <p className="note">Тестові дані в цьому блоці, справжні додам пізніше.</p>
        </section>

        <section id="contact" className="contact">
          <h2>Давайте працювати разом</h2>
          <p className="lead">Шукаю першу роботу Frontend або Full-Stack розробником і відкритий до фриланс-проєктів.</p>
          <div className="actions">
            <a className="btn" href="https://github.com/mievvchuk" target="_blank" rel="noreferrer">
              <TechIcon tech={{ name: 'GitHub', icon: 'github' }} size={18} />
              github.com/mievvchuk
            </a>
            <span className="soon">Пошта й Telegram з'являться тут</span>
          </div>
        </section>
      </main>

      <footer className="footer">© 2026 Михайло Євчук</footer>

      {project && <ProjectModal project={project} onClose={close} />}
    </>
  );
}
