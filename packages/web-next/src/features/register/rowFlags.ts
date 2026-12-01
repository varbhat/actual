import type {
  AccountEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';

/**
 * Desktop's saved-split error ("Amount left"): what's still unassigned on a
 * split parent, in the register's payment/deposit direction; null when the
 * split adds up. Uses the loaded split lines, falling back to the stored
 * `error` when they aren't loaded.
 */
export function splitAmountLeft(tx: TransactionEntity): number | null {
  if (!tx.is_parent) return null;
  let difference: number | null = null;
  if (tx.subtransactions?.length) {
    const total = tx.subtransactions.reduce((s, c) => s + c.amount, 0);
    difference = tx.amount - total;
  } else if (tx.error?.type === 'SplitTransactionError') {
    difference = tx.error.difference;
  }
  if (!difference) return null;
  return tx.amount > 0 ? difference : -difference;
}

export type CategoryLabel =
  | { kind: 'split' }
  | { kind: 'offBudget' }
  | { kind: 'transfer' }
  | { kind: 'needsRepair' }
  | { kind: 'startingBalance' }
  | { kind: 'category' }
  | { kind: 'needsCategory' }
  | { kind: 'none' };

/**
 * What the register's category cell shows (desktop TransactionsTable):
 * off-budget accounts say "Off budget", transfers between budget accounts
 * say "Transfer" — or "Needs Repair" when they somehow carry a category —
 * and transfers to off-budget accounts need a category like any spending.
 */
export function categoryLabel({
  tx,
  account,
  transferAccount,
  isChild,
}: {
  tx: TransactionEntity;
  account: AccountEntity | undefined;
  transferAccount: AccountEntity | null | undefined;
  isChild?: boolean;
}): CategoryLabel {
  if (tx.is_parent) return { kind: 'split' };
  if (account?.offbudget) return { kind: 'offBudget' };
  if (transferAccount && !transferAccount.offbudget) {
    return { kind: tx.category ? 'needsRepair' : 'transfer' };
  }
  if (tx.category) return { kind: 'category' };
  if (tx.starting_balance_flag) return { kind: 'startingBalance' };
  return { kind: isChild ? 'none' : 'needsCategory' };
}
