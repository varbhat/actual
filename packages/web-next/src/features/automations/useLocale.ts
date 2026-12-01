import { getLocale } from '@actual-app/core/shared/locale';

import { useGlobalPrefs } from '#lib/prefs';

/** date-fns locale for the chosen language (desktop-client's useLocale). */
export function useLocale() {
  const { language } = useGlobalPrefs();
  return getLocale(
    language ||
      (typeof navigator === 'undefined' ? 'en-US' : navigator.language) ||
      'en-US',
  );
}
