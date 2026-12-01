import { Trans, useTranslation } from 'react-i18next';

// Desktop's "Reconciled Transaction" confirmation (ConfirmTransactionEditModal).
import { Button } from '#components/ui/Button';
import { Dialog } from '#components/ui/Dialog';

import type { ReconciledReason } from './reconciledCheck';

export type ReconciledConfirm = {
  reason: ReconciledReason;
  onConfirm: () => void;
  onCancel?: () => void;
};

export function ReconciledConfirmDialog({
  confirm,
  onClose,
}: {
  confirm: ReconciledConfirm | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const messages: Record<ReconciledReason, string> = {
    batchDeleteWithReconciledTransfer: t(
      "This transfer has a linked transaction in another account that is reconciled. Deleting it may bring that account's reconciliation out of balance.",
    ),
    batchDeleteWithReconciled: t(
      'Deleting reconciled transactions may bring your reconciliation out of balance.',
    ),
    batchEditWithReconciledTransfer: t(
      "This transfer has a linked transaction in another account that is reconciled. Editing it may bring that account's reconciliation out of balance.",
    ),
    batchEditWithReconciled: t(
      'Editing reconciled transactions may bring your reconciliation out of balance.',
    ),
    editReconciled: t(
      'Saving your changes to this reconciled transaction may bring your reconciliation out of balance.',
    ),
    unlockReconciled: t(
      "Unlocking this transaction means you won't be warned about changes that can impact your reconciled balance. (Changes to amount, account, payee, etc).",
    ),
  };
  const cancel = () => {
    confirm?.onCancel?.();
    onClose();
  };
  return (
    <Dialog
      opened={!!confirm}
      onClose={cancel}
      title={t('Reconciled transaction')}
      size={440}
      footer={
        <>
          <Button onClick={cancel}>
            <Trans>Cancel</Trans>
          </Button>
          <Button
            variant="primary"
            autoFocus
            onClick={() => {
              confirm?.onConfirm();
              onClose();
            }}
          >
            {confirm?.reason === 'unlockReconciled' ? (
              <Trans>Unlock</Trans>
            ) : (
              <Trans>Confirm</Trans>
            )}
          </Button>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed">
        {confirm ? messages[confirm.reason] : ''}
      </p>
    </Dialog>
  );
}
