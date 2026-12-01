// Pure batch-edit logic, mirroring desktop-client's useTransactionBatchActions
// (notes modes, split-aware updates via loot-core's updateTransaction) and
// Account.tsx's "Make as split transaction" / "Create rule from selection".
import {
  makeChild,
  updateTransaction,
} from '@actual-app/core/shared/transactions';
import { applyChanges, applyFindReplace } from '@actual-app/core/shared/util';
import type { Diff } from '@actual-app/core/shared/util';
import type {
  NewRuleEntity,
  RuleActionEntity,
  RuleConditionEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { v4 as uuid } from 'uuid';

export type NotesMode = 'replace' | 'prepend' | 'append' | 'findAndReplace';

export type FindReplace = { find: string; replace: string; useRegex: boolean };

export type BatchValue = string | number | boolean | FindReplace | null;

export type BatchEditField =
  | 'category'
  | 'payee'
  | 'notes'
  | 'date'
  | 'account'
  | 'amount'
  | 'cleared';

/**
 * Diff that sets `field` on the selected `ids` within `transactions` (the
 * ungrouped list incl. split siblings). Reconciled rows keep their cleared flag;
 * moving to another account unlocks the row.
 */
export function batchEditDiff(
  transactions: TransactionEntity[],
  ids: string[],
  field: BatchEditField,
  input: BatchValue,
  mode: NotesMode = 'replace',
): Diff<TransactionEntity> {
  let list = transactions;
  let value: BatchValue = input === null ? '' : input;
  const changes: Diff<TransactionEntity> = {
    added: [],
    deleted: [],
    updated: [],
  };
  if (field === 'cleared') {
    // Clear them all if any are uncleared, otherwise unclear them.
    value = list.some(t => ids.includes(t.id) && !t.cleared);
  }
  const idSet = new Set(ids);
  for (const trans of transactions) {
    if (!idSet.has(trans.id)) continue;
    if (field === 'cleared' && trans.reconciled) continue;
    let next: unknown = value;
    if (field === 'notes') {
      const text = typeof value === 'string' ? value : '';
      if (mode === 'prepend') {
        next = trans.notes == null ? text : `${text}${trans.notes}`;
      } else if (mode === 'append') {
        next = trans.notes == null ? text : `${trans.notes}${text}`;
      } else if (
        mode === 'findAndReplace' &&
        typeof value === 'object' &&
        value !== null
      ) {
        next = applyFindReplace(
          trans.notes,
          value.find,
          value.replace,
          value.useRegex,
        );
      }
    }
    // Look the row up again: earlier edits (e.g. a sibling split) may have changed it.
    const current = list.find(t => t.id === trans.id) ?? trans;
    const changed = { ...current, [field]: next } as TransactionEntity;
    if (field === 'account' && current.account !== value) {
      changed.reconciled = false;
    }
    const { diff } = updateTransaction(list, changed);
    list = applyChanges<TransactionEntity>(diff, list);
    changes.added.push(...diff.added);
    changes.deleted.push(...diff.deleted);
    changes.updated.push(...diff.updated);
  }
  return changes;
}

/** Selection can become one split: ≥2 plain, unreconciled rows on the same date and account. */
export function canMakeSplit(txs: TransactionEntity[]) {
  if (txs.length < 2) return false;
  const [first] = txs;
  return txs.every(
    t =>
      t.date === first.date &&
      t.account === first.account &&
      !t.is_parent &&
      !t.is_child &&
      !t.reconciled,
  );
}

/** Desktop's onMakeAsSplitTransaction: a new parent with the rows as its children. */
export function makeSplitChanges(txs: TransactionEntity[]) {
  const [first] = txs;
  const parent = {
    id: uuid(),
    is_parent: true,
    cleared: txs.every(t => !!t.cleared),
    date: first.date,
    account: first.account,
    amount: txs.reduce((sum, t) => sum + t.amount, 0),
  } as TransactionEntity;
  return {
    added: [parent],
    updated: txs.map(t => makeChild(parent, t)),
  };
}

/** Desktop's onCreateRule: payee (or imported payee) + approx amount → category / split amounts. */
export function ruleFromTransactions(
  transactions: TransactionEntity[],
): Partial<NewRuleEntity> {
  const tx = transactions[0];
  const children = transactions.filter(t => t.parent_id === tx.id);
  const payeeCondition: RuleConditionEntity = tx.imported_payee
    ? {
        field: 'imported_payee',
        op: 'is',
        value: tx.imported_payee,
        type: 'string',
      }
    : { field: 'payee', op: 'is', value: tx.payee ?? '', type: 'id' };
  const actions: RuleActionEntity[] = [
    ...(children.length === 0
      ? [
          {
            op: 'set',
            field: 'category',
            value: tx.category,
            type: 'id',
            options: { splitIndex: 0 },
          } satisfies RuleActionEntity,
        ]
      : []),
    ...children.flatMap(
      (sub, index) =>
        [
          {
            op: 'set-split-amount',
            value: sub.amount,
            options: { splitIndex: index + 1, method: 'fixed-amount' },
          },
          {
            op: 'set',
            field: 'category',
            value: sub.category,
            type: 'id',
            options: { splitIndex: index + 1 },
          },
        ] satisfies RuleActionEntity[],
    ),
  ];
  return {
    stage: null,
    conditionsOp: 'and',
    conditions: [
      payeeCondition,
      { field: 'amount', op: 'isapprox', value: tx.amount, type: 'number' },
    ],
    actions,
  };
}
