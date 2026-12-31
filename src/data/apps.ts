export type AppId =
  | 'profile'
  | 'projects'
  | 'project'
  | 'skills'
  | 'experience'
  | 'contacts'
  | 'resume'
  | 'recycle'
  | 'terminal'
  | 'notepad'
  | 'minesweeper'
  | 'display'
  | 'about';

export interface AppMeta {
  title: string;
  icon: string;
  size: { w: number; h: number };
  /** Вікно фіксованого розміру: без зміни розміру та розгортання. */
  fixed?: boolean;
}

export const apps: Record<AppId, AppMeta> = {
  profile: { title: 'Мій профіль', icon: 'user', size: { w: 720, h: 540 } },
  projects: { title: 'Мої проєкти', icon: 'folder', size: { w: 900, h: 590 } },
  project: { title: 'Проєкт', icon: 'folder', size: { w: 820, h: 600 } },
  skills: { title: 'Технології', icon: 'chip', size: { w: 480, h: 560 } },
  experience: { title: 'Освіта та досвід', icon: 'book', size: { w: 720, h: 540 } },
  contacts: { title: 'Контакти', icon: 'mail', size: { w: 780, h: 520 } },
  resume: { title: 'Резюме', icon: 'document', size: { w: 760, h: 620 } },
  recycle: { title: 'Кошик', icon: 'bin', size: { w: 620, h: 400 } },
  terminal: { title: 'Командний рядок', icon: 'terminal', size: { w: 660, h: 400 } },
  notepad: { title: 'Блокнот', icon: 'notepad', size: { w: 560, h: 460 } },
  minesweeper: { title: 'Сапер', icon: 'mine', size: { w: 260, h: 340 }, fixed: true },
  display: { title: 'Властивості: Екран', icon: 'display', size: { w: 430, h: 480 }, fixed: true },
  about: { title: 'Про RE:BOOT', icon: 'logo', size: { w: 440, h: 400 }, fixed: true },
};

/** Розділи, на які можна послатися напряму: `/#/projects`, `/#/projects/port`. */
export const routableApps: AppId[] = ['profile', 'projects', 'skills', 'experience', 'contacts', 'resume'];
