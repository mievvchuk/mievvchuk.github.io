export const system = {
  name: 'RE:BOOT',
  edition: 'Portfolio Edition',
  version: '1.0',
  disclaimer:
    'RE:BOOT є авторським портфоліо. Інтерфейс натхненний настільними системами початку 2000-х. Сайт не пов’язаний із Microsoft або American Megatrends і не є їхнім продуктом. Усі іконки, шпалери, звуки та 3D-моделі створено для цього сайту.',
};

export const biosLines: { text: string; pause?: number }[] = [
  { text: 'American Megatrends' },
  { text: 'Personal Portfolio BIOS', pause: 260 },
  { text: '' },
  { text: 'System: RE:BOOT' },
  { text: 'Developer: Mykhailo Yevchuk', pause: 320 },
  { text: '' },
  { text: 'Initializing React Engine... OK', pause: 180 },
  { text: 'Loading TypeScript Modules... OK', pause: 160 },
  { text: 'Checking Node.js Environment... OK', pause: 200 },
  { text: 'Mounting Project Library... OK', pause: 300 },
  { text: '' },
  { text: 'Press ENTER or scroll to continue', pause: 400 },
  { text: '' },
  { text: 'Booting operating system...' },
];

export interface Wallpaper {
  id: string;
  name: string;
  /** null означає однотонне тло. */
  src: string | null;
  color: string;
}

export const wallpapers: Wallpaper[] = [
  { id: 'hill', name: 'Пагорб', src: '/wallpapers/hill.webp', color: '#5b8fdc' },
  { id: 'evening', name: 'Вечірній пагорб', src: '/wallpapers/evening.webp', color: '#c98a5e' },
  { id: 'night', name: 'Ніч над полем', src: '/wallpapers/night.webp', color: '#16243f' },
  { id: 'classic', name: 'Класичний синій', src: null, color: '#3a6ea5' },
];

export const recycleBin = [
  {
    name: 'bugs.txt',
    size: '404 КБ',
    text: 'Список багів, які не вдалося відтворити:\n\n1. Кнопка працює лише тоді, коли на неї дивиться замовник.\n2. Вирівнювання зламалося на 1 піксель. Знайдено за три години. Винен був інший файл.\n3. «Воно саме».\n\nСтатус: не баг, а історія.',
  },
  {
    name: 'unfinished_ideas.txt',
    size: '∞',
    text: 'Почати потім:\n\n- застосунок, який нагадує закінчити інші застосунки\n- темна тема для темної теми\n- to-do список (уже дев’ятий)\n\nЯкщо ви це читаєте, ідею ще не видалено остаточно.',
  },
  {
    name: 'final_v2_FINAL.css',
    size: '2 КБ',
    text: '.button {\n  margin-top: 7px; /* не чіпати */\n  margin-top: 8px !important; /* я чіпав */\n}',
  },
  {
    name: 'node_modules (копія)',
    size: 'важче за чорну діру',
    text: 'Файл завеликий, щоб показати його в Блокноті.\nЧесно кажучи, у будь-якій програмі.',
  },
];

export const notepadStory = `Привіт.

Якщо ви відкрили Блокнот, то, мабуть, теж любите зазирати, що всередині.

Мене звати Михайло. Я роблю інтерфейси на React і TypeScript, а сервери до них пишу на Node.js.

Більшість моїх проєктів почалася з дрібної незручності. Черга на здачу лабораторних жила в чаті, тож з'явився бот. Хотілося плеєр зі своїми правилами, тож з'явився Portune. Месенджер Port навчив мене, що найскладніше в чаті не бульбашки, а те, що відбувається, коли зникає інтернет.

Цей сайт зроблено за тим самим принципом: мені було цікаво, чи можна зайти в монітор.

Виявилося, що можна.

(Підказка: у командному рядку є команда help.)`;
