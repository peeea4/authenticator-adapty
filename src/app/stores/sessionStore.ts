import { create } from 'zustand';

type SessionState = {
  /** Доступ к содержимому приложения (биометрия пройдена) */
  appUnlocked: boolean;
  setAppUnlocked: (v: boolean) => void;
};

export const useSessionStore = create<SessionState>((set) => ({
  appUnlocked: false,
  setAppUnlocked: (appUnlocked) => set({ appUnlocked }),
}));
