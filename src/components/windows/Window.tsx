import gsap from 'gsap';
import { Suspense, useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Icon } from '@/components/ui/Icon';
import { apps } from '@/data/apps';
import { useDesktop, type WindowState } from '@/stores/useDesktop';
import { clampRect, resizeRect, type Edge, type Rect } from '@/utils/geometry';
import { prefersReducedMotion } from '@/utils/quality';
import { appViews, windowTitle } from './registry';
import styles from './Window.module.css';

const EDGES: Edge[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] };

const apply = (element: HTMLElement, rect: Rect) => {
  element.style.left = `${rect.x}px`;
  element.style.top = `${rect.y}px`;
  element.style.width = `${rect.w}px`;
  element.style.height = `${rect.h}px`;
};

/** Анімує згортання до кнопки на панелі завдань і відкриття з неї. */
function useWindowMotion(id: string, minimized: boolean) {
  const frame = useRef<HTMLElement>(null);
  const mounted = useRef(false);

  useLayoutEffect(() => {
    const element = frame.current!;
    const first = !mounted.current;
    mounted.current = true;
    if (prefersReducedMotion() || (first && minimized)) {
      gsap.set(element, { autoAlpha: minimized ? 0 : 1 });
      return;
    }
    if (first) {
      gsap.fromTo(element, { autoAlpha: 0, scale: 0.94, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.24, ease: 'power2.out' });
      return;
    }
    const task = document.getElementById(`task-${id}`)?.getBoundingClientRect();
    const away = {
      x: task ? task.left + task.width / 2 - element.offsetLeft - element.offsetWidth / 2 : 0,
      y: innerHeight - element.offsetTop - element.offsetHeight / 2,
      scale: 0.12,
      autoAlpha: 0,
    };
    const tween = minimized
      ? gsap.to(element, { ...away, duration: 0.3, ease: 'power2.in', overwrite: true })
      : gsap.to(element, { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.3, ease: 'power2.out', overwrite: true });
    return () => {
      tween.kill();
    };
  }, [id, minimized]);

  return frame;
}

export function Window({ win }: { win: WindowState }) {
  const { id, app, param, minimized, maximized, z } = win;
  const meta = apps[app];
  const View = appViews[app];
  const titleId = useId();
  const frame = useWindowMotion(id, minimized);
  const active = useDesktop((state) => state.activeId === id);
  const compact = useDesktop((state) => state.compact);
  const manual = useDesktop((state) => state.control === 'manual');
  const { focus, close, minimize, toggleMaximize, setRect } = useDesktop.getState();
  const title = windowTitle(app, param);
  const filled = maximized || (compact && !meta.fixed);
  const movable = !filled && !compact;

  // Після ручного відкриття фокус переходить у вікно; під час туру він лишається на місці.
  useEffect(() => {
    if (active && manual && !minimized && !frame.current?.contains(document.activeElement)) frame.current?.focus({ preventScroll: true });
  }, [active, manual, minimized, frame]);

  /** Веде вказівник до відпускання. Геометрію пише напряму в DOM, а в стор кладе лише підсумок. */
  const track = (event: PointerEvent<HTMLElement>, next: (dx: number, dy: number) => Rect) => {
    if (event.button !== 0 || !movable) return;
    event.preventDefault();
    const { clientX, clientY, currentTarget, pointerId } = event;
    const element = frame.current!;
    let rect: Rect | null = null;
    currentTarget.setPointerCapture(pointerId);
    const move = (e: globalThis.PointerEvent) => {
      rect = next(e.clientX - clientX, e.clientY - clientY);
      apply(element, rect);
    };
    const end = () => {
      currentTarget.removeEventListener('pointermove', move);
      currentTarget.removeEventListener('pointerup', end);
      currentTarget.removeEventListener('pointercancel', end);
      if (rect) setRect(id, rect);
    };
    currentTarget.addEventListener('pointermove', move);
    currentTarget.addEventListener('pointerup', end);
    currentTarget.addEventListener('pointercancel', end);
  };

  const area = () => useDesktop.getState().area;
  const onTitleKey = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow || !movable || event.target !== event.currentTarget) return;
    event.preventDefault();
    const [dx, dy] = arrow;
    setRect(id, event.shiftKey ? resizeRect(win, 'se', dx, dy, area()) : clampRect({ ...win, x: win.x + dx, y: win.y + dy }, area()));
  };

  return (
    <section
      ref={frame}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={styles.window}
      data-active={active || undefined}
      data-filled={filled || undefined}
      data-centered={(compact && meta.fixed) || undefined}
      data-app={app}
      style={filled ? { zIndex: z } : { zIndex: z, left: win.x, top: win.y, width: win.w, height: win.h }}
      onPointerDownCapture={() => focus(id)}
      onKeyDown={(event) => {
        if (event.key === 'F4' && event.altKey) {
          event.preventDefault();
          close(id);
        }
      }}
    >
      <header
        className={styles.title}
        tabIndex={movable ? 0 : undefined}
        role={movable ? 'group' : undefined}
        aria-label={movable ? `Заголовок вікна «${title}». Стрілки рухають вікно, Shift зі стрілками змінює розмір` : undefined}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest('button')) return;
          track(event, (dx, dy) => clampRect({ ...win, x: win.x + dx, y: win.y + dy }, area()));
        }}
        onDoubleClick={(event) => !(event.target as HTMLElement).closest('button') && !compact && toggleMaximize(id)}
        onKeyDown={onTitleKey}
      >
        <Icon name={meta.icon} />
        <h2 id={titleId}>{title}</h2>
        <div className={styles.controls}>
          <button type="button" className={styles.min} onClick={() => minimize(id)} aria-label={`Згорнути «${title}»`} />
          {!compact && (
            <button
              type="button"
              className={maximized ? styles.restore : styles.max}
              disabled={meta.fixed}
              onClick={() => toggleMaximize(id)}
              aria-label={`${maximized ? 'Відновити розмір' : 'Розгорнути'} «${title}»`}
            />
          )}
          <button type="button" className={styles.close} onClick={() => close(id)} aria-label={`Закрити «${title}»`} />
        </div>
      </header>
      <div className={styles.body}>
        <ErrorBoundary>
          <Suspense fallback={<p className={styles.loading}>Відкриваємо…</p>}>
            <View param={param} windowId={id} />
          </Suspense>
        </ErrorBoundary>
      </div>
      {movable &&
        !meta.fixed &&
        EDGES.map((edge) => (
          <i key={edge} className={styles.edge} data-edge={edge} onPointerDown={(event) => track(event, (dx, dy) => resizeRect(win, edge, dx, dy, area()))} />
        ))}
    </section>
  );
}
