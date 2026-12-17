// Усі тексти й дані сайту. Щоб змінити зміст, достатньо редагувати цей файл.

export const projects = [
  {
    id: 'tasko', name: 'Tasko.ai', done: true, repo: 'Tasko.ai',
    short: 'Біржа фрілансу і робочий простір з AI-помічником.',
    desc: "Курсовий проєкт: платформа, що об'єднує замовників і виконавців. Публікація проєктів, заявки, Kanban-дошка, етапи й дедлайни, повідомлення, здача робіт. AI-помічниця Ada відповідає на запитання, допомагає скласти проєкт і порівняти заявки. Є 2FA, модерація, українська й англійська мови, світла й темна теми.",
    stack: ['TypeScript', 'React', 'Vite', 'NestJS', 'PostgreSQL', 'Prisma', 'AI'],
    from: '2026-10-23', to: '2026-11-16', commits: 205, imgs: [],
  },
  {
    id: 'aiw', name: 'AI Workspace', done: true, repo: 'AI_Workspace',
    short: 'Робочий простір для навчання з AI-сесіями.',
    desc: 'Персональний простір для навчання й розробки: предмети, матеріали, лабораторні, перевірка знань, проєкти та AI-сесії з прозорим журналом роботи AI. Вхід через Google, потокові відповіді через SSE.',
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Zustand', 'FastAPI', 'SQLAlchemy', 'SQLite', 'Google OAuth'],
    from: '2026-11-22', to: '2026-11-22', commits: 25,
    imgs: ['img/aiw-1.jpg', 'img/aiw-2.jpg', 'img/aiw-3.jpg'],
  },
  {
    id: 'fit', name: 'FitTrack', done: true, repo: 'FitTrack',
    short: 'Мобільний застосунок для тренувань і харчування.',
    desc: 'Кросплатформний застосунок для Android та iOS: конструктор тренувань, бібліотека вправ, прогрес і аналітика, облік калорій і БЖВ, ролі користувача, тренера й адміністратора, AI-асистент для планів тренувань. Тестова оплата Premium через Stripe.',
    stack: ['Flutter', 'Python', 'FastAPI', 'PostgreSQL', 'Firebase Auth', 'JWT', 'Stripe (test)'],
    from: '2026-07-27', to: '2026-07-28', commits: 22,
    imgs: ['img/fit-bench-press.jpg', 'img/fit-deadlift.jpg', 'img/fit-biceps-curl.jpg'],
  },
  {
    id: 'svas', name: 'SVAS Merch Shop API', done: true, repo: 'Svasya_backend',
    short: 'REST API для магазину фірмового мерчу.',
    desc: 'Асинхронний бекенд для командного проєкту магазину мерчу: каталог з варіантами товарів, пошук, зберігання зображень у GridFS, оформлення замовлень з атомарним списанням залишків, ролі admin, manager і customer, адмін-панель. Готовий до деплою на Render.',
    stack: ['Python', 'FastAPI', 'MongoDB', 'Motor', 'Pydantic', 'JWT', 'Render'],
    from: '2026-10-08', to: '2026-10-08', commits: 33, imgs: [],
  },
  {
    id: 'fin', name: 'Telegram Finance Bot', done: true, repo: 'telegram-finance-bot',
    short: 'Бот для обліку особистих фінансів.',
    desc: 'Telegram-бот, який розпізнає витрати й доходи зі звичайного тексту та з фото чеків через AI, просить підтвердження, зберігає дані в SQLite і будує звіти та PNG-таблиці за тиждень або місяць.',
    stack: ['Python', 'aiogram', 'SQLite', 'AI (GLM)', 'Docker', 'Fly.io'],
    from: '2026-07-11', to: '2026-07-14', commits: 11, imgs: [],
  },
  {
    id: 'queue', name: 'Lab Submission Queue Bot', done: false, repo: 'lab-submission-queue-bot',
    short: 'Бот і Mini App для черги здачі лабораторних.',
    desc: 'Telegram-бот і Mini App для студентів: запис у чергу на здачу лабораторних, обмін місцями, сповіщення, коли настає твоя черга. Ще розклад із заміною пар, журнал оцінок і адміністрування груп.',
    stack: ['Python', 'aiogram', 'Telegram Mini App', 'PostgreSQL', 'JWT'],
    from: '2026-10-14', to: null, commits: 400,
    imgs: ['img/queue-join.jpg', 'img/queue-complete.jpg'],
  },
  {
    id: 'ais', name: 'AIS вакансій і резюме', done: false, repo: 'Automated-job-vacancies-and-resumes-web-platform',
    short: 'Вебплатформа пошуку роботи з аналітикою.',
    desc: 'Курсова система для кандидатів, роботодавців і адміністраторів: резюме з розбором PDF/DOCX, вакансії, відгуки, відсоток збігу резюме з вакансією, рекомендації, повідомлення, модерація й аналітика з графіками.',
    stack: ['C#', 'ASP.NET Core MVC', 'EF Core', 'PostgreSQL', 'Chart.js', 'xUnit'],
    from: '2026-05-01', to: null, commits: 329, imgs: [],
  },
  {
    id: 'r0b', name: 'R-0B: Unerased', done: false, repo: 'R-0B-Unerased',
    short: '2D піксельний платформер про маленького робота.',
    desc: 'Гра про робота, якого мали стерти: 18 рівнів у трьох локаціях, боси, сюжетні сцени, майстерня модулів, секретні кімнати, 21 досягнення, три рівні складності, українська й англійська мови. Піксель-арт, шрифт і музику генерують власні скрипти на Python.',
    stack: ['Godot 4', 'GDScript', 'Python', 'Inno Setup'],
    from: '2026-12-13', to: null, commits: 50,
    imgs: ['img/r0b-scene.png', 'img/r0b-icon.png'], pixel: true,
  },
  {
    id: 'day', name: 'Daylight', done: false, repo: 'daylight',
    short: 'Спокійний планувальник дня.',
    desc: 'Вебзастосунок для планування дня без червоних дедлайнів: задачі, блоки часу, перерви, щоденні відмітки й огляд. Анімації та 3D-сцени на React Three Fiber.',
    stack: ['Next.js', 'TypeScript', 'React Three Fiber', 'Framer Motion', 'Prisma', 'Zod'],
    from: '2026-12-14', to: null, commits: 1, imgs: [],
  },
];

