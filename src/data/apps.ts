export type AppId =
  | 'computer'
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
  computer: { title: 'Мій комп’ютер', icon: 'computer', size: { w: 780, h: 560 } },
  profile: { title: 'Мій профіль', icon: 'user', size: { w: 780, h: 580 } },
  projects: { title: 'Мої проєкти', icon: 'folder', size: { w: 980, h: 640 } },
  project: { title: 'Проєкт', icon: 'folder', size: { w: 980, h: 640 } },
  skills: { title: 'Технології', icon: 'chip', size: { w: 540, h: 600 } },
  experience: { title: 'Освіта та досвід', icon: 'book', size: { w: 800, h: 580 } },
  contacts: { title: 'Контакти', icon: 'mail', size: { w: 820, h: 560 } },
  resume: { title: 'Резюме', icon: 'document', size: { w: 800, h: 640 } },
  recycle: { title: 'Кошик', icon: 'bin', size: { w: 680, h: 440 } },
  terminal: { title: 'Командний рядок', icon: 'terminal', size: { w: 720, h: 440 } },
  notepad: { title: 'Блокнот', icon: 'notepad', size: { w: 560, h: 460 } },
  minesweeper: { title: 'Сапер', icon: 'mine', size: { w: 260, h: 340 }, fixed: true },
  display: { title: 'Властивості: Екран', icon: 'display', size: { w: 450, h: 510 }, fixed: true },
  about: { title: 'Про RE:BOOT', icon: 'logo', size: { w: 470, h: 430 }, fixed: true },
};

/** Розділи, на які можна послатися напряму: `/#/projects`, `/#/projects/port`. */
export const routableApps: AppId[] = ['profile', 'projects', 'skills', 'experience', 'contacts', 'resume'];
