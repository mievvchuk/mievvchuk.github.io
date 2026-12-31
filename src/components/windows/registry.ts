import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { apps, type AppId } from '@/data/apps';
import { projectById } from '@/data/projects';

export interface AppProps {
  param?: string;
  windowId: string;
}

type View = LazyExoticComponent<ComponentType<AppProps>>;

/** Кожен застосунок завантажується окремо, під час першого відкриття. */
export const appViews: Record<AppId, View> = {
  computer: lazy(() => import('@/apps/Computer/Computer')),
  profile: lazy(() => import('@/apps/Profile/Profile')),
  projects: lazy(() => import('@/apps/Projects/Projects')),
  project: lazy(() => import('@/apps/Projects/ProjectDetails')),
  skills: lazy(() => import('@/apps/Skills/Skills')),
  experience: lazy(() => import('@/apps/Experience/Experience')),
  contacts: lazy(() => import('@/apps/Contacts/Contacts')),
  resume: lazy(() => import('@/apps/Resume/Resume')),
  recycle: lazy(() => import('@/apps/System/RecycleBin')),
  terminal: lazy(() => import('@/apps/Terminal/Terminal')),
  notepad: lazy(() => import('@/apps/Notepad/Notepad')),
  minesweeper: lazy(() => import('@/apps/Minesweeper/Minesweeper')),
  display: lazy(() => import('@/apps/System/DisplayProperties')),
  about: lazy(() => import('@/apps/System/About')),
};

export function windowTitle(app: AppId, param?: string) {
  if (app === 'project') return projectById(param ?? '')?.name ?? apps.project.title;
  if (app === 'notepad' && param) return `${param} – Блокнот`;
  return apps[app].title;
}
