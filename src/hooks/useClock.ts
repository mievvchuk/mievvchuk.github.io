import { useEffect, useState } from 'react';

/** Місцевий час. Оновлюється рівно на початку кожної хвилини. */
export function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setTimeout(() => setNow(new Date()), 60_000 - (Date.now() % 60_000) + 20);
    return () => clearTimeout(id);
  }, [now]);
  return {
    time: now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }),
    date: now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    iso: now.toISOString(),
  };
}
