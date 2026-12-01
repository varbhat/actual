import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';

// Actual's "Load backup…": restore a backup of this file, or go back to the
// original after working from a backup. (Making backups is desktop-only:
// loot-core can't copy the browser's database file.)
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { listen, send } from '#lib/backend';
import { withLoading } from '#lib/loading';

type Backup = { id: string; date: string | null; isLatest?: boolean };

export function BackupsDialog({
  budgetId,
  onClose,
}: {
  budgetId: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const queryKey = ['backups', budgetId];
  const { data: backups = [], isPending } = useQuery({
    queryKey,
    queryFn: async () =>
      (await send('backups-get', { id: budgetId })) as Backup[],
  });
  useEffect(
    () =>
      listen('backups-updated', list =>
        queryClient.setQueryData(['backups', budgetId], list),
      ),
    [queryClient, budgetId],
  );
  const latest = backups.find(b => b.isLatest);
  const previous = backups.filter(b => !b.isLatest);

  const load = async (backupId: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    await withLoading(t('Loading backup...'), async () => {
      const prefs = await send('load-prefs');
      if (prefs?.id) await send('close-budget');
      await send('backup-load', { id: budgetId, backupId });
      await send('load-budget', { id: budgetId });
    });
    // A fresh start drops every cached query of the replaced data.
    window.location.assign('/');
  };
  return (
    <Dialog opened onClose={onClose} title={t('Load backup')} size={480}>
      <div className="space-y-4 text-[14px]">
        {latest ? (
          <div className="space-y-3 rounded-xl bg-underfunded-bg p-3 text-underfunded-ink">
            <p>
              <strong>
                <Trans>You are currently working from a backup.</Trans>
              </strong>{' '}
              <Trans>
                You can load a different backup or revert to the original
                version below.
              </Trans>
            </p>
            <Button variant="primary" onClick={() => void load(latest.id)}>
              <Trans>Revert to original version</Trans>
            </Button>
          </div>
        ) : (
          <div className="space-y-2 text-ink-muted">
            <p>
              <Trans>
                Select a backup to load. After loading a backup, you will have a
                chance to revert to the current version in this screen.
              </Trans>
            </p>
            <p>
              <Trans>
                Backups are made automatically by the desktop app. In the
                browser, use Export data in Settings to keep a copy.
              </Trans>
            </p>
            <p className="font-semibold text-warning">
              <Trans>
                If you use a backup, you will have to set up all your devices to
                sync from the new budget.
              </Trans>
            </p>
          </div>
        )}
        {isPending ? (
          <p className="text-ink-muted">
            <Trans>Loading…</Trans>
          </p>
        ) : previous.length === 0 ? (
          <p className="text-ink-muted">
            <Trans>No backups available</Trans>
          </p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {previous.map(b => (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() =>
                    void load(
                      b.id,
                      t(
                        'Load this backup? You can revert to the current version afterwards.',
                      ),
                    )
                  }
                  className="block w-full px-3 py-2 text-left hover:bg-primary-soft"
                >
                  {b.date ? new Date(b.date).toLocaleString() : b.id}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
}
