import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, themeStore } from './theme';

const prefersDark = (dark: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: dark && query.includes('dark'), media: query }) as MediaQueryList);

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  vi.unstubAllGlobals();
});

describe('themeStore', () => {
  it('follows the system preference until the user picks a theme', () => {
    prefersDark(true);
    expect(themeStore.load()).toBe('dark');
    prefersDark(false);
    expect(themeStore.load()).toBe('light');
  });

  it("remembers the user's choice over the system preference", () => {
    prefersDark(true);
    themeStore.save('light');
    expect(themeStore.load()).toBe('light');
  });
});

describe('applyTheme', () => {
  it('toggles the dark class and color-scheme on the root element', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe('dark');
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
