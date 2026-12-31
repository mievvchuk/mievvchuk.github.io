import { create } from 'zustand';
import { apps, type AppId } from '@/data/apps';
import { projects } from '@/data/projects';
import { wallpapers } from '@/data/system';
import { clampRect, placeWindow, type Rect, type Size } from '@/utils/geometry';
import { tourSteps, type TourStep } from '@/animations/tour';

export interface WindowState extends Rect {
  id: string;
  app: AppId;
  /** Уточнює вміст: id проєкту або назва файлу. */
  param?: string;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

/** tour: вікнами керує скрол; manual: користувач узяв керування на себе. */
export type Control = 'tour' | 'manual';

interface DesktopState {
  windows: WindowState[];
  activeId: string | null;
  area: Size;
  compact: boolean;
  control: Control;
  tourIndex: number;
  selectedProject: string;
  wallpaper: string;
  open: (app: AppId, param?: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  toggleFromTaskbar: (id: string) => void;
  showDesktop: () => void;
  setRect: (id: string, rect: Partial<Rect>) => void;
  setArea: (area: Size, compact: boolean) => void;
  selectProject: (id: string) => void;
  setWallpaper: (id: string) => void;
  applyTour: (index: number) => void;
  resumeTour: () => void;
  reset: () => void;
}

export const windowId = (app: AppId, param?: string) => (param ? `${app}:${param}` : app);

const topZ = (windows: WindowState[]) => windows.reduce((max, win) => Math.max(max, win.z), 0);

const topVisible = (windows: WindowState[]) =>
  windows.filter((win) => !win.minimized).reduce<WindowState | null>((top, win) => (!top || win.z > top.z ? win : top), null)?.id ?? null;

const createWindow = (app: AppId, param: string | undefined, windows: WindowState[], area: Size): WindowState => ({
  id: windowId(app, param),
  app,
  param,
  ...placeWindow(apps[app].size, area, windows.length),
  z: topZ(windows) + 1,
  minimized: false,
  maximized: false,
});

/** Відкриває вікно або піднімає вже відкрите. */
const raise = (windows: WindowState[], app: AppId, param: string | undefined, area: Size): WindowState[] => {
  const id = windowId(app, param);
  if (!windows.some((win) => win.id === id)) return [...windows, createWindow(app, param, windows, area)];
  const z = topZ(windows) + 1;
  return windows.map((win) => (win.id === id ? { ...win, z, minimized: false } : win));
};

const patch = (windows: WindowState[], id: string, change: Partial<WindowState>) =>
  windows.map((win) => (win.id === id ? { ...win, ...change } : win));

/** Стан вікон, який відповідає кроку туру. Залежить лише від кроку, тому скрол назад дає той самий результат. */
const windowsForStep = (step: TourStep, current: WindowState[], area: Size): WindowState[] => {
  let next: WindowState[] = [];
  for (const app of step.open) {
    const existing = current.find((win) => win.id === app);
    const win = existing ?? createWindow(app, undefined, next, area);
    next = [...next, { ...win, z: next.length + 1, minimized: app !== step.active }];
  }
  return next;
};

const initial = {
  windows: [] as WindowState[],
  activeId: null,
  control: 'tour' as Control,
  tourIndex: 0,
  selectedProject: projects[0]!.id,
};

export const useDesktop = create<DesktopState>()((set) => ({
  ...initial,
  area: { w: 1280, h: 690 },
  compact: false,
  wallpaper: wallpapers[0]!.id,

  open: (app, param) =>
    set((state) => ({
      control: 'manual',
      windows: raise(state.windows, app, param, state.area),
      activeId: windowId(app, param),
    })),

  close: (id) =>
    set((state) => {
      const windows = state.windows.filter((win) => win.id !== id);
      return { control: 'manual', windows, activeId: topVisible(windows) };
    }),

  focus: (id) =>
    set((state) => {
      if (state.activeId === id) return state;
      return { control: 'manual', windows: patch(state.windows, id, { z: topZ(state.windows) + 1, minimized: false }), activeId: id };
    }),

  minimize: (id) =>
    set((state) => {
      const windows = patch(state.windows, id, { minimized: true });
      return { control: 'manual', windows, activeId: topVisible(windows) };
    }),

  toggleMaximize: (id) =>
    set((state) => {
      const win = state.windows.find((item) => item.id === id);
      if (!win || apps[win.app].fixed) return state;
      return {
        control: 'manual',
        windows: patch(state.windows, id, { maximized: !win.maximized, z: topZ(state.windows) + 1 }),
        activeId: id,
      };
    }),

  toggleFromTaskbar: (id) =>
    set((state) => {
      const win = state.windows.find((item) => item.id === id);
      if (!win) return state;
      const hide = state.activeId === id && !win.minimized;
      const windows = patch(state.windows, id, hide ? { minimized: true } : { minimized: false, z: topZ(state.windows) + 1 });
      return { control: 'manual', windows, activeId: hide ? topVisible(windows) : id };
    }),

  showDesktop: () =>
    set((state) => ({
      control: 'manual',
      windows: state.windows.map((win) => ({ ...win, minimized: true })),
      activeId: null,
    })),

  setRect: (id, rect) =>
    set((state) => ({ control: 'manual', windows: patch(state.windows, id, rect) })),

  setArea: (area, compact) =>
    set((state) => ({
      area,
      compact,
      windows: state.windows.map((win) => ({ ...win, ...clampRect(win, area) })),
    })),

  selectProject: (selectedProject) => set({ selectedProject, control: 'manual' }),
  setWallpaper: (wallpaper) => set({ wallpaper }),

  applyTour: (index) =>
    set((state) => {
      const step = tourSteps[index];
      if (!step || state.control === 'manual') return { tourIndex: index };
      return {
        tourIndex: index,
        windows: windowsForStep(step, state.windows, state.area),
        activeId: step.active,
        ...(step.project && { selectedProject: step.project }),
      };
    }),

  resumeTour: () =>
    set((state) => {
      const step = tourSteps[state.tourIndex]!;
      return {
        control: 'tour',
        windows: windowsForStep(step, state.windows, state.area),
        activeId: step.active,
        ...(step.project && { selectedProject: step.project }),
      };
    }),

  reset: () => set(initial),
}));
