import { useTranslation } from 'react-i18next';

import { Cloud, CloudAlert, CloudOff } from 'lucide-react';

import { cn } from '#components/ui/cn';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { useServerUrl } from '#lib/server';
import { useSyncState } from '#lib/syncState';

/** Desktop's redesigned-sidebar sync line under the budget name (flag `newSidebarUI`). */
export function SyncStatusLine() {
  const { t } = useTranslation();
  const { data: url } = useServerUrl();
  const prefs = useMetadataPrefs();
  const { status } = useSyncState();
  const [Icon, label, tone] = !url
    ? [CloudOff, t('Local only'), 'muted']
    : !prefs.groupId
      ? [Cloud, t('Local file'), 'muted']
      : status === 'syncing'
        ? [Cloud, t('Syncing…'), 'muted']
        : status === 'error' || status === 'unauthorized'
          ? [CloudAlert, t('Sync error'), 'error']
          : status === 'offline'
            ? [CloudOff, t('Offline'), 'muted']
            : [Cloud, t('Synced'), 'ok'];
  return (
    <span className="flex items-center gap-1 truncate text-[11px] text-shell-muted">
      <Icon
        aria-hidden
        className={cn(
          'size-3 shrink-0',
          tone === 'ok' && 'text-progress-funded',
          tone === 'error' && 'text-progress-overspent',
        )}
      />
      {label}
    </span>
  );
}
