import type { AppId } from '@/data/apps';
import { projects } from '@/data/projects';

export interface TourStep {
  /** Відкриті вікна в порядку появи. Усі, крім active, згорнуті. */
  open: AppId[];
  active: AppId | null;
  /** Проєкт, виділений у провіднику. */
  project?: string;
  label: string;
}

/** Кроки історії робочого столу. Кожен займає однаковий відрізок скролу. */
export const tourSteps: TourStep[] = [
  { open: ['profile'], active: 'profile', label: 'Мій профіль' },
  { open: ['profile'], active: null, label: 'Робочий стіл' },
  ...projects.map((project) => ({
    open: ['profile', 'projects'] as AppId[],
    active: 'projects' as const,
    project: project.id,
    label: project.name,
  })),
  { open: ['profile', 'projects', 'skills'], active: 'skills', label: 'Технології' },
  { open: ['profile', 'projects', 'skills', 'experience'], active: 'experience', label: 'Освіта та досвід' },
  { open: ['profile', 'projects', 'skills', 'experience', 'contacts'], active: 'contacts', label: 'Контакти' },
];

export const stepAt = (progress: number) =>
  Math.min(tourSteps.length - 1, Math.max(0, Math.floor(progress * tourSteps.length)));
