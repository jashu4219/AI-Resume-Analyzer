import { useContext } from 'react';

import { ThemeContext } from '../context/ThemeContext.jsx';

/** Access the current theme. Kept separate from the provider so Fast Refresh works. */
export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside a <ThemeProvider>.');
  }

  return context;
}
