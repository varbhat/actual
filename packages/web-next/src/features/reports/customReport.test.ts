import { describe, expect, it } from 'vitest';

import {
  DEFAULT_REPORT,
  liveRange,
  normalizeReport,
  reportRange,
  selectedCategoryIds,
  withSelectedCategories,
} from './customReport';

const today = '2026-12-15';

describe('custom report live ranges', () => {
  it('resolves day-level ranges', () => {
    expect(liveRange('Last 30 days', true, '2020-01-01', '0', today)).toEqual({
      start: '2026-11-16',
      end: today,
    });
    // 2026-12-15 is a Tuesday; weeks start Sunday.
    expect(liveRange('This week', true, '2020-01-01', '0', today)).toEqual({
      start: '2026-12-13',
      end: '2026-12-19',
    });
    expect(liveRange('Last week', false, '2020-01-01', '0', today)).toEqual({
      start: '2026-12-06',
      end: '2026-12-12',
    });
  });

  it('includes or excludes the current month like Actual', () => {
    expect(liveRange('Last 3 months', true, '2020-01-01', '0', today)).toEqual({
      start: '2026-09-01',
      end: '2026-12-31',
    });
    expect(liveRange('Last 3 months', false, '2020-01-01', '0', today)).toEqual(
      { start: '2026-09-01', end: '2026-11-30' },
    );
  });

  it('clamps to the first transaction and handles prior year to date', () => {
    expect(liveRange('Year to date', true, '2026-03-04', '0', today)).toEqual({
      start: '2026-03-04',
      end: today,
    });
    expect(
      liveRange('Prior year to date', true, '2020-01-01', '0', today),
    ).toEqual({ start: '2025-01-01', end: '2025-12-15' });
  });

  it('uses saved days for static reports', () => {
    expect(
      reportRange(
        {
          ...DEFAULT_REPORT,
          isDateStatic: true,
          startDate: '2026-02-03',
          endDate: '2026-04',
        },
        '2020-01',
      ),
    ).toEqual({ start: '2026-02-03', end: '2026-04-30' });
  });
});

describe('normalizeReport', () => {
  it('keeps split, type and range valid for the graph and interval', () => {
    const area = normalizeReport({ ...DEFAULT_REPORT, graphType: 'AreaGraph' });
    expect(area.groupBy).toBe('Interval');
    const back = normalizeReport({ ...area, graphType: 'BarGraph' });
    expect(back.groupBy).toBe('Category');
    expect(
      normalizeReport({
        ...DEFAULT_REPORT,
        graphType: 'DonutGraph',
        balanceType: 'Net',
      }).balanceType,
    ).toBe('Payment');
    expect(
      normalizeReport({
        ...DEFAULT_REPORT,
        mode: 'time',
        graphType: 'LineGraph',
        interval: 'Daily',
        dateRange: 'Last 12 months',
      }).dateRange,
    ).toBe('This month');
  });
});

describe('category selection', () => {
  const all = ['a', 'b', 'c'];
  it('round-trips through a oneOf condition', () => {
    const conditions = withSelectedCategories([], ['a', 'c'], all);
    expect(conditions).toEqual([
      { field: 'category', op: 'oneOf', value: ['a', 'c'], type: 'id' },
    ]);
    expect(selectedCategoryIds(conditions, all)).toEqual(['a', 'c']);
    expect(withSelectedCategories(conditions, all, all)).toEqual([]);
  });
});
