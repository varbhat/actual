import { useTranslation } from 'react-i18next';

// Quick theme switch outside Settings (desktop's titlebar ThemeSelector).
import { Monitor, Moon, MoonStar, Sun } from 'lucide-react';

import { Segmented } from '#components/ui/Segmented';
import { useGlobalPrefs, useSaveGlobalPrefs } from '#lib/prefs';

type Theme = 'light' | 'dark' | 'midnight' | 'auto';

export function ThemeSwitch() {
  const { t } = useTranslation();
  const prefs = useGlobalPrefs();
  const save = useSaveGlobalPrefs();
  const current = prefs.theme;
  const value: Theme =
    current === 'light' || current === 'dark' || current === 'midnight'
      ? current
      : 'auto';
  return (
    <Segmented
      fullWidth
      size="md"
      label={t('Theme')}
      value={value}
      onChange={theme => save.mutate({ theme })}
      options={[
        {
          value: 'light',
          label: <Sun className="mx-auto size-4" />,
          title: t('Light'),
        },
        {
          value: 'dark',
          label: <Moon className="mx-auto size-4" />,
          title: t('Dark'),
        },
        {
          value: 'midnight',
          label: <MoonStar className="mx-auto size-4" />,
          title: t('Midnight'),
        },
        {
          value: 'auto',
          label: <Monitor className="mx-auto size-4" />,
          title: t('System default'),
        },
      ]}
    />
  );
}
