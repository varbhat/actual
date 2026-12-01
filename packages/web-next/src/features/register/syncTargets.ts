import type { AccountEntity } from '@actual-app/core/types/models';

/**
 * Accounts a register's "Bank sync" covers (desktop's sync-and-download):
 * the account itself, or every open linked account of the virtual view —
 * on/off budget or all accounts — on budget first, in sidebar order.
 */
export function accountsToSync(
  accounts: AccountEntity[],
  scope: string | null,
): AccountEntity[] {
  const linked = (a: AccountEntity) =>
    !!a.account_sync_source && !a.closed && !a.tombstone;
  const one = scope ? accounts.find(a => a.id === scope) : undefined;
  if (one) return linked(one) ? [one] : [];
  return accounts
    .filter(linked)
    .filter(a =>
      scope === 'onbudget'
        ? !a.offbudget
        : scope === 'offbudget'
          ? !!a.offbudget
          : true,
    )
    .sort(
      (a, b) =>
        Number(!!a.offbudget) - Number(!!b.offbudget) ||
        a.sort_order - b.sort_order,
    );
}
