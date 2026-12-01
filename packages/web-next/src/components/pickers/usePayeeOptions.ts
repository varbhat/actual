import { useTranslation } from 'react-i18next';

import type { PayeeEntity } from '@actual-app/core/types/models';
import { useQuery } from '@tanstack/react-query';

import { send } from '#lib/backend';
import { useAccounts, usePayees } from '#lib/data';

import type { ComboOption } from './Combobox';

const MAX_SUGGESTIONS = 5;

/**
 * Payees grouped like YNAB: suggested payees (favourites, topped up with the
 * most used ones, as desktop's PayeeAutocomplete), saved payees, then
 * "Payments and transfers".
 */
export function usePayeeOptions({
  excludeAccount,
}: { excludeAccount?: string | null } = {}): ComboOption[] {
  const { t } = useTranslation();
  const { data: payees = [] } = usePayees();
  const { data: common = [] } = useQuery({
    queryKey: ['payees', 'common'],
    queryFn: async (): Promise<PayeeEntity[]> =>
      (await send('common-payees-get')) ?? [],
  });
  const { data: accounts = [] } = useAccounts();
  const accountName = new Map(accounts.map(a => [a.id, a]));
  const favorites = payees.filter(p => p.favorite);
  const suggestedIds = new Set([
    ...favorites.map(p => p.id),
    ...common
      .filter(p => !p.favorite)
      .slice(0, Math.max(0, MAX_SUGGESTIONS - favorites.length))
      .map(p => p.id),
  ]);
  const suggested: ComboOption[] = [];
  const regular: ComboOption[] = [];
  const transfers: ComboOption[] = [];
  for (const p of payees) {
    let option: ComboOption;
    if (p.transfer_acct) {
      const acct = accountName.get(p.transfer_acct);
      if (!acct || acct.closed || p.transfer_acct === excludeAccount) continue;
      option = {
        value: p.id,
        label: acct.name,
        group: t('Payments and transfers'),
        keywords: t('transfer'),
      };
    } else {
      option = { value: p.id, label: p.name, group: t('Payees') };
    }
    if (suggestedIds.has(p.id)) {
      suggested.push({ ...option, group: t('Suggested payees') });
    } else if (p.transfer_acct) {
      transfers.push(option);
    } else {
      regular.push(option);
    }
  }
  const byLabel = (a: ComboOption, b: ComboOption) =>
    a.label.localeCompare(b.label);
  return [...suggested.sort(byLabel), ...regular.sort(byLabel), ...transfers];
}
