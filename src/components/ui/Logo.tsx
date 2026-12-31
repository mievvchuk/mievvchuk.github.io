import { logoPaths } from '@/utils/logo';

export function Logo({ size, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} fill="none" strokeWidth="17" aria-hidden>
      {logoPaths.map((path) => (
        <path key={path.color} d={path.d} stroke={path.color} />
      ))}
      <path d="M50 0v46" stroke="#f4f7f8" strokeWidth="15" />
    </svg>
  );
}
