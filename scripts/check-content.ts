// Показує, які дані портфоліо ще не заповнено.
import { existsSync } from 'node:fs';
import { profile } from '../src/data/profile.ts';
import { projects } from '../src/data/projects.ts';
import { timeline } from '../src/data/timeline.ts';

const missing: string[] = [];
const broken: string[] = [];

if (!profile.photo) missing.push('profile.photo: фотографія');
if (!profile.resumeFile) missing.push('profile.resumeFile: PDF резюме');
for (const contact of profile.contacts) if (!contact.href) missing.push(`profile.contacts.${contact.id}: ${contact.label}`);
for (const entry of timeline) if (!entry.period) missing.push(`timeline.${entry.id}: період`);
for (const project of projects) {
  if (!project.shots.length) missing.push(`projects.${project.id}: скриншоти`);
  if (!project.tech.length) missing.push(`projects.${project.id}: технології`);
  if (!project.repo && !project.repoPrivate) missing.push(`projects.${project.id}: репозиторій`);
  if (!project.status) missing.push(`projects.${project.id}: стан розробки`);
}

const files = [profile.photo?.src, profile.resumeFile, ...projects.flatMap((project) => project.shots.map((shot) => shot.src))];
for (const file of files) if (file && !existsSync(`public${file}`)) broken.push(file);

console.log(missing.length ? `Ще не заповнено:\n${missing.map((item) => `  ${item}`).join('\n')}` : 'Усі поля заповнено.');
if (broken.length) {
  console.error(`Файлів немає у public:\n${broken.map((file) => `  ${file}`).join('\n')}`);
  process.exit(1);
}
