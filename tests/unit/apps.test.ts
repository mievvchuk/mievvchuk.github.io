import { describe, expect, it } from 'vitest';
import { createGame, levels, minesLeft, openCell, toggleFlag } from '@/apps/Minesweeper/game';
import { commandNames, run } from '@/apps/Terminal/commands';
import { projects } from '@/data/projects';
import { parseRoute, routeFor } from '@/hooks/useDeepLink';

/** Простий відтворюваний генератор, щоб поле в тестах було однаковим. */
const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('сапер', () => {
  const level = levels[0]!;

  it('перший хід завжди безпечний', () => {
    for (let seed = 1; seed <= 81; seed++) {
      const game = openCell(createGame(level), seed - 1, seeded(seed));
      expect(game.status).not.toBe('lost');
      expect(game.cells.filter((cell) => cell.mine)).toHaveLength(level.mines);
      expect(game.cells[seed - 1]!.near).toBe(0);
    }
  });

  it('перемога настає, коли відкрито всі безпечні клітинки', () => {
    let game = openCell(createGame(level), 0, seeded(7));
    game.cells.forEach((cell, index) => {
      if (!cell.mine) game = openCell(game, index);
    });
    expect(game.status).toBe('won');
    expect(minesLeft(game)).toBe(0);
  });

  it('міна завершує гру, а прапорець від неї захищає', () => {
    const game = openCell(createGame(level), 0, seeded(7));
    const mine = game.cells.findIndex((cell) => cell.mine);
    expect(openCell(toggleFlag(game, mine), mine).status).toBe('playing');
    const lost = openCell(game, mine);
    expect(lost.status).toBe('lost');
    expect(lost.exploded).toBe(mine);
    expect(openCell(lost, 0)).toBe(lost);
  });
});

describe('командний рядок', () => {
  it('виконує всі заявлені команди', () => {
    for (const name of commandNames) expect(run(name).lines.join(' ')).not.toContain('не є командою');
    expect(run('clear').clear).toBe(true);
  });

  it('відкриває проєкт за назвою та пояснює помилки', () => {
    expect(run('OPEN Port').open).toEqual({ app: 'project', param: 'port' });
    expect(run('open nope').lines[0]).toContain('немає');
    expect(run('constructor').lines[0]).toContain('не є командою');
    expect(run('   ').lines).toEqual([]);
  });
});

describe('прямі посилання', () => {
  it('веде до розділів і проєктів та відкидає невідоме', () => {
    expect(parseRoute('#/skills')).toEqual({ app: 'skills' });
    expect(parseRoute('#/projects/nope')).toEqual({ app: 'projects' });
    expect(parseRoute('#/terminal')).toBeNull();
    expect(parseRoute('')).toBeNull();
    for (const { id } of projects) expect(parseRoute(routeFor('project', id)!)).toEqual({ app: 'project', param: id });
  });
});
