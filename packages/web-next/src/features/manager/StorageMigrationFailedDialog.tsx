import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';
import {
  describePreviousStorageError,
  returnToPreviousStorage,
} from '#lib/storage';
import type { PreviousStorageError } from '#lib/storage';

/**
 * A budget could not be moved to the new browser storage. Nothing was lost;
 * while no other budget has moved, the way out is the previous engine.
 */
export function StorageMigrationFailedDialog({
  budgetId,
  message,
  canKeepPreviousStorage,
  onClose,
}: {
  budgetId: string;
  message: string;
  canKeepPreviousStorage: boolean | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [canGoBack, setCanGoBack] = useState(canKeepPreviousStorage);
  const [goingBack, setGoingBack] = useState(false);
  const [error, setError] = useState<PreviousStorageError | null>(null);
  const goBack = async () => {
    setGoingBack(true);
    setError(null);
    // The page reloads when this works, so only a failure comes back.
    const result = await returnToPreviousStorage(budgetId);
    if (result === 'other-budgets-moved') setCanGoBack(false);
    else if (result) setError(result);
    if (result) setGoingBack(false);
  };
  return (
    <Dialog
      opened
      onClose={() => !goingBack && onClose()}
      title={t('Budget could not be moved')}
      size={520}
      footer={
        <>
          {canGoBack && (
            <Button disabled={goingBack} onClick={() => void goBack()}>
              <Trans>Go back to previous storage</Trans>
            </Button>
          )}
          <Button variant="primary" disabled={goingBack} onClick={onClose}>
            <Trans>OK</Trans>
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-[14px] leading-relaxed">
        <p>{message}</p>
        <p>
          {canGoBack == null
            ? t(
                'Actual could not check whether going back to the previous storage is possible. Open the budget again to check once more.',
              )
            : canGoBack
              ? t(
                  'If it keeps failing, you can go back to the previous storage. Actual then tries to open this budget the way it did before; if it does not open by itself, pick it from the list of files. The new storage engine can be turned on again under Settings → Advanced.',
                )
              : t(
                  'Other budgets in this browser already use the new storage. To go back to the previous storage for all of them, open one of those budgets and turn the new storage engine off under Settings → Advanced.',
                )}
        </p>
        {error && (
          <p className="text-danger">{describePreviousStorageError(error)}</p>
        )}
      </div>
    </Dialog>
  );
}
