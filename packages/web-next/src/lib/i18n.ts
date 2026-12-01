import { initReactI18next } from 'react-i18next';

// i18next with natural-language keys, like desktop-client. English needs no
// catalogue; other languages load from `locale/*.json` (the same files
// desktop-client downloads from the translations repo) when present.
import i18n from 'i18next';

const catalogues = import.meta.glob<{ default: Record<string, string> }>([
  '/locale/*.json',
  '!/locale/*_old.json',
]);

export const availableLanguages = [
  'en',
  ...Object.keys(catalogues).map(p => p.split('/').pop()!.replace('.json', '')),
];

void i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  resources: { en: { translation: {} } },
  returnEmptyString: false,
});

/** Switches language, loading its catalogue on demand. Unknown → English. */
export async function setLanguage(language: string | undefined) {
  const lang =
    language && availableLanguages.includes(language)
      ? language
      : (navigator.languages.find(l => availableLanguages.includes(l)) ?? 'en');
  const load = catalogues[`/locale/${lang}.json`];
  if (load && !i18n.hasResourceBundle(lang, 'translation')) {
    i18n.addResourceBundle(lang, 'translation', (await load()).default);
  }
  await i18n.changeLanguage(lang);
}

export { i18n };
