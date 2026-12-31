import type { AppId } from '@/data/apps';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { skillGroups } from '@/data/skills';
import { system } from '@/data/system';

export interface CommandResult {
  lines: string[];
  clear?: boolean;
  open?: { app: AppId; param?: string };
}

const text = (...lines: string[]): CommandResult => ({ lines });

const HELP: [string, string][] = [
  ['help', 'список команд'],
  ['about', 'коротко про розробника'],
  ['projects', 'перелік проєктів'],
  ['open <назва>', 'відкрити проєкт, наприклад open port'],
  ['skills', 'технології'],
  ['contact', 'контакти'],
  ['ver', 'версія системи'],
  ['date', 'поточні дата й час'],
  ['clear', 'очистити екран'],
];

const commands: Record<string, (args: string[]) => CommandResult> = {
  help: () => text('Доступні команди:', ...HELP.map(([name, about]) => `  ${name.padEnd(15)}${about}`)),
  about: () => text(`${profile.name}, ${profile.role}`, profile.headline.join(', '), '', profile.bio),
  projects: () => text(...projects.map((project) => `  ${project.id.padEnd(14)}${project.name}. ${project.tagline}`), '', 'Щоб відкрити проєкт, введіть open і його назву.'),
  open([id]) {
    if (!id) return text('Вкажіть проєкт. Наприклад: open portune');
    const project = projects.find((item) => item.id === id || item.name.toLowerCase() === id);
    if (!project) return text(`Проєкту «${id}» немає. Команда projects покаже всі назви.`);
    return { lines: [`Відкриваємо ${project.name}…`], open: { app: 'project', param: project.id } };
  },
  skills: () => text(...skillGroups.map((group) => `  ${group.title}: ${group.items.map((item) => item.name).join(', ')}`)),
  contact: () => text(...profile.contacts.filter((contact) => contact.value).map((contact) => `  ${contact.label.padEnd(18)}${contact.value}`)),
  ver: () => text(`${system.name} ${system.edition} [версія ${system.version}]`),
  date: () => text(new Date().toLocaleString('uk-UA')),
  clear: () => ({ lines: [], clear: true }),
  sudo: () => text('Ви вже адміністратор. Відповідальність теж ваша.'),
};
commands.cls = commands.clear!;
commands.contacts = commands.contact!;
commands.dir = commands.projects!;

export const commandNames = ['help', 'about', 'projects', 'open', 'skills', 'contact', 'ver', 'date', 'clear'];

export function run(input: string): CommandResult {
  const [name = '', ...args] = input.trim().toLowerCase().split(/\s+/);
  if (!name) return text();
  const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
  return command ? command(args) : text(`«${name}» не є командою. Введіть help, щоб побачити список.`);
}
