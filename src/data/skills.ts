import type { SkillGroup } from '../types/content';

export const skillGroups: SkillGroup[] = [
  {
    id: 'core',
    title: 'Основний стек',
    items: [
      { name: 'React', icon: 'react', usedIn: 'Portune, Port, Електронна черга' },
      { name: 'TypeScript', icon: 'typescript', usedIn: 'Portune, Port, Електронна черга' },
      { name: 'JavaScript', icon: 'javascript', usedIn: 'Port, Glide Browser' },
      { name: 'Node.js', icon: 'node', usedIn: 'Portune, Port' },
      { name: 'HTML', icon: 'html' },
      { name: 'CSS', icon: 'css' },
    ],
  },
  {
    id: 'tools',
    title: 'Інструменти',
    items: [
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'Visual Studio Code', icon: 'vscode' },
      { name: 'Vite', icon: 'vite', usedIn: 'Portune, Електронна черга' },
    ],
  },
  {
    id: 'confirmed',
    title: 'Використано у проєктах',
    note: 'Лише те, що є у коді репозиторіїв.',
    items: [
      { name: 'PostgreSQL', icon: 'database', usedIn: 'Port, Електронна черга' },
      { name: 'Go', icon: 'go', usedIn: 'Електронна черга' },
      { name: 'Tailwind CSS', icon: 'tailwind', usedIn: 'Portune, Електронна черга' },
      { name: 'Electron', icon: 'electron', usedIn: 'Portune' },
      { name: 'Python', icon: 'python', usedIn: 'Glide Browser' },
      { name: 'C#', icon: 'csharp', usedIn: 'Portune, навчальні роботи' },
    ],
  },
];
