import { create } from 'zustand';
import { apps, type AppId } from '@/data/apps';
import { wallpapers } from '@/data/system';
import { clampRect, placeWindow, type Rect, type Size } from '@/utils/geometry';

export interface WindowState extends Rect {
  id: string;
  /** Не змінюється, коли провідник переходить між теками в тому самому вікні. */
  key: string;
  app: AppId;
  /** Уточнює вміст: id проєкту або назва файлу. */
  param?: string;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

interface DesktopState {
  windows: WindowState[];
  activeId: string | null;
  area: Size;
  compact: boolean;
  /** Відвідувач уже щось відкрив, закрив або пересунув сам. */
  touched: boolean;
  wallpaper: string;
  open: (app: AppId, param?: string) => void;
  /** Показує інший розділ у тому самому вікні, як перехід між теками. */
  navigate: (id: string, app: AppId, param?: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  toggleFromTaskbar: (id: string) => void;
  showDesktop: () => void;
  setRect: (id: string, rect: Partial<Rect>) => void;
  setArea: (area: Size, compact: boolean) => void;
  setWallpaper: (id: string) => void;
  /** Показує профіль під час першого входу. */
  greet: () => void;
  reset: () => void;
}

export const windowId = (app: AppId, param?: string) => (param ? `${app}:${param}` : app);

const topZ = (windows: WindowState[]) => windows.reduce((max, win) => Math.max(max, win.z), 0);

const topVisible = (windows: WindowState[]) =>
  windows.filter((win) => !win.minimized).reduce<WindowState | null>((top, win) => (!top || win.z > top.z ? win : top), null)?.id ?? null;

let created = 0;

const createWindow = (app: AppId, param: string | undefined, windows: WindowState[], area: Size): WindowState => ({
  id: windowId(app, param),
  key: `${windowId(app, param)}#${++created}`,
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

const initial = {
  windows: [] as WindowState[],
  activeId: null,
  touched: false,
};

export const useDesktop = create<DesktopState>()((set) => ({
  ...initial,
  area: { w: 1280, h: 690 },
  compact: false,
  wallpaper: wallpapers[0]!.id,

  open: (app, param) =>
    set((state) => ({
      touched: true,
      windows: raise(state.windows, app, param, state.area),
      activeId: windowId(app, param),
    })),

  navigate: (id, app, param) =>
    set((state) => {
      const next = windowId(app, param);
      const others = state.windows.filter((win) => win.id !== next || win.id === id);
      return { touched: true, windows: patch(others, id, { id: next, app, param, z: topZ(others) + 1 }), activeId: next };
    }),

  close: (id) =>
    set((state) => {
      const windows = state.windows.filter((win) => win.id !== id);
      return { touched: true, windows, activeId: topVisible(windows) };
    }),

  focus: (id) =>
    set((state) => {
      if (state.activeId === id) return state;
      return { touched: true, windows: patch(state.windows, id, { z: topZ(state.windows) + 1, minimized: false }), activeId: id };
    }),

  minimize: (id) =>
    set((state) => {
      const windows = patch(state.windows, id, { minimized: true });
      return { touched: true, windows, activeId: topVisible(windows) };
    }),

  toggleMaximize: (id) =>
    set((state) => {
      const win = state.windows.find((item) => item.id === id);
      if (!win || apps[win.app].fixed) return state;
      return {
        touched: true,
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
      return { touched: true, windows, activeId: hide ? topVisible(windows) : id };
    }),

  showDesktop: () =>
    set((state) => ({
      touched: true,
      windows: state.windows.map((win) => ({ ...win, minimized: true })),
      activeId: null,
    })),

  setRect: (id, rect) =>
    set((state) => ({ touched: true, windows: patch(state.windows, id, rect) })),

  setArea: (area, compact) =>
    set((state) => ({
      area,
      compact,
      windows: state.windows.map((win) => ({ ...win, ...clampRect(win, area) })),
    })),

  setWallpaper: (wallpaper) => set({ wallpaper }),

  greet: () =>
    set((state) => (state.touched || state.windows.length ? state : { windows: raise([], 'profile', undefined, state.area), activeId: 'profile' })),

  reset: () => set(initial),
}));
