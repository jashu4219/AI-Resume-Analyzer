import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const ThemeContext = createContext(null);

const STORAGE_KEY = 'resumeai.theme';
const SWITCH_DURATION = 460;

/** Reads the theme the inline boot script already resolved and applied. */
function readInitialTheme() {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

/**
 * Light/dark theme state.
 *
 * The *initial* theme is resolved by a tiny inline script in index.html, before
 * React mounts and before first paint — otherwise a light-mode user gets a
 * black flash on every page load while the bundle downloads. This provider
 * therefore reads what that script decided rather than deciding again.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readInitialTheme);

  /** Apply the theme and persist the choice. */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage blocked — the theme still applies for this session.
    }
  }, [theme]);

  /**
   * Follow the OS setting, but only for users who have not chosen explicitly.
   * Once someone picks a theme, their choice outranks the system.
   */
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)');

    const onChange = (event) => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        /* fall through and follow the system */
      }
      setTheme(event.matches ? 'light' : 'dark');
    };

    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    /**
     * Enable colour transitions for the duration of the swap only. Leaving them
     * on would add a 400ms lag to every hover in the app.
     */
    const root = document.documentElement;
    root.classList.add('theme-switching');

    window.setTimeout(() => root.classList.remove('theme-switching'), SWITCH_DURATION);

    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(
    () => ({ theme, isLight: theme === 'light', toggleTheme }),
    [theme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