// icon — назва іконки з пакета simple-icons (src/icons.js); match — як технологія записана в стеку проєктів
export const stack = [
  {
    group: 'Frontend',
    items: [
      { name: 'TypeScript', icon: 'typescript', text: 'JavaScript з типами. Пишу на ньому і фронтенд, і бекенд, щоб помилки знаходились ще до запуску.' },
      { name: 'JavaScript', icon: 'javascript', text: 'Мова браузера. З неї почався мій веб, на ній написаний і цей сайт.' },
      { name: 'React', icon: 'react', text: 'Бібліотека для інтерфейсів із компонентів і станів. Основа моїх вебзастосунків і цього сайту.' },
      { name: 'Next.js', icon: 'nextjs', text: 'Фреймворк на React з маршрутизацією і серверним рендером.' },
      { name: 'Vite', icon: 'vite', text: 'Швидкий збирач фронтенду. Ним зібраний і цей сайт.' },
      { name: 'Tailwind CSS', icon: 'tailwind', text: 'Стилі класами прямо в розмітці. Швидко верстаю інтерфейси без окремих CSS-файлів.' },
      { name: 'Zustand', text: 'Невеликий менеджер стану для React. Тримаю в ньому спільні дані застосунку.' },
      { name: 'TanStack Query', icon: 'reactquery', text: 'Завантаження й кешування даних з API в React без ручних запитів у кожному компоненті.' },
      { name: 'Three.js', icon: 'threejs', text: '3D у браузері через WebGL. Кристал на фоні цього сайту зроблений на ньому.' },
    ],
  },
  {
    group: 'Backend',
    items: [
      { name: 'Node.js', icon: 'nodejs', text: 'JavaScript на сервері. На ньому працюють мої бекенди на NestJS.' },
      { name: 'NestJS', icon: 'nestjs', text: 'Фреймворк для Node.js з модулями, контролерами й сервісами. На ньому бекенд Tasko.ai.' },
      { name: 'Prisma', icon: 'prisma', text: 'ORM для TypeScript: схема бази в одному файлі й типізовані запити.' },
      { name: 'Python', icon: 'python', text: 'Мова для ботів, API та скриптів автоматизації.' },
      { name: 'FastAPI', icon: 'fastapi', text: 'Python-фреймворк для API з автоматичною документацією і валідацією даних.' },
      { name: 'aiogram', text: 'Асинхронний фреймворк для Telegram-ботів на Python.' },
      { name: 'ASP.NET Core', icon: 'dotnet', text: 'Вебфреймворк на C# від Microsoft. На ньому платформа вакансій і резюме.' },
    ],
  },
  {
    group: 'Бази даних',
    items: [
      { name: 'PostgreSQL', icon: 'postgresql', text: 'Реляційна база даних. Беру її за замовчуванням для серйозних проєктів.' },
      { name: 'MongoDB', icon: 'mongodb', text: 'Документна база даних. Використав її в API магазину мерчу.' },
      { name: 'SQLite', icon: 'sqlite', text: 'База даних в одному файлі. Зручна для ботів і невеликих застосунків.' },
    ],
  },
  {
    group: 'Інше',
    items: [
      { name: 'AI / LLM API', match: 'AI', text: 'Підключаю мовні моделі до застосунків: помічники, розбір тексту й фото чеків.' },
      { name: 'Telegram Mini Apps', icon: 'telegram', match: 'Telegram Mini App', text: 'Вебзастосунки всередині Telegram. Так зроблена черга на здачу лабораторних.' },
      { name: 'Flutter', icon: 'flutter', text: 'Мобільні застосунки для Android та iOS з одного коду.' },
      { name: 'Godot', icon: 'godot', text: 'Ігровий рушій з відкритим кодом. На ньому моя гра R-0B: Unerased.' },
      { name: 'Docker', icon: 'docker', text: 'Контейнери, щоб застосунок однаково запускався на будь-якому сервері.' },
      { name: 'Git', icon: 'git', text: 'Контроль версій. Понад 1000 комітів у моїх репозиторіях.' },
    ],
  },
];

