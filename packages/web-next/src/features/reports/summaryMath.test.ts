import { describe, expect, it } from 'vitest';

import {
  monthsInWindow,
  summarize,
  summaryWindow,
  yearsInWindow,
} from './summaryMath';

const today = '2026-12-01';

describe('summary window', () => {
  it('ends today when the range ends in the current month', () => {
    expect(summaryWindow({ start: '2026-01', end: '2026-12' }, today)).toEqual({
      start: '2026-01-01',
      end: '2026-12-01',
    });
  });

  it('ends on the last day of a past or future end month', () => {
    expect(summaryWindow({ start: '2025-01', end: '2025-02' }, today)).toEqual({
      start: '2025-01-01',
      end: '2025-02-28',
    });
    expect(summaryWindow({ start: '2027-01', end: '2027-03' }, today).end).toBe(
      '2027-03-31',
    );
  });
});

describe('summary math (desktop summary-spreadsheet)', () => {
  it('counts whole months plus the elapsed part of the last one', () => {
    // Jan..Nov whole + 1/31 of December.
    expect(monthsInWindow('2026-01-01', '2026-12-01')).toBeCloseTo(11 + 1 / 31);
    expect(monthsInWindow('2026-03-01', '2026-03-31')).toBe(1);
  });

  it('counts years as days / 365.25', () => {
    expect(yearsInWindow('2026-01-01', '2026-12-31')).toBeCloseTo(365 / 365.25);
  });

  const w = { start: '2026-01-01', end: '2026-12-01' };

  it('sum', () => {
    expect(summarize('sum', w, -12345, 3)).toMatchObject({
      total: -12345,
      dividend: -12345,
      divisor: 0,
    });
  });

  it('average per month', () => {
    const r = summarize('avgPerMonth', w, 1000000, 40);
    expect(r.divisor).toBeCloseTo(11 + 1 / 31);
    expect(r.total).toBeCloseTo(1000000 / (11 + 1 / 31));
  });

  it('average per year', () => {
    const r = summarize('avgPerYear', w, 1000000, 40);
    expect(r.divisor).toBeCloseTo(335 / 365.25);
    expect(r.total).toBeCloseTo(1000000 / (335 / 365.25));
  });

  it('average per transaction', () => {
    expect(summarize('avgPerTransact', w, 1000, 4)).toMatchObject({
      total: 250,
      divisor: 4,
    });
    expect(summarize('avgPerTransact', w, 0, 0).total).toBe(0);
  });

  it('percentage rounds to two decimals', () => {
    expect(summarize('percentage', w, 1, 3, 3).total).toBe(33.33);
    expect(summarize('percentage', w, -500, 2, 2000)).toMatchObject({
      total: -25,
      dividend: -500,
      divisor: 2000,
    });
    expect(summarize('percentage', w, 5, 1, 0).total).toBe(0);
  });

  it('averages are zero without transactions', () => {
    expect(summarize('avgPerMonth', w, 0, 0)).toMatchObject({
      total: 0,
      divisor: 0,
    });
  });
});
