// App-wide effects of an open budget: custom CSS, display language, update
// and release notices, status-bar colour, background sync with other
// devices, and the global dialogs.
import { useEffect } from 'react';

import { useAutomaticBankSync } from '#features/banksync/useAutomaticBankSync';
import { useNewsNotification } from '#features/news/useNewsNotification';
import { MergeUnusedPayeesDialog } from '#features/payees/MergeUnusedPayeesDialog';
import { PostsOfflineDialog } from '#features/schedules/PostsOfflineDialog';
import { setLanguage } from '#lib/i18n';
import { useGlobalPrefs } from '#lib/prefs';

import { GlobalDialogs } from './GlobalDialogs';
import { LoadingOverlay } from './LoadingOverlay';
import { useBackgroundSync } from './useBackgroundSync';
import { useThemeColor } from './useThemeColor';
import { useUpdateNotifications } from './useUpdateNotifications';

export function AppEffects() {
  const prefs = useGlobalPrefs();
  useBackgroundSync();
  useAutomaticBankSync();
  useUpdateNotifications();
  useNewsNotification();
  useThemeColor();
  useEffect(() => {
    void setLanguage(prefs.language);
  }, [prefs.language]);
  return (
    <>
      {prefs.customCssOverride && (
        <style data-custom-css>{prefs.customCssOverride}</style>
      )}
      <PostsOfflineDialog />
      <MergeUnusedPayeesDialog />
      <GlobalDialogs />
      <LoadingOverlay />
    </>
  );
}
