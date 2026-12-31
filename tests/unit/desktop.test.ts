import { beforeEach, describe, expect, it } from 'vitest';
import { nextSection, tour } from '@/animations/tour';
import { useDesktop } from '@/stores/useDesktop';

const state = () => useDesktop.getState();
const find = (id: string) => state().windows.find((win) => win.id === id)!;

beforeEach(() => {
  state().reset();
  state().setArea({ w: 1280, h: 690 }, false);
});

describe('менеджер вікон', () => {
  it('відкриває вікно, робить його активним і не створює дублікатів', () => {
    state().open('projects');
    state().open('skills');
    state().open('projects');
    expect(state().windows).toHaveLength(2);
    expect(state().activeId).toBe('projects');
    expect(find('projects').z).toBeGreaterThan(find('skills').z);
  });

  it('відкриває кожен проєкт в окремому вікні', () => {
    state().open('project', 'port');
    state().open('project', 'glide');
    expect(state().windows.map((win) => win.id)).toEqual(['project:port', 'project:glide']);
  });

  it('після закриття передає фокус верхньому видимому вікну', () => {
    state().open('profile');
    state().open('skills');
    state().open('contacts');
    state().minimize('skills');
    state().close('contacts');
    expect(state().activeId).toBe('profile');
  });

  it('кнопка на панелі завдань згортає активне вікно і повертає згорнуте', () => {
    state().open('profile');
    state().toggleFromTaskbar('profile');
    expect(find('profile').minimized).toBe(true);
    expect(state().activeId).toBeNull();
    state().toggleFromTaskbar('profile');
    expect(find('profile').minimized).toBe(false);
    expect(state().activeId).toBe('profile');
  });

  it('розгортає звичайні вікна, але не вікна сталого розміру', () => {
    state().open('projects');
    state().toggleMaximize('projects');
    expect(find('projects').maximized).toBe(true);
    state().open('minesweeper');
    state().toggleMaximize('minesweeper');
    expect(find('minesweeper').maximized).toBe(false);
  });

  it('утримує вікна в межах екрана, коли той зменшується', () => {
    state().open('projects');
    state().setRect('projects', { x: 1100, y: 600 });
    state().setArea({ w: 600, h: 400 }, false);
    const win = find('projects');
    expect(win.x).toBeLessThan(600);
    expect(win.y).toBeLessThan(400);
    expect(win.w).toBeLessThanOrEqual(600);
  });
});

describe('перехід між теками', () => {
  it('показує проєкт у тому самому вікні', () => {
    state().open('projects');
    const { key, x, y } = find('projects');
    state().navigate('projects', 'project', 'port');
    expect(state().windows).toHaveLength(1);
    expect(find('project:port')).toMatchObject({ key, x, y });
    expect(state().activeId).toBe('project:port');
  });

  it('не лишає двох вікон з тим самим проєктом', () => {
    state().open('project', 'port');
    state().open('projects');
    state().navigate('projects', 'project', 'port');
    expect(state().windows.map((win) => win.id)).toEqual(['project:port']);
  });
});

describe('екскурсія', () => {
  it('веде всіма розділами по черзі та починає спочатку', () => {
    expect(tour.map(nextSection)).toEqual([...tour.slice(1), tour[0]]);
    expect(nextSection(undefined)).toBe(tour[0]);
    expect(nextSection('terminal')).toBe(tour[0]);
  });

  it('вітає профілем лише того, хто ще нічого не відкрив', () => {
    state().greet();
    expect(state().activeId).toBe('profile');
    state().reset();
    state().open('terminal');
    state().greet();
    expect(state().windows.map((win) => win.id)).toEqual(['terminal']);
  });
});
