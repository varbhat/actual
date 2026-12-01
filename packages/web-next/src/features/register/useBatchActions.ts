// Selection actions shared by the desktop register and mobile selection mode,
// following desktop-client's useTransactionBatchActions.
import { useState } from 'react';

import { ungroupTransactions } from '@actual-app/core/shared/transactions';
import type {
  NewRuleEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { useQueryClient } from '@tanstack/react-query';

import { q, runQuery, send } from '#lib/backend';

import {
  batchEditDiff,
  makeSplitChanges,
  ruleFromTransactions,
} from './batchEdit';
import type { BatchEditField, BatchValue, NotesMode } from './batchEdit';
import { RECONCILED_FIELDS, reconciledReasonFor } from './reconciledCheck';
import type { ReconciledConfirm } from './ReconciledConfirmDialog';

async function fetchUngrouped(ids: string[]) {
  return ungroupTransactions(
    await runQuery<TransactionEntity[]>(
      q('transactions')
        .filter({ id: { $oneof: ids } })
        .select('*')
        .options({ splits: 'grouped' }),
    ),
  );
}

export function useBatchActions() {
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<ReconciledConfirm | null>(null);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['transactions'] });

  /** Runs `then` straight away, or after the reconciled warning when needed. */
  const guard = async (
    ids: string[],
    kind: 'edit' | 'delete',
    then: () => void,
  ) => {
    const reason = await reconciledReasonFor(ids, kind);
    if (reason) setConfirm({ reason, onConfirm: then });
    else then();
  };

  const edit = async (
    field: BatchEditField,
    ids: string[],
    value: BatchValue,
    mode?: NotesMode,
  ) => {
    const diff = batchEditDiff(
      await fetchUngrouped(ids),
      ids,
      field,
      value,
      mode,
    );
    await send('transactions-batch-update', diff);
    await refresh();
  };

  return {
    confirm,
    closeConfirm: () => setConfirm(null),
    setConfirm,
    guard,
    edit,
    /** Edits that can unbalance a reconciliation ask first, like desktop. */
    guardedEdit: (
      field: BatchEditField,
      ids: string[],
      value: BatchValue,
      mode?: NotesMode,
      onDone?: () => void,
    ) =>
      (RECONCILED_FIELDS as readonly string[]).includes(field)
        ? guard(
            ids,
            'edit',
            () => void edit(field, ids, value, mode).then(onDone),
          )
        : edit(field, ids, value, mode).then(onDone),
    makeSplit: async (ids: string[]) => {
      const txs = await runQuery<TransactionEntity[]>(
        q('transactions')
          .filter({ id: { $oneof: ids } })
          .select('*')
          .options({ splits: 'none' }),
      );
      if (!txs.length) return;
      await send('transactions-batch-update', makeSplitChanges(txs));
      await refresh();
    },
    ruleFrom: async (ids: string[]): Promise<Partial<NewRuleEntity> | null> => {
      const txs = await fetchUngrouped(ids);
      return txs.length ? ruleFromTransactions(txs) : null;
    },
    linkSchedule: async (ids: string[], scheduleId: string) => {
      await send('transactions-batch-update', {
        updated: ids.map(id => ({ id, schedule: scheduleId })),
      } as never);
      await refresh();
    },
    unlinkSchedule: async (ids: string[]) => {
      await send('transactions-batch-update', {
        updated: ids.map(id => ({ id, schedule: null })),
      } as never);
      await refresh();
    },
  };
}
