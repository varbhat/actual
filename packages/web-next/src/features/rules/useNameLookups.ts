import { useAccounts, useCategories, usePayees } from '#lib/data';
import { useFormatDate } from '#lib/useFormatDate';

import type { NameLookups } from './ruleText';

export function useNameLookups(): NameLookups {
  const { data: payees = [] } = usePayees();
  const { data: accounts = [] } = useAccounts();
  const { data: cats } = useCategories();
  const formatDate = useFormatDate();
  const p = new Map(payees.map(x => [x.id, x.name]));
  const a = new Map(accounts.map(x => [x.id, x.name]));
  const c = new Map((cats?.list ?? []).map(x => [x.id, x.name]));
  const g = new Map((cats?.grouped ?? []).map(x => [x.id, x.name]));
  return {
    payee: id => p.get(id) ?? id,
    account: id => a.get(id) ?? id,
    category: id => c.get(id) ?? id,
    group: id => g.get(id) ?? id,
    date: formatDate,
  };
}
