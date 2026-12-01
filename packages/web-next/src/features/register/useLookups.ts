import { useAccounts, useCategories, usePayees } from '#lib/data';

/** Id → entity maps used to render register rows. */
export function useLookups() {
  const { data: accounts = [] } = useAccounts();
  const { data: payees = [] } = usePayees();
  const { data: categories } = useCategories();
  return {
    accounts: new Map(accounts.map(a => [a.id, a])),
    payees: new Map(payees.map(p => [p.id, p])),
    categories: new Map((categories?.list ?? []).map(c => [c.id, c])),
    groups: new Map((categories?.grouped ?? []).map(g => [g.id, g])),
  };
}

export type Lookups = ReturnType<typeof useLookups>;
