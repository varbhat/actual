import { describe, expect, it } from 'vitest';

import {
  futureTransactionInfo,
  isFutureDate,
  scheduleRuleFor,
} from './scheduleFromTransaction';

describe('scheduleFromTransaction', () => {
  it('detects future dates', () => {
    expect(isFutureDate('2026-12-02', '2026-12-01')).toBe(true);
    expect(isFutureDate('2026-12-01', '2026-12-01')).toBe(false);
  });
  it('flags dates beyond the upcoming window', () => {
    const near = futureTransactionInfo('2026-12-05', '7', '2026-12-01');
    expect(near).toEqual({
      isBeyondWindow: false,
      daysUntilTransaction: 4,
      upcomingDays: 7,
    });
    expect(
      futureTransactionInfo('2026-12-20', '7', '2026-12-01').isBeyondWindow,
    ).toBe(true);
  });
  it('builds conditions and actions for a simple transaction', () => {
    const { conditions, actions } = scheduleRuleFor({
      date: '2026-12-20',
      amount: -1200,
      payee: 'p',
      account: 'a',
      category: 'c',
      notes: 'hi',
      is_parent: false,
    });
    expect(conditions.map(c => c.field)).toEqual([
      'date',
      'amount',
      'payee',
      'account',
    ]);
    expect(actions).toEqual([
      { op: 'set', field: 'category', value: 'c' },
      { op: 'set', field: 'notes', value: 'hi' },
    ]);
  });
  it('builds split actions', () => {
    const { actions } = scheduleRuleFor({
      date: '2026-12-20',
      amount: -300,
      payee: 'p',
      account: 'a',
      category: null,
      notes: '',
      is_parent: true,
      subtransactions: [
        { amount: -100, payee: 'p', category: 'c1', notes: '' },
        { amount: -200, payee: 'p', category: null, notes: 'x' },
      ],
    });
    expect(
      actions.map(a => [
        a.op,
        'options' in a ? a.options?.splitIndex : undefined,
      ]),
    ).toEqual([
      ['set', 1],
      ['set-split-amount', 1],
      ['set', 1],
      ['set', 2],
      ['set-split-amount', 2],
      ['set', 2],
    ]);
  });
});
