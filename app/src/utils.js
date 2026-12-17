const months = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

// '2026-07-28' -> '28 липня 2026'
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

// 1 день, 2 дні, 5 днів
export function plural(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one;
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return few;
  return many;
}

// Час розробки рахуємо від першого до останнього коміту, обидва дні включно
export function duration(project) {
  if (!project.done) return 'у розробці';
  const days = Math.round((Date.parse(project.to) - Date.parse(project.from)) / 864e5) + 1;
  return `${days} ${plural(days, 'день', 'дні', 'днів')}`;
}

// Проєкти, у стеку яких є ця технологія
export function projectsUsing(tech, projects) {
  const key = tech.match || tech.name;
  return projects.filter((p) => p.stack.some((s) => s.startsWith(key)));
}
