import type { TimelineEntry } from '../types/content';

/**
 * Дати й повні назви додає власник сайту. Поки значення null, інтерфейс просто не показує поле.
 */
export const timeline: TimelineEntry[] = [
  {
    id: 'education',
    title: 'Освіта',
    period: null,
    place: null,
    text: 'Студент, спеціальність пов’язана з програмною інженерією. Навчальні роботи з C# та .NET лежать у відкритих репозиторіях на GitHub.',
    kind: 'education',
  },
  {
    id: 'lmv',
    title: 'Навчання у ЛМВ',
    period: null,
    place: 'ЛМВ',
    text: 'Окремий етап навчання, паралельний до самостійної роботи над проєктами.',
    kind: 'education',
  },
  {
    id: 'react-node',
    title: 'Вивчення React та Node.js',
    period: null,
    place: null,
    text: 'Перехід від навчальних задач до вебзастосунків: компоненти й стан у React, типи в TypeScript, сервери на Node.js.',
    kind: 'learning',
  },
  {
    id: 'first-projects',
    title: 'Перші власні проєкти',
    period: '2026',
    place: null,
    text: 'Електронна черга для студентів у Telegram, месенджер Port, музичний сервіс Portune. Кожен почався з власної потреби, а не з навчального завдання.',
    kind: 'projects',
  },
  {
    id: 'frontend',
    title: 'Розвиток у Frontend Development',
    period: null,
    place: null,
    text: 'Дизайн-системи для власних продуктів, анімація, робота без з’єднання, доступність інтерфейсів.',
    kind: 'projects',
  },
  {
    id: 'goals',
    title: 'Поточні професійні цілі',
    period: 'Зараз',
    place: null,
    text: 'Поглибити Frontend Development і довести власні продукти до версій, якими користуються люди.',
    kind: 'goal',
  },
  {
    id: 'fullstack',
    title: 'Подальший розвиток у Full-stack Development',
    period: 'Далі',
    place: null,
    text: 'Проєктувати не лише інтерфейс, а й сервер, базу даних та розгортання для нього.',
    kind: 'goal',
  },
];
