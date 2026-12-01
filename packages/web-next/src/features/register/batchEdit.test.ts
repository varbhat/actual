import type { TransactionEntity } from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import {
  batchEditDiff,
  canMakeSplit,
  makeSplitChanges,
  ruleFromTransactions,
} from './batchEdit';

function tx(id: string, patch: Partial<TransactionEntity> = {}) {
  return {
    id,
    account: 'a1',
    date: '2026-01-05',
    amount: -1000,
    notes: 'coffee',
    cleared: false,
    reconciled: false,
    is_parent: false,
    is_child: false,
    ...patch,
  } as TransactionEntity;
}

function notesOf(diff: ReturnType<typeof batchEditDiff>) {
  return Object.fromEntries(diff.updated.map(u => [u.id, u.notes]));
}

describe('batchEditDiff', () => {
  const list = [tx('t1'), tx('t2', { notes: null as never }), tx('t3')];

  it('prepends, appends and replaces notes', () => {
    expect(
      notesOf(batchEditDiff(list, ['t1', 't2'], 'notes', '#a ', 'prepend')),
    ).toEqual({ t1: '#a coffee', t2: '#a ' });
    expect(
      notesOf(batchEditDiff(list, ['t1'], 'notes', ' #b', 'append')),
    ).toEqual({ t1: 'coffee #b' });
    expect(
      notesOf(batchEditDiff(list, ['t3'], 'notes', 'tea', 'replace')),
    ).toEqual({ t3: 'tea' });
  });

  it('finds and replaces with a regex', () => {
    const diff = batchEditDiff(
      list,
      ['t1'],
      'notes',
      { find: 'c(o+)', replace: 'C$1', useRegex: true },
      'findAndReplace',
    );
    expect(notesOf(diff)).toEqual({ t1: 'Coffee' });
  });

  it('toggles cleared but leaves reconciled rows alone', () => {
    const rows = [tx('t1'), tx('t2', { reconciled: true })];
    const diff = batchEditDiff(rows, ['t1', 't2'], 'cleared', null);
    expect(diff.updated.map(u => [u.id, u.cleared])).toEqual([['t1', true]]);
  });

  it('unlocks rows moved to another account', () => {
    const diff = batchEditDiff(
      [tx('t1', { reconciled: true, cleared: true })],
      ['t1'],
      'account',
      'a2',
    );
    expect(diff.updated[0]).toMatchObject({ account: 'a2', reconciled: false });
  });
});

describe('make split', () => {
  it('needs two plain rows on the same date and account', () => {
    expect(canMakeSplit([tx('t1')])).toBe(false);
    expect(canMakeSplit([tx('t1'), tx('t2')])).toBe(true);
    expect(canMakeSplit([tx('t1'), tx('t2', { date: '2026-01-06' })])).toBe(
      false,
    );
    expect(canMakeSplit([tx('t1'), tx('t2', { reconciled: true })])).toBe(
      false,
    );
  });

  it('creates a parent with the summed amount', () => {
    const { added, updated } = makeSplitChanges([
      tx('t1', { cleared: true }),
      tx('t2', { amount: -500 }),
    ]);
    expect(added[0]).toMatchObject({ amount: -1500, cleared: false });
    expect(updated.map(u => [u.id, u.parent_id, u.is_child])).toEqual([
      ['t1', added[0].id, true],
      ['t2', added[0].id, true],
    ]);
  });
});

describe('ruleFromTransactions', () => {
  it('matches payee and amount and sets the category', () => {
    const rule = ruleFromTransactions([
      tx('t1', { payee: 'p1', category: 'c' }),
    ]);
    expect(rule.conditions).toEqual([
      { field: 'payee', op: 'is', value: 'p1', type: 'id' },
      { field: 'amount', op: 'isapprox', value: -1000, type: 'number' },
    ]);
    expect(rule.actions).toEqual([
      {
        op: 'set',
        field: 'category',
        value: 'c',
        type: 'id',
        options: { splitIndex: 0 },
      },
    ]);
  });
});
