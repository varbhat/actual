import { Trans, useTranslation } from 'react-i18next';

import { availableLanguages, setLanguage } from '#lib/i18n';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

import { selectClass } from './fieldClass';
import { Section } from './Section';
import { SettingRow } from './SettingRow';

export function LanguageSection() {
  const { t } = useTranslation();
  const prefs = useGlobalPrefs();
  const save = useSaveGlobalPrefs();
  const name = (code: string) =>
    new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code;
  return (
    <Section
      id="language"
      title={t('Language')}
      description={t('Translations are contributed by the community.')}
    >
      <SettingRow label={t('Display language')}>
        <select
          aria-label={t('Display language')}
          className={selectClass}
          value={prefs.language ?? ''}
          onChange={e => {
            save.mutate({ language: e.target.value });
            void setLanguage(e.target.value || undefined);
          }}
        >
          <option value="">
            <Trans>System default</Trans>
          </option>
          {availableLanguages.map(code => (
            <option key={code} value={code}>
              {name(code)}
            </option>
          ))}
        </select>
      </SettingRow>
    </Section>
  );
}
