import type { Profile } from '../types/content';

export const profile: Profile = {
  name: 'Михайло Євчук',
  nameLatin: 'Mykhailo Yevchuk',
  role: 'Frontend Developer',
  headline: ['React', 'TypeScript', 'Node.js'],
  bio: 'Я розвиваюся у сфері веброзробки, створюю інтерактивні інтерфейси та власні цифрові продукти. Особливу увагу приділяю дизайну, користувацькому досвіду, сучасним вебтехнологіям і практичній реалізації ідей.',
  location: 'Хмельницький',
  photo: null,
  goals: [
    'Поглиблювати Frontend Development: React, TypeScript, робота з графікою та анімацією в браузері.',
    'Доводити власні продукти від ідеї до версії, якою користуються люди.',
    'Рухатися до Full-stack Development на базі Node.js.',
  ],
  contacts: [
    { id: 'email', label: 'Електронна пошта', value: null, href: null },
    { id: 'linkedin', label: 'LinkedIn', value: null, href: null },
    { id: 'github', label: 'GitHub', value: 'github.com/mievvchuk', href: 'https://github.com/mievvchuk' },
    { id: 'telegram', label: 'Telegram', value: '@ssshunchik', href: 'https://t.me/ssshunchik' },
  ],
  resumeFile: null,
};
