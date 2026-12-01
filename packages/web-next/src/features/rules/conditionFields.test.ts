import { describe, expect, it, vi } from 'vitest';

import {
  changeConditionField,
  changeConditionOp,
  conditionFieldKey,
  conditionOps,
} from './conditionFields';
import { recurringText } from './recurringText';

vi.mock('i18next', () => ({
  t: (key: string, params?: Record<string, unknown>) =>
    key.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(params?.[k])),
}));

describe('conditionFieldKey', () => {
  it('maps amount options to the inflow/outflow pseudo-fields', () => {
    expect(
      conditionFieldKey({
        field: 'amount',
        op: 'gt',
        value: 1,
        options: { inflow: true },
      }),
    ).toBe('amount-inflow');
    expect(
      conditionFieldKey({
        field: 'amount',
        op: 'gt',
        value: 1,
        options: { outflow: true },
      }),
    ).toBe('amount-outflow');
    expect(conditionFieldKey({ field: 'amount', op: 'is', value: 1 })).toBe(
      'amount',
    );
  });
});

describe('changeConditionField', () => {
  it('sets options for inflow and keeps a compatible op/value', () => {
    expect(
      changeConditionField(
        { field: 'amount', op: 'gt', value: 500 },
        'amount-inflow',
      ),
    ).toEqual({
      field: 'amount',
      op: 'gt',
      value: 500,
      options: { inflow: true },
    });
  });

  it('drops the options when switching back to plain amount', () => {
    expect(
      changeConditionField(
        { field: 'amount', op: 'is', value: 5, options: { outflow: true } },
        'amount',
      ),
    ).toEqual({ field: 'amount', op: 'is', value: 5 });
  });

  it('resets op/value when the type changes', () => {
    const next = changeConditionField(
      { field: 'notes', op: 'contains', value: 'x' },
      'payee',
    );
    expect(next.value).toBeNull();
    expect(next.op).toBe('is');
  });
});

describe('conditionOps', () => {
  it('limits recurring dates to is / is approx', () => {
    expect(
      conditionOps({
        field: 'date',
        op: 'isapprox',
        value: { frequency: 'monthly', start: '2026-01-01' },
      }),
    ).toEqual(['is', 'isapprox']);
  });

  it('hides "is between" for inflow/outflow amounts', () => {
    expect(
      conditionOps({
        field: 'amount',
        op: 'is',
        value: 1,
        options: { inflow: true },
      }),
    ).not.toContain('isbetween');
  });
});

describe('changeConditionOp', () => {
  it('keeps a recurring date when toggling is / is approx', () => {
    const value = { frequency: 'monthly', start: '2026-01-01' };
    expect(
      changeConditionOp({ field: 'date', op: 'is', value }, 'isapprox').value,
    ).toBe(value);
  });

  it('wraps and unwraps list values', () => {
    expect(
      changeConditionOp({ field: 'payee', op: 'is', value: 'a' }, 'oneOf')
        .value,
    ).toEqual(['a']);
    expect(
      changeConditionOp(
        { field: 'payee', op: 'oneOf', value: ['a', 'b'] },
        'is',
      ).value,
    ).toBe('a');
  });
});

describe('recurringText', () => {
  it('describes interval and start', () => {
    expect(
      recurringText({ frequency: 'weekly', interval: 2, start: '2026-01-05' }),
    ).toBe('Every 2 weeks, starting 2026-01-05');
    expect(recurringText({ frequency: 'monthly', start: '' })).toBe(
      'Every month',
    );
  });
});
