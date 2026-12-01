// Applies Actual's global `theme` pref ('light' | 'dark' | 'auto' | …) to <html>.
import { useEffect } from 'react';

import { useGlobalPrefs } from './prefs';

export function useApplyTheme() {
  const { theme } = useGlobalPrefs();
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' || theme === 'midnight') {
      root.dataset.theme = 'dark';
    } else if (theme === 'light' || theme === 'development') {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }
    // Remembered for the first-load splash in index.html (it runs before
    // the budget engine can tell us the theme).
    try {
      localStorage.setItem('web-next:splash-theme', root.dataset.theme ?? '');
    } catch {
      /* storage may be unavailable */
    }
  }, [theme]);
}
