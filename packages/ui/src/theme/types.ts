export type ThemeMode = 'dark' | 'light';

export interface Theme {
  mode: ThemeMode;
  colors: {
    primary: string;
    secondary: string;
    warning: string;
    alert: string;
    success: string;
    background: string;
    text: string;
    textMuted: string;
  };
  typography: typeof import('./typography').typography;
  spacing: typeof import('./spacing').spacing;
}
