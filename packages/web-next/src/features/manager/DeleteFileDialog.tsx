import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import { send } from '#lib/backend';
import { useServerUser } from '#lib/server';

import type { BudgetFile } from './files';

/**
 * Actual's delete-budget dialog: a hosted file can go from all devices (for
 * its owner or an admin, while the server is reachable) or just locally.
 */
export function DeleteFileDialog({
  file,
  onClose,
  onDeleted,
}: {
  file: BudgetFile;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const { t } = useTranslation();
  const { data: user } = useServerUser();
  const [busy, setBusy] = useState<'cloud' | 'local' | null>(null);
  // "broken": created by another user; only the local copy can go.
  const isCloudFile = !!file.cloudFileId && file.state !== 'broken';
  const canDeleteFromServer =
    file.owner === user?.userId || user?.permission === 'ADMIN';
  const online = !!user && !user.offline;
  const remove = async (where: 'cloud' | 'local') => {
    setBusy(where);
    try {
      await send(
        'delete-budget',
        where === 'cloud'
          ? { id: file.id, cloudFileId: file.cloudFileId }
          : { id: file.id },
      );
      onDeleted();
      onClose();
    } finally {
      setBusy(null);
    }
  };
  return (
    <Dialog
      opened
      onClose={onClose}
      title={t('Delete {{fileName}}', { fileName: file.name })}
      size={500}
    >
      <div className="space-y-4 text-[14px] leading-relaxed">
        {isCloudFile &&
          (canDeleteFromServer ? (
            <div className="space-y-3">
              <p>
                <Trans>
                  This is a <strong>hosted file</strong> which means it is
                  stored on your server to make it available for download on any
                  device. You can delete it from the server, which will also
                  remove it from all of your devices.
                </Trans>
              </p>
              <Button
                variant="danger-solid"
                size="md"
                disabled={!online || busy != null}
                onClick={() => void remove('cloud')}
              >
                {online
                  ? t('Delete file from all devices')
                  : t('Server is not available')}
              </Button>
            </div>
          ) : (
            <p>
              <Trans>
                This is a <strong>hosted file</strong> shared with you. Only the
                file owner can delete it from the server.
              </Trans>
            </p>
          ))}
        {file.id && (
          <div className="space-y-3">
            <p>
              {isCloudFile ? (
                <Trans>
                  You can also delete just the local copy. This will remove all
                  local data and the file will be listed as available for
                  download.
                </Trans>
              ) : (
                <>
                  {file.state === 'broken' ? (
                    <Trans>
                      This is a <strong>hosted file</strong> but it was created
                      by another user. You can only delete the local copy.
                    </Trans>
                  ) : (
                    <Trans>
                      This a <strong>local file</strong> which is not stored on
                      a server.
                    </Trans>
                  )}{' '}
                  <Trans>
                    Deleting it will remove it and all of its backups
                    permanently.
                  </Trans>
                </>
              )}
            </p>
            <Button
              variant={isCloudFile ? 'danger' : 'danger-solid'}
              size="md"
              disabled={busy != null}
              onClick={() => void remove('local')}
            >
              <Trans>Delete file locally</Trans>
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  );
}
