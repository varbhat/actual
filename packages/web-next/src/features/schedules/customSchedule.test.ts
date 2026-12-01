import type {
  RuleActionEntity,
  RuleConditionEntity,
} from '@actual-app/core/types/models';
import { describe, expect, it } from 'vitest';

import { hasCustomRule } from './customSchedule';

const base = [
  { field: 'payee', op: 'is', value: 'p1', type: 'id' },
  { field: 'account', op: 'is', value: 'a1', type: 'id' },
  { field: 'amount', op: 'isapprox', value: -500, type: 'number' },
  {
    field: 'date',
    op: 'isapprox',
    value: { frequency: 'monthly', start: '2026-01-01' },
    type: 'date',
  },
] as RuleConditionEntity[];
const link = [
  { op: 'link-schedule', value: 's1' },
] as unknown as RuleActionEntity[];

describe('hasCustomRule', () => {
  it('is false for a plain schedule', () => {
    expect(hasCustomRule({ _conditions: base, _actions: link })).toBe(false);
  });

  it('is true with an extra condition', () => {
    expect(
      hasCustomRule({
        _conditions: [
          ...base,
          { field: 'notes', op: 'contains', value: 'x', type: 'string' },
        ] as RuleConditionEntity[],
        _actions: link,
      }),
    ).toBe(true);
  });

  it('is true with an extra action', () => {
    expect(
      hasCustomRule({
        _conditions: base,
        _actions: [
          ...link,
          { op: 'set', field: 'category', value: 'c1' },
        ] as unknown as RuleActionEntity[],
      }),
    ).toBe(true);
  });
});
