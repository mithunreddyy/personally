import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

import { roll } from './print';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
// Browser chrome (mobile address bar) follows the page background
const THEME_COLOR: Record<Theme, string> = { dark: '#17130F', light: '#F8F3E9' };
const listeners = new Set<() => void>();

// Dark is the default; only an explicit earlier choice of light overrides it
function readStoredTheme(): Theme {
  // The build's prerender has no visitor and no stored choice
  if (typeof window === 'undefined') return 'dark';
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

// One shared store, so every consumer (theme switch, command menu) sees the same theme.
let currentTheme: Theme = readStoredTheme();
if (typeof document !== 'undefined') {
  applyTheme(currentTheme);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Rolls the other ground across the page (shared/print.ts) and returns the theme it switched to */
export function toggleTheme() {
  const next: Theme = currentTheme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage blocked (private window): the theme still works for this visit.
  }
  roll(() => {
    currentTheme = next;
    applyTheme(next);
    // The switch's own label changes inside the rolled-in sheet, not after it
    flushSync(() => listeners.forEach((listener) => listener()));
  });
  return next;
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => currentTheme, () => 'dark' as Theme);
  return { theme, toggleTheme };
}
