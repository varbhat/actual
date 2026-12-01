import { useEffect } from 'react';

/**
 * Keeps the browser/OS status-bar colour (`<meta name="theme-color">`) on the
 * shell colour of the active theme. index.html only knows the system scheme;
 * this follows Actual's theme setting (`data-theme` on <html>) as well.
 */
export function useThemeColor() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const colour = getComputedStyle(root)
        .getPropertyValue('--color-shell')
        .trim();
      if (!colour) return;
      document
        .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
        .forEach(meta => {
          meta.content = colour;
        });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, {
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
}