export const about = [
  {
    title: 'Чим я займаюсь',
    text: 'Створюю вебзастосунки від інтерфейсу до бази даних: продумую екрани, пишу API, налаштовую дані й викладаю результат. Додаю AI там, де він справді економить людям час.',
  },
  {
    title: 'На чому базуюсь',
    text: 'Фронтенд пишу на React і TypeScript. Бекенд на NestJS або FastAPI, дані зберігаю в PostgreSQL. Для мобільних застосунків беру Flutter, для Telegram-ботів Python і aiogram.',
  },
  {
    title: 'Мови програмування',
    text: 'TypeScript і JavaScript щодня. Python для ботів і API, C# для проєктів на ASP.NET Core, Dart для Flutter і GDScript для ігор у Godot.',
  },
  {
    title: 'Що шукаю',
    text: 'Першу роботу Frontend або Full-Stack розробником. Відкритий і до фриланс-проєктів, від лендінгу до вебсервісу з бекендом.',
  },
];

export const facts = [
  { label: 'Курс', value: '4' },
  { label: 'Проєктів на сайті', value: String(projects.length) },
  { label: 'Комітів на GitHub', value: '1000+' },
];

// Тестові дані: заміни на свої
export const timeline = [
  { year: '2023', text: 'Вступ до коледжу, перші програми на C# і Python.' },
  { year: '2025', text: 'Перші вебзастосунки та Telegram-боти.' },
  { year: '2026', text: 'Tasko.ai, FitTrack, бот черги для своєї групи.' },
  { year: '2027', text: 'Перша робота розробником.' },
];
