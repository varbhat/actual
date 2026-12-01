// Reconciliation, ported from desktop-client/src/accounts/reconciliation.ts.
import { currentDay } from '@actual-app/core/shared/months';
import {
  realizeTempTransactions,
  ungroupTransactions,
  updateTransaction,
} from '@actual-app/core/shared/transactions';
import { applyChanges } from '@actual-app/core/shared/util';
import type {
  AccountEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import i18n from 'i18next';

import { q, runQuery, send } from './backend';

export async function lockClearedTransactions(accountId: string) {
  const data = await runQuery<TransactionEntity[]>(
    q('transactions')
      .filter({ cleared: true, reconciled: false, account: accountId })
      .select('*')
      .options({ splits: 'grouped' }),
  );
  let transactions = ungroupTransactions(data);
  let updated: Array<Partial<TransactionEntity>> = [];
  for (const trans of [...transactions]) {
    const { diff } = updateTransaction(transactions, {
      ...trans,
      reconciled: true,
    });
    transactions = applyChanges(diff, transactions);
    updated = updated.concat(diff.updated);
  }
  await send('transactions-batch-update', { updated });
}

export async function clearedBalance(accountId: string) {
  return (
    (await runQuery<number>(
      q('transactions')
        .filter({ account: accountId, cleared: true })
        .options({ splits: 'none' })
        .calculate({ $sum: '$amount' }),
    )) ?? 0
  );
}

export async function finishReconciliation(
  account: AccountEntity,
  target: number,
) {
  const diff = target - (await clearedBalance(account.id));
  if (diff !== 0) return false;
  await lockClearedTransactions(account.id);
  await send('account-update', {
    ...account,
    last_reconciled: String(Date.now()),
  } as never);
  return true;
}

export async function createReconciliationTransaction(
  accountId: string,
  diff: number,
) {
  const realized = realizeTempTransactions([
    {
      id: 'temp',
      account: accountId,
      cleared: true,
      reconciled: false,
      amount: diff,
      date: currentDay(),
      notes: i18n.t('Reconciliation balance adjustment'),
    } as TransactionEntity,
  ]);
  const ruled = await Promise.all(
    realized.map(transaction => send('rules-run', { transaction })),
  );
  await send('transactions-batch-update', {
    added: ruled.filter(t => !t.tombstone),
    deleted: ruled.filter(t => t.tombstone),
  });
}
