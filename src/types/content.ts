/** Поле зі значенням null ще не заповнене: інтерфейс його не показує, а `npm run check:content` нагадує про нього. */
export type Pending<T> = T | null;

export interface Contact {
  id: 'email' | 'linkedin' | 'github' | 'telegram';
  label: string;
  value: Pending<string>;
  href: Pending<string>;
}

export interface Profile {
  name: string;
  nameLatin: string;
  role: string;
  headline: string[];
  bio: string;
  location: Pending<string>;
  photo: Pending<{ src: string; alt: string }>;
  goals: string[];
  contacts: Contact[];
  /** Шлях до PDF у public/, наприклад `/resume.pdf`. */
  resumeFile: Pending<string>;
}

export interface ProjectShot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string[];
  features: string[];
  architecture: string[];
  tech: string[];
  status: Pending<string>;
  repo: Pending<string>;
  /** Репозиторій існує, але закритий: посилання для відвідувача не працювало б. */
  repoPrivate?: boolean;
  demo: Pending<string>;
  shots: ProjectShot[];
  color: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  note?: string;
  items: { name: string; icon: string; usedIn?: string }[];
}

export interface TimelineEntry {
  id: string;
  title: string;
  /** Дата або період. null означає, що її ще не вказано. */
  period: Pending<string>;
  place: Pending<string>;
  text: string;
  kind: 'education' | 'learning' | 'projects' | 'goal';
}
