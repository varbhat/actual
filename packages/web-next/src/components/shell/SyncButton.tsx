import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Cloud,
  CloudAlert,
  CloudOff,
  HardDrive,
  RefreshCw,
} from 'lucide-react';

import { cn } from '#components/ui/cn';
import { Tooltip } from '#components/ui/Tooltip';
import { useMetadataPrefs } from '#features/settings/useMetadataPrefs';
import { syncNow, useSyncState } from '#lib/syncState';

/** Actual's sync button: state + click (or Ctrl/Cmd+S) to sync. */
export function SyncButton({ className }: { className?: string }) {
  const { t } = useTranslation();
  const prefs = useMetadataPrefs();
  const sync = useSyncState();
  const local = !prefs.groupId;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && !local) {
        e.preventDefault();
        void syncNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [local]);
  const [Icon, label] = local
    ? [HardDrive, t('Local file, not connected to a server')]
    : sync.status === 'syncing'
      ? [RefreshCw, t('Syncing…')]
      : sync.status === 'offline'
        ? [CloudOff, t('Offline — will sync when reconnected')]
        : sync.status === 'error' || sync.status === 'unauthorized'
          ? [CloudAlert, t('Sync error — click to retry')]
          : [
              Cloud,
              sync.at
                ? t('Synced at {{time}}', {
                    time: new Date(sync.at).toLocaleTimeString(),
                  })
                : t('Sync'),
            ];
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        disabled={local}
        onClick={() => void syncNow()}
        className={cn(
          'rounded-lg p-1.5 text-shell-muted hover:bg-shell-hover hover:text-shell-text disabled:hover:bg-transparent',
          (sync.status === 'error' || sync.status === 'unauthorized') &&
            'text-overspent-bg',
          className,
        )}
      >
        <Icon
          className={cn('size-5', sync.status === 'syncing' && 'animate-spin')}
        />
      </button>
    </Tooltip>
  );
}
