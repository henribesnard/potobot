import { createContext, useContext } from 'react';
import type { Theme, ThemeMode } from './types';
import { colors } from './colors';
import { typography } from './typography';
import { spacing } from './spacing';

export interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  toggleMode: () => void;
}

export function buildTheme(mode: ThemeMode): Theme {
  return {
    mode,
    colors: {
      primary: colors.primary,
      secondary: colors.secondary,
      warning: colors.warning,
      alert: colors.alert,
      success: colors.success,
      background: mode === 'dark' ? colors.background.dark : colors.background.light,
      text: mode === 'dark' ? colors.text.dark : colors.text.light,
      textMuted: colors.text.muted,
    },
    typography,
    spacing,
  };
}

const defaultTheme = buildTheme('dark');

export const ThemeContext = createContext<ThemeContextValue>({
  theme: defaultTheme,
  mode: 'dark',
  toggleMode: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
