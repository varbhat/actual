import { describe, expect, it } from 'vitest';

import { trendLine } from './CustomReportChart';
import { bucketOf, cashFlowPeriods, periodsFor } from './periods';

describe('report periods', () => {
  const range = { start: '2026-01', end: '2026-02' };

  it('lists months, years and days', () => {
    expect(periodsFor(range, 'Monthly').map(p => p.key)).toEqual([
      '2026-01',
      '2026-02',
    ]);
    expect(
      periodsFor({ start: '2025-11', end: '2026-02' }, 'Yearly').map(
        p => p.key,
      ),
    ).toEqual(['2025', '2026']);
    expect(periodsFor(range, 'Daily')).toHaveLength(59);
  });

  it('buckets days into weeks that start on the chosen weekday', () => {
    // 2026-01-07 is a Wednesday; weeks start Sunday (0) → 2026-01-04.
    expect(bucketOf('2026-01-07', 'Weekly', '0')).toBe('2026-01-04');
    expect(periodsFor(range, 'Weekly', '0')[0].key).toBe('2025-12-28');
  });
});

describe('trendLine', () => {
  it('fits a straight line', () => {
    expect(trendLine([0, 10, 20])).toEqual([0, 10, 20]);
    expect(trendLine([10, 0, 20])).toEqual([5, 10, 15]);
  });
});

describe('quarters and bounds', () => {
  it('buckets quarters and clips bounds to the range', async () => {
    const { periodBounds } = await import('./periods');
    expect(
      periodsFor({ start: '2026-02-10', end: '2026-07-01' }, 'Quarterly').map(
        p => p.key,
      ),
    ).toEqual(['2026-01', '2026-04', '2026-07']);
    expect(bucketOf('2026-05-20', 'Quarterly')).toBe('2026-04');
    expect(
      periodBounds('2026-01', 'Quarterly', {
        start: '2026-02-10',
        end: '2026-07-01',
      }),
    ).toEqual({ start: '2026-02-10', end: '2026-03-31' });
  });
});

describe('cash flow periods', () => {
  it('uses days for short ranges, cut at today', () => {
    const p = cashFlowPeriods(
      { start: '2026-03-05', end: '2026-03-20' },
      '2026-03-10',
    );
    expect(p.daily).toBe(true);
    expect(p.keys).toEqual([
      '2026-03-05',
      '2026-03-06',
      '2026-03-07',
      '2026-03-08',
      '2026-03-09',
      '2026-03-10',
    ]);
  });

  it('uses days up to three months of months, like desktop', () => {
    const p = cashFlowPeriods(
      { start: '2026-01', end: '2026-03' },
      '2026-12-01',
    );
    expect(p.daily).toBe(true);
    expect(p.keys[0]).toBe('2026-01-01');
    expect(p.keys.at(-1)).toBe('2026-03-31');
  });

  it('uses months for longer ranges', () => {
    const p = cashFlowPeriods(
      { start: '2026-01', end: '2026-06' },
      '2026-06-10',
    );
    expect(p.daily).toBe(false);
    expect(p.keys).toEqual([
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
      '2026-06',
    ]);
    expect(p.end).toBe('2026-06-10');
  });
});
