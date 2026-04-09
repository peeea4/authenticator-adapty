export const palette = {
  light: {
    bg: '#F4F6FA',
    surface: '#FFFFFF',
    text: '#0B1220',
    textSecondary: '#5C6570',
    border: '#E2E6EE',
    primary: '#2563EB',
    primaryMuted: '#DBEAFE',
    danger: '#DC2626',
    success: '#059669',
    timerWarn: '#D97706',
    overlay: 'rgba(11,18,32,0.45)',
  },
  dark: {
    bg: '#0B1220',
    surface: '#141C2B',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    border: '#243047',
    primary: '#60A5FA',
    primaryMuted: '#1E3A5F',
    danger: '#F87171',
    success: '#34D399',
    timerWarn: '#FBBF24',
    overlay: 'rgba(0,0,0,0.55)',
  },
} as const;

export type ThemeColors = (typeof palette)['light'] | (typeof palette)['dark'];
