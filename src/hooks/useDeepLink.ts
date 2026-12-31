import { useEffect } from 'react';
import { story } from '@/animations/scroll';
import { routableApps, type AppId } from '@/data/apps';
import { projectById } from '@/data/projects';
import { useDesktop } from '@/stores/useDesktop';
import { useSystem } from '@/stores/useSystem';

/** Розбирає адреси вигляду `#/projects/port`. */
export function parseRoute(hash: string): { app: AppId; param?: string } | null {
  const [section, id] = hash.replace(/^#\/?/, '').split('/');
  if (section === 'projects' && id && projectById(id)) return { app: 'project', param: id };
  return routableApps.includes(section as AppId) ? { app: section as AppId } : null;
}

export const routeFor = (app: AppId, param?: string) =>
  app === 'project' ? `#/projects/${param}` : routableApps.includes(app) ? `#/${app}` : null;

/** Відкриває розділ за адресою `#/…` і тримає адресу в парі з активним вікном. */
export function useDeepLink() {
  useEffect(() => {
    const follow = (animated: boolean) => {
      const route = parseRoute(location.hash);
      if (!route) return;
      useDesktop.getState().open(route.app, route.param);
      if (useSystem.getState().phase !== 'intro') return;
      if (animated) story.play(3.4);
      else story.skip();
    };
    const onHash = () => follow(true);
    follow(false);
    addEventListener('hashchange', onHash);

    const unsubscribe = useDesktop.subscribe((state, previous) => {
      const cleared = previous.touched && !state.touched;
      if (!cleared && (!state.touched || state.activeId === previous.activeId)) return;
      const active = cleared ? undefined : state.windows.find((win) => win.id === state.activeId);
      const route = active && routeFor(active.app, active.param);
      history.replaceState(null, '', route ?? location.pathname + location.search);
    });
    return () => {
      removeEventListener('hashchange', onHash);
      unsubscribe();
    };
  }, []);
}
