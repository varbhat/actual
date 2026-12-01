import type {
  AccountEntity,
  TransactionEntity,
} from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import { categoryLabel, splitAmountLeft } from './rowFlags';

const tx = (extra: Partial<TransactionEntity>) =>
  ({
    id: 't',
    account: 'a',
    date: '2026-12-01',
    amount: 0,
    ...extra,
  }) as TransactionEntity;
const on = { id: 'on', offbudget: 0 } as AccountEntity;
const off = { id: 'off', offbudget: 1 } as AccountEntity;

describe('splitAmountLeft', () => {
  it('is null when the split adds up or for plain transactions', () => {
    expect(splitAmountLeft(tx({ amount: -100 }))).toBeNull();
    expect(
      splitAmountLeft(
        tx({
          amount: -100,
          is_parent: true,
          subtransactions: [tx({ amount: -60 }), tx({ amount: -40 })],
        }),
      ),
    ).toBeNull();
  });

  it('shows the unassigned amount in payment/deposit terms', () => {
    const lines = [tx({ amount: -80 })];
    expect(
      splitAmountLeft(
        tx({ amount: -100, is_parent: true, subtransactions: lines }),
      ),
    ).toBe(20);
    expect(
      splitAmountLeft(
        tx({
          amount: 100,
          is_parent: true,
          subtransactions: [tx({ amount: 120 })],
        }),
      ),
    ).toBe(-20);
  });

  it('falls back to the stored error', () => {
    expect(
      splitAmountLeft(
        tx({
          amount: -100,
          is_parent: true,
          error: { type: 'SplitTransactionError', version: 1, difference: -30 },
        }),
      ),
    ).toBe(30);
  });
});

describe('categoryLabel', () => {
  it('labels off budget, transfers and repairs like desktop', () => {
    expect(
      categoryLabel({ tx: tx({}), account: off, transferAccount: on }).kind,
    ).toBe('offBudget');
    expect(
      categoryLabel({ tx: tx({}), account: on, transferAccount: on }).kind,
    ).toBe('transfer');
    expect(
      categoryLabel({
        tx: tx({ category: 'c' }),
        account: on,
        transferAccount: on,
      }).kind,
    ).toBe('needsRepair');
    expect(
      categoryLabel({ tx: tx({}), account: on, transferAccount: off }).kind,
    ).toBe('needsCategory');
    expect(
      categoryLabel({
        tx: tx({ is_parent: true }),
        account: off,
        transferAccount: null,
      }).kind,
    ).toBe('split');
    expect(
      categoryLabel({
        tx: tx({}),
        account: on,
        transferAccount: null,
        isChild: true,
      }).kind,
    ).toBe('none');
  });
});
