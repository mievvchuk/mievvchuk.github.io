import { create } from 'zustand';

/**
 * intro: видно кімнату або завантаження; desktop: робочий стіл приймає взаємодію;
 * shutdown: триває завершення роботи.
 */
export type Phase = 'intro' | 'desktop' | 'shutdown';
export type SceneStatus = 'pending' | 'ready' | 'unavailable';

interface SystemState {
  phase: Phase;
  scene: SceneStatus;
  desktopReady: boolean;
  sound: boolean;
  /** Зростає після кожного вимкнення, щоб BIOS почав друк спочатку. */
  bootCount: number;
  setPhase: (phase: Phase) => void;
  setScene: (scene: SceneStatus) => void;
  setDesktopReady: () => void;
  toggleSound: () => void;
  restartBios: () => void;
}

export const useSystem = create<SystemState>()((set) => ({
  phase: 'intro',
  scene: 'pending',
  desktopReady: false,
  sound: false,
  bootCount: 0,
  setPhase: (phase) => set((state) => (state.phase === phase ? state : { phase })),
  setScene: (scene) => set({ scene }),
  setDesktopReady: () => set({ desktopReady: true }),
  toggleSound: () => set((state) => ({ sound: !state.sound })),
  restartBios: () => set((state) => ({ bootCount: state.bootCount + 1 })),
}));
