import { icons } from '../icons.js';

// Іконка технології. Якщо іконки немає в simple-icons, показуємо перші літери назви.
export default function TechIcon({ tech, size = 20, color }) {
  const icon = icons[tech.icon];
  if (!icon) {
    const letters = tech.name.replace(/[^A-Za-zА-Яа-я]/g, '').slice(0, 2);
    return (
      <span className="mono" style={{ width: size, height: size, fontSize: size * 0.48, color }} aria-hidden="true">
        {letters}
      </span>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={color || 'currentColor'}>
      <path d={icon.path} />
    </svg>
  );
}

// Колір бренду, але такий, щоб іконку було видно на фоні теми
export function brandColor(tech, dark) {
  const icon = icons[tech.icon];
  if (!icon) return undefined;
  const hex = icon.hex;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (dark && light < 0.3) return undefined; // темна іконка на темному фоні: беремо колір тексту
  if (!dark && light > 0.85) return undefined; // світла іконка на світлому фоні
  return `#${hex}`;
}
