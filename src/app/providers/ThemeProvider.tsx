import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import type { ThemePreference } from '../stores/settingsStore';
import { useSettingsStore } from '../stores/settingsStore';
import type { ThemeColors } from '../../shared/config/theme';
import { palette } from '../../shared/config/theme';

type ThemeCtx = {
  colors: ThemeColors;
  resolved: 'light' | 'dark';
};

const ThemeContext = createContext<ThemeCtx | null>(null);

function resolveScheme(pref: ThemePreference, system: 'light' | 'dark' | null | undefined): 'light' | 'dark' {
  if (pref === 'system') {
    return system === 'dark' ? 'dark' : 'light';
  }
  return pref;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themePref = useSettingsStore((s) => s.theme);
  const system = useColorScheme();
  const value = useMemo<ThemeCtx>(() => {
    const resolved = resolveScheme(themePref, system);
    return { colors: palette[resolved], resolved };
  }, [themePref, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeCtx {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme outside ThemeProvider');
  }
  return ctx;
}
