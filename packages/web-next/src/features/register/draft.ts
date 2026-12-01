import * as monthUtils from '@actual-app/core/shared/months';
import type { TransactionEntity } from '@actual-app/core/types/models';

import { formatMoneyForEdit } from '#lib/format';

export type EditorDraft = {
  id?: string;
  date: string;
  account: string | null;
  payee: string | null;
  category: string | null;
  notes: string;
  payment: string;
  deposit: string;
  cleared: boolean;
  splits: Array<{
    id?: string;
    category: string | null;
    notes: string;
    payment: string;
    deposit: string;
  }>;
};

export function draftFrom(
  t: TransactionEntity | null,
  defaults: { account: string | null },
): EditorDraft {
  if (!t) {
    return {
      date: monthUtils.currentDay(),
      account: defaults.account,
      payee: null,
      category: null,
      notes: '',
      payment: '',
      deposit: '',
      cleared: false,
      splits: [],
    };
  }
  const money = (n: number) => (n ? formatMoneyForEdit(Math.abs(n)) : '');
  return {
    id: t.id,
    date: t.date,
    account: t.account,
    payee: t.payee ?? null,
    category: t.category ?? null,
    notes: t.notes ?? '',
    payment: t.amount < 0 ? money(t.amount) : '',
    deposit: t.amount > 0 ? money(t.amount) : '',
    cleared: !!t.cleared,
    splits: (t.subtransactions ?? []).map(s => ({
      id: s.id,
      category: s.category ?? null,
      notes: s.notes ?? '',
      payment: s.amount < 0 ? money(s.amount) : '',
      deposit: s.amount > 0 ? money(s.amount) : '',
    })),
  };
}
