import { describe, expect, it, vi } from 'vitest';

import { valueText } from './ruleText';
import type { NameLookups } from './ruleText';

vi.mock('i18next', () => ({
  t: (key: string, params?: Record<string, unknown>) =>
    key.replace(/\{\{(\w+)\}\}/g, (_, k: string) => String(params?.[k])),
}));

const names: NameLookups = {
  payee: id => id,
  category: id => id,
  account: id => id,
  group: id => id,
  date: iso => `formatted:${iso}`,
};

describe('valueText', () => {
  it('formats full ISO dates with the budget date format', () => {
    expect(valueText('date', '2026-12-01', names)).toBe('formatted:2026-12-01');
  });

  it('leaves non-date values and partial dates alone', () => {
    expect(valueText('date', '2026-12', names)).toBe('2026-12');
    expect(valueText('notes', '2026-12-01', names)).toBe('2026-12-01');
  });

  it('falls back to the raw date without a formatter', () => {
    const { date: _unused, ...plain } = names;
    expect(valueText('date', '2026-12-01', plain)).toBe('2026-12-01');
  });

  it('formats the start date of recurring dates', () => {
    expect(
      valueText(
        'date',
        { frequency: 'monthly', interval: 1, start: '2026-11-28' },
        names,
      ),
    ).toBe('Every month, starting formatted:2026-11-28');
  });
});
