export interface Cell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  near: number;
}

export interface Level {
  id: string;
  name: string;
  cols: number;
  rows: number;
  mines: number;
}

export const levels: Level[] = [
  { id: 'beginner', name: 'Новачок', cols: 9, rows: 9, mines: 10 },
  { id: 'amateur', name: 'Любитель', cols: 12, rows: 12, mines: 22 },
];

export type Status = 'ready' | 'playing' | 'won' | 'lost';

export interface Game {
  level: Level;
  cells: Cell[];
  status: Status;
  /** Клітинка, на якій підірвалися. */
  exploded: number | null;
}

export const createGame = (level: Level): Game => ({
  level,
  cells: Array.from({ length: level.cols * level.rows }, () => ({ mine: false, open: false, flag: false, near: 0 })),
  status: 'ready',
  exploded: null,
});

export function neighbours({ cols, rows }: Level, index: number): number[] {
  const x = index % cols;
  const y = Math.floor(index / cols);
  const result: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < cols && ny < rows) result.push(ny * cols + nx);
    }
  return result;
}

/** Розкладає міни після першого ходу, тому перша клітинка та її сусіди завжди безпечні. */
function layMines(game: Game, first: number, random: () => number): Cell[] {
  const { level } = game;
  const safe = new Set([first, ...neighbours(level, first)]);
  const free = game.cells.map((_, i) => i).filter((i) => !safe.has(i));
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [free[i], free[j]] = [free[j]!, free[i]!];
  }
  const mines = new Set(free.slice(0, level.mines));
  return game.cells.map((cell, i) => ({
    ...cell,
    mine: mines.has(i),
    near: neighbours(level, i).filter((n) => mines.has(n)).length,
  }));
}

function reveal(cells: Cell[], level: Level, start: number[]): Cell[] {
  const next = [...cells];
  const queue = [...start];
  while (queue.length) {
    const index = queue.pop()!;
    const cell = next[index]!;
    if (cell.open || cell.flag) continue;
    next[index] = { ...cell, open: true };
    if (!cell.mine && cell.near === 0) queue.push(...neighbours(level, index));
  }
  return next;
}

function settle(game: Game, cells: Cell[], opened: number[]): Game {
  const exploded = opened.find((i) => cells[i]!.open && cells[i]!.mine);
  if (exploded !== undefined) {
    return { ...game, status: 'lost', exploded, cells: cells.map((cell) => (cell.mine && !cell.flag ? { ...cell, open: true } : cell)) };
  }
  const won = cells.every((cell) => cell.mine || cell.open);
  return { ...game, status: won ? 'won' : 'playing', cells: won ? cells.map((cell) => (cell.mine ? { ...cell, flag: true } : cell)) : cells };
}

export function openCell(game: Game, index: number, random = Math.random): Game {
  const { level, status } = game;
  if (status === 'won' || status === 'lost' || game.cells[index]!.flag) return game;
  const cells = status === 'ready' ? layMines(game, index, random) : game.cells;
  const cell = cells[index]!;
  // Натискання на відкрите число відкриває сусідів, якщо прапорців уже достатньо.
  const targets = cell.open ? neighbours(level, index).filter((i) => !cells[i]!.flag) : [index];
  if (cell.open && neighbours(level, index).filter((i) => cells[i]!.flag).length !== cell.near) return game;
  return settle(game, reveal(cells, level, targets), targets);
}

export function toggleFlag(game: Game, index: number): Game {
  const cell = game.cells[index]!;
  if (cell.open || game.status === 'won' || game.status === 'lost') return game;
  return { ...game, cells: game.cells.map((item, i) => (i === index ? { ...item, flag: !item.flag } : item)) };
}

export const minesLeft = (game: Game) => game.level.mines - game.cells.filter((cell) => cell.flag).length;
