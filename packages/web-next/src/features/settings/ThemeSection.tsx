import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { TextArea } from '#components/ui/TextArea';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

import { selectClass } from './fieldClass';
import { Section } from './Section';
import { SettingRow } from './SettingRow';

export function ThemeSection() {
  const { t } = useTranslation();
  const prefs = useGlobalPrefs();
  const save = useSaveGlobalPrefs();
  const theme = prefs.theme ?? 'auto';
  const [css, setCss] = useState<string | null>(null);
  return (
    <Section
      id="theme"
      title={t('Theme')}
      description={t(
        'Choose how the app looks. "System default" follows your device setting.',
      )}
    >
      <SettingRow label={t('Theme')}>
        <select
          aria-label={t('Theme')}
          className={selectClass}
          value={theme}
          onChange={e => save.mutate({ theme: e.target.value as never })}
        >
          <option value="light">
            <Trans>Light</Trans>
          </option>
          <option value="dark">
            <Trans>Dark</Trans>
          </option>
          <option value="midnight">
            <Trans>Midnight</Trans>
          </option>
          <option value="auto">
            <Trans>System default</Trans>
          </option>
        </select>
      </SettingRow>
      {theme === 'auto' && (
        <SettingRow label={t('Dark theme')}>
          <select
            aria-label={t('Dark theme')}
            className={selectClass}
            value={prefs.preferredDarkTheme ?? 'dark'}
            onChange={e =>
              save.mutate({ preferredDarkTheme: e.target.value as never })
            }
          >
            <option value="dark">
              <Trans>Dark</Trans>
            </option>
            <option value="midnight">
              <Trans>Midnight</Trans>
            </option>
          </select>
        </SettingRow>
      )}
      <SettingRow
        label={t('Custom CSS')}
        hint={
          prefs.customCssOverride
            ? t('Custom CSS is active.')
            : t('Add CSS overrides on top of the theme.')
        }
      >
        <Button
          size="sm"
          variant="secondary"
          onClick={() =>
            setCss(css == null ? (prefs.customCssOverride ?? '') : null)
          }
        >
          {css == null ? t('Edit') : t('Close')}
        </Button>
      </SettingRow>
      {css != null && (
        <div className="space-y-2">
          <TextArea
            aria-label={t('Custom CSS')}
            rows={6}
            className="font-mono text-[12px]"
            value={css}
            onChange={e => setCss(e.target.value)}
            placeholder=":root { --color-primary: #e5484d; }"
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              onClick={() =>
                save.mutate(
                  { customCssOverride: '' },
                  { onSuccess: () => setCss(null) },
                )
              }
            >
              <Trans>Remove</Trans>
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() =>
                save.mutate(
                  { customCssOverride: css },
                  { onSuccess: () => setCss(null) },
                )
              }
            >
              <Trans>Apply</Trans>
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
}
