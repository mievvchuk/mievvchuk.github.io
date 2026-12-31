import { ArrowLeft, ArrowRight, ChevronsUp, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useDesktop } from '@/stores/useDesktop';
import { MenuBar, type Menu } from './MenuBar';
import styles from './Explorer.module.css';

interface Step {
  label: string;
  run: () => void;
}

interface ExplorerProps {
  windowId: string;
  icon: string;
  address: string;
  back?: Step;
  forward?: Step;
  tools?: ReactNode;
  view?: Menu['items'];
  pane: ReactNode;
  status: ReactNode;
  children: ReactNode;
}

const Round = ({ step, icon: Glyph, name }: { step?: Step; icon: LucideIcon; name: string }) => (
  <button type="button" className={styles.round} disabled={!step} onClick={step?.run} title={step?.label}>
    <span>
      <Glyph size={17} strokeWidth={3} aria-hidden />
    </span>
    {name}
  </button>
);

/** Оболонка провідника: меню, кнопки, адреса, синя панель завдань і рядок стану. */
export function Explorer({ windowId, icon, address, back, forward, tools, view = [], pane, status, children }: ExplorerProps) {
  const { open, close, minimize, toggleMaximize, navigate } = useDesktop.getState();
  const content = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  // Нова тека завжди починається згори.
  useEffect(() => {
    content.current?.scrollTo(0, 0);
    body.current?.scrollTo(0, 0);
  }, [address]);

  const menus: Menu[] = [
    {
      label: 'Файл',
      items: [{ label: 'Командний рядок', run: () => open('terminal') }, { label: 'Блокнот', run: () => open('notepad') }, null, { label: 'Закрити', run: () => close(windowId) }],
    },
    { label: 'Вигляд', items: [...view, ...(view.length ? [null] : []), { label: 'На весь екран або назад', run: () => toggleMaximize(windowId) }, { label: 'Згорнути', run: () => minimize(windowId) }] },
    {
      label: 'Перехід',
      items: [
        { label: 'Мій комп’ютер', run: () => navigate(windowId, 'computer') },
        { label: 'Мої проєкти', run: () => navigate(windowId, 'projects') },
        null,
        { label: 'Мій профіль', run: () => open('profile') },
        { label: 'Технології', run: () => open('skills') },
        { label: 'Контакти', run: () => open('contacts') },
      ],
    },
    { label: 'Довідка', items: [{ label: 'Про RE:BOOT', run: () => open('about') }] },
  ];

  return (
    <div className={styles.explorer}>
      <MenuBar menus={menus} />
      <div className={styles.toolbar}>
        <Round step={back} icon={ArrowLeft} name="Назад" />
        <Round step={forward} icon={ArrowRight} name="Вперед" />
        <button type="button" onClick={() => navigate(windowId, 'computer')} disabled={windowId === 'computer'}>
          <Icon name="folder" size={24} />
          <ChevronsUp size={14} aria-hidden className={styles.up} />
          Вгору
        </button>
        {tools}
      </div>
      <p className={styles.address}>
        Адреса
        <span>
          <Icon name={icon} />
          {address}
        </span>
      </p>
      <div ref={body} className={styles.body}>
        <aside className={styles.pane} aria-label="Панель завдань теки" tabIndex={-1}>
          {pane}
        </aside>
        <div ref={content} className={styles.content} tabIndex={0} role="region" aria-label={address}>
          {children}
        </div>
      </div>
      <p className={styles.status}>{status}</p>
    </div>
  );
}

export const PaneBox = ({ title, children }: { title: string; children: ReactNode }) => (
  <details open className={styles.box}>
    <summary>{title}</summary>
    <div>{children}</div>
  </details>
);

export const PaneLink = ({ icon, children, onClick, href }: { icon: string; children: ReactNode; onClick?: () => void; href?: string }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener" className={styles.link}>
      <Icon name={icon} size={18} />
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={styles.link}>
      <Icon name={icon} size={18} />
      {children}
    </button>
  );

export const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={styles.group}>
    <h3>{title}</h3>
    {children}
  </section>
);
