// Renders the dialog opened through #lib/globalDialogs (sync and loading
// errors raised outside React), on budget pages and the file manager alike.
import { FixEncryptionKeyDialog } from '#features/manager/FixEncryptionKeyDialog';
import { OutOfSyncMigrationsDialog } from '#features/manager/OutOfSyncMigrationsDialog';
import { StorageMigrationFailedDialog } from '#features/manager/StorageMigrationFailedDialog';
import { EncryptionDialog } from '#features/settings/EncryptionDialog';
import { closeGlobalDialog, useGlobalDialog } from '#lib/globalDialogs';

import { BackupsDialog } from './BackupsDialog';

export function GlobalDialogs() {
  const dialog = useGlobalDialog();
  if (!dialog) return null;
  switch (dialog.name) {
    case 'fix-encryption-key':
      return (
        <FixEncryptionKeyDialog
          cloudFileId={dialog.cloudFileId}
          hasExistingKey={dialog.hasExistingKey}
          onSuccess={dialog.onSuccess}
          onClose={closeGlobalDialog}
        />
      );
    case 'create-encryption-key':
      return <EncryptionDialog opened isNewKey onClose={closeGlobalDialog} />;
    case 'out-of-sync-migrations':
      return <OutOfSyncMigrationsDialog onClose={closeGlobalDialog} />;
    case 'storage-migration-failed':
      return (
        <StorageMigrationFailedDialog
          budgetId={dialog.budgetId}
          message={dialog.message}
          canKeepPreviousStorage={dialog.canKeepPreviousStorage}
          onClose={closeGlobalDialog}
        />
      );
    case 'load-backup':
      return (
        <BackupsDialog budgetId={dialog.budgetId} onClose={closeGlobalDialog} />
      );
    default:
      return null;
  }
}
