import { useCallback, useEffect, useState } from 'react';
import { THEME_STORAGE_KEY, applyTheme, getStoredTheme, getSystemTheme, storeTheme } from './theme.js';

/**
 * Current theme plus a toggle.
 *
 * Until the user picks a theme, the app follows the OS setting (and keeps
 * following it if the OS switches). Once they use the toggle, their choice
 * is saved and wins over the OS setting.
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => getStoredTheme() ?? getSystemTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => {
      if (getStoredTheme() === null) setTheme(event.matches ? 'dark' : 'light');
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Another tab changed (or cleared) the saved theme: follow it, so the two
  // tabs never disagree and a later toggle here doesn't undo the other tab.
  // `key` is null when the other tab called localStorage.clear().
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      setTheme(getStoredTheme() ?? getSystemTheme());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Saving happens here, not inside a setTheme updater: React may call
  // updaters more than once, so they must stay free of side effects.
  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    storeTheme(next);
    setTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
