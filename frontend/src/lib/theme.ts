export type Theme = 'light' | 'dark';

const KEY = 'tickethub.theme';

/** The saved theme, or the operating system's preference when the user has not chosen one. */
export const themeStore = {
  load(): Theme {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  },
  save(theme: Theme) {
    localStorage.setItem(KEY, theme);
  },
};

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}
