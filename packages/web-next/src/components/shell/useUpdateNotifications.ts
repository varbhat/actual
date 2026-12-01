import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '#components/ui/Toast';
import {
  APP_VERSION,
  applyAppUpdate,
  isOutdated,
  useLatestVersion,
  useUpdateReady,
} from '#lib/appUpdate';
import { useGlobalPrefs } from '#lib/prefs';
import { useLocalState } from '#lib/ui-state';

/** Desktop-client's two update notices, shown as sticky toasts. */
export function useUpdateNotifications() {
  const { t } = useTranslation();
  const prefs = useGlobalPrefs();
  const notify = prefs.notifyWhenUpdateIsAvailable ?? true;
  const [lastUsedVersion, setLastUsedVersion] = useLocalState<string>(
    'lastUsedVersion',
    '',
  );
  const updateReady = useUpdateReady();
  const { data: latest } = useLatestVersion(notify && !import.meta.env.DEV);

  useEffect(() => {
    if (!updateReady) return;
    toast(t('Click the button below to reload and apply the update.'), {
      id: 'update-reload-notification',
      title: t('A new version of Actual is available!'),
      sticky: true,
      action: { label: t('Update now'), run: () => void applyAppUpdate() },
    });
  }, [updateReady, t]);

  useEffect(() => {
    if (
      !notify ||
      !latest ||
      !isOutdated(APP_VERSION, latest) ||
      lastUsedVersion === latest
    ) {
      return;
    }
    toast(
      t('Version {{latestVersion}} of Actual was recently released.', {
        latestVersion: latest,
      }),
      {
        id: 'update-notification',
        title: t('A new version of Actual is available!'),
        sticky: true,
        action: {
          label: t('Open changelog'),
          run: () =>
            window.open(
              'https://actualbudget.org/docs/releases',
              '_blank',
              'noopener',
            ),
        },
        onClose: () => setLastUsedVersion(latest),
      },
    );
  }, [notify, latest, lastUsedVersion, setLastUsedVersion, t]);
}
