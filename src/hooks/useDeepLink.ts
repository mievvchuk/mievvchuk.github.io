import { useEffect } from 'react';
import { story } from '@/animations/scroll';
import { routableApps, type AppId } from '@/data/apps';
import { projectById } from '@/data/projects';
import { useDesktop } from '@/stores/useDesktop';

/** Розбирає адреси вигляду `#/projects/port`. */
export function parseRoute(hash: string): { app: AppId; param?: string } | null {
  const [section, id] = hash.replace(/^#\/?/, '').split('/');
  if (section === 'projects' && id && projectById(id)) return { app: 'project', param: id };
  return routableApps.includes(section as AppId) ? { app: section as AppId } : null;
}

export const routeFor = (app: AppId, param?: string) =>
  app === 'project' ? `#/projects/${param}` : routableApps.includes(app) ? `#/${app}` : null;

/** Пряме посилання пропускає вступ і відкриває потрібне вікно. Адреса змінюється разом з активним вікном. */
export function useDeepLink() {
  useEffect(() => {
    const follow = () => {
      const route = parseRoute(location.hash);
      if (!route) return;
      story.skip();
      useDesktop.getState().open(route.app, route.param);
    };
    follow();
    addEventListener('hashchange', follow);

    const unsubscribe = useDesktop.subscribe((state, previous) => {
      const left = previous.control === 'manual' && state.control === 'tour';
      if (!left && (state.control !== 'manual' || state.activeId === previous.activeId)) return;
      const active = left ? undefined : state.windows.find((win) => win.id === state.activeId);
      const route = active && routeFor(active.app, active.param);
      history.replaceState(null, '', route ?? location.pathname + location.search);
    });
    return () => {
      removeEventListener('hashchange', follow);
      unsubscribe();
    };
  }, []);
}
