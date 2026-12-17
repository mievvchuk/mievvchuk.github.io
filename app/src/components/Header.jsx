import { useEffect, useState } from 'react';

const links = [
  { id: 'about', label: 'Про мене' },
  { id: 'stack', label: 'Стек' },
  { id: 'projects', label: 'Проєкти' },
  { id: 'path', label: 'Шлях' },
  { id: 'contact', label: 'Контакти' },
];

export default function Header() {
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Підсвічуємо пункт меню секції, яка зараз на екрані
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));

    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <a className="logo" href="#top">Михайло Євчук</a>
      <button className="burger" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? 'Закрити' : 'Меню'}
      </button>
      <nav id="nav" className={open ? 'open' : ''}>
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'on' : ''} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
