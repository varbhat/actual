// Same checks as desktop-client before touching reconciled transactions
// (useTransactionBatchActions.checkForReconciledTransactions and the
// register row's onUpdate).
import { ungroupTransactions } from '@actual-app/core/shared/transactions';
import type { TransactionEntity } from '@actual-app/core/types/models';

import { q, runQuery } from '#lib/backend';

export type ReconciledReason =
  | 'batchDeleteWithReconciled'
  | 'batchDeleteWithReconciledTransfer'
  | 'batchEditWithReconciled'
  | 'batchEditWithReconciledTransfer'
  | 'editReconciled'
  | 'unlockReconciled';

/** Fields whose change can unbalance a reconciliation. */
export const RECONCILED_FIELDS = [
  'amount',
  'payee',
  'account',
  'date',
] as const;

/** Returns the warning to show before editing/deleting `ids`, or null. */
export async function reconciledReasonFor(
  ids: string[],
  kind: 'edit' | 'delete',
): Promise<ReconciledReason | null> {
  if (!ids.length) return null;
  const locked = ungroupTransactions(
    await runQuery<TransactionEntity[]>(
      q('transactions')
        .filter({ id: { $oneof: ids }, reconciled: true })
        .select('*')
        .options({ splits: 'grouped' }),
    ),
  );
  if (locked.length) {
    return kind === 'delete'
      ? 'batchDeleteWithReconciled'
      : 'batchEditWithReconciled';
  }
  const selected = await runQuery<Array<{ transfer_id: string | null }>>(
    q('transactions')
      .filter({ id: { $oneof: ids } })
      .select(['transfer_id']),
  );
  const transferIds = selected
    .map(t => t.transfer_id)
    .filter((id): id is string => id != null);
  if (!transferIds.length) return null;
  const twins = await runQuery<Array<{ id: string }>>(
    q('transactions')
      .filter({ id: { $oneof: transferIds }, reconciled: true })
      .select(['id']),
  );
  if (!twins.length) return null;
  return kind === 'delete'
    ? 'batchDeleteWithReconciledTransfer'
    : 'batchEditWithReconciledTransfer';
}
