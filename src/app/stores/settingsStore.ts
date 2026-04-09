import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'light' | 'dark' | 'system';
export type AppLanguage = 'ru' | 'en';

type SettingsState = {
  theme: ThemePreference;
  language: AppLanguage;
  onboardingCompleted: boolean;
  /** Блокировка приложения: Face ID / Touch ID при входе (Premium) */
  appLockEnabled: boolean;
  setTheme: (t: ThemePreference) => void;
  setLanguage: (l: AppLanguage) => void;
  completeOnboarding: () => void;
  setAppLockEnabled: (v: boolean) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      language: 'ru',
      onboardingCompleted: false,
      appLockEnabled: false,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      completeOnboarding: () => set({ onboardingCompleted: true }),
      setAppLockEnabled: (appLockEnabled) => set({ appLockEnabled }),
    }),
    {
      name: 'app-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        theme: s.theme,
        language: s.language,
        onboardingCompleted: s.onboardingCompleted,
        appLockEnabled: s.appLockEnabled,
      }),
    }
  )
);
