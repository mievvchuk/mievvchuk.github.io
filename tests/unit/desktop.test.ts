import { beforeEach, describe, expect, it } from 'vitest';
import { tourSteps } from '@/animations/tour';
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

describe('екскурсія', () => {
  it('дає той самий стан, коли гортають вперед і назад', () => {
    const snapshots = tourSteps.map((_, index) => {
      state().applyTour(index);
      return state().windows.map(({ id, minimized }) => ({ id, minimized }));
    });
    for (let index = tourSteps.length - 1; index >= 0; index--) {
      state().applyTour(index);
      expect(state().windows.map(({ id, minimized }) => ({ id, minimized }))).toEqual(snapshots[index]);
    }
  });

  it('не чіпає вікна після ручної дії та продовжується на вимогу', () => {
    state().applyTour(0);
    state().open('terminal');
    state().applyTour(4);
    expect(state().activeId).toBe('terminal');
    expect(state().tourIndex).toBe(4);
    state().resumeTour();
    expect(state().control).toBe('tour');
    expect(state().activeId).toBe('projects');
    expect(state().windows.some((win) => win.id === 'terminal')).toBe(false);
  });
});
