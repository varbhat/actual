import { describe, expect, it } from 'vitest';

import { toBudgetActions } from './toBudgetMenu';

const base = {
  toBudget: 0,
  forNextMonth: 0,
  manualBuffered: 0,
  autoBuffered: 0,
};

describe('toBudgetActions', () => {
  it('offers move and hold when money is available and nothing is held', () => {
    expect(toBudgetActions({ ...base, toBudget: 100 })).toEqual([
      'transfer',
      'hold',
    ]);
  });

  it('hides hold and offers disabling the auto hold while income rolls over', () => {
    expect(
      toBudgetActions({
        toBudget: 100,
        forNextMonth: 500,
        manualBuffered: 0,
        autoBuffered: 500,
      }),
    ).toEqual(['transfer', 'disable-auto-hold']);
  });

  it('offers resetting a manual hold', () => {
    expect(
      toBudgetActions({
        toBudget: 0,
        forNextMonth: 300,
        manualBuffered: 300,
        autoBuffered: 0,
      }),
    ).toEqual(['reset-hold']);
  });

  it('offers cover when overbudgeted', () => {
    expect(toBudgetActions({ ...base, toBudget: -5 })).toEqual(['cover']);
  });

  it('offers nothing when all money is budgeted', () => {
    expect(toBudgetActions(base)).toEqual([]);
  });
});
