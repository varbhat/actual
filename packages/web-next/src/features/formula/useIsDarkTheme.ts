import { useEffect, useState } from 'react';

function resolveDark() {
  const forced = document.documentElement.dataset.theme;
  if (forced === 'dark') return true;
  if (forced === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

/** Whether the app is currently rendering its dark palette (theme pref or OS). */
export function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(resolveDark);
  useEffect(() => {
    const update = () => setIsDark(resolveDark());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    const scheme = window.matchMedia('(prefers-color-scheme: dark)');
    scheme.addEventListener('change', update);
    return () => {
      observer.disconnect();
      scheme.removeEventListener('change', update);
    };
  }, []);
  return isDark;
}
