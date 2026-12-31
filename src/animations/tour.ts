import type { AppId } from '@/data/apps';

/** Порядок розділів для кнопки «Далі». Гортає їх лише сам відвідувач, скрол вікон не перемикає. */
export const tour: AppId[] = ['profile', 'projects', 'skills', 'experience', 'contacts'];

/** Наступний розділ після відкритого. Останній веде до початку. */
export const nextSection = (current: AppId | undefined): AppId => tour[(tour.indexOf(current ?? 'contacts') + 1) % tour.length]!;
