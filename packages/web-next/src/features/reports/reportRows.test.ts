import { describe, expect, it } from 'vitest';

import { buildReportRows } from './reportRows';
import type { RowInput } from './reportRows';

const periods = [
  { key: '2026-01', label: 'Jan' },
  { key: '2026-02', label: 'Feb' },
  { key: '2026-03', label: 'Mar' },
];

const base: RowInput = {
  data: [],
  periods,
  bucket: v => v,
  kind: 'net',
  split: 'category',
  name: id => id ?? 'Uncategorized',
  showHiddenCategories: true,
  showUncategorized: true,
  showEmpty: false,
  sortBy: 'desc',
  trimIntervals: false,
};

describe('buildReportRows', () => {
  it('clamps net payment per interval', () => {
    const { rows } = buildReportRows({
      ...base,
      kind: 'netPayment',
      data: [
        { id: 'a', month: '2026-01', amount: -500 },
        { id: 'a', month: '2026-02', amount: 300 },
      ],
    });
    expect(rows[0].byMonth).toEqual([-500, 0, 0]);
    expect(rows[0].total).toBe(-500);
  });

  it('trims empty leading and trailing intervals', () => {
    const out = buildReportRows({
      ...base,
      trimIntervals: true,
      data: [{ id: 'a', month: '2026-02', amount: 100 }],
    });
    expect(out.periods.map(p => p.key)).toEqual(['2026-02']);
    expect(out.rows[0].byMonth).toEqual([100]);
  });

  it('sorts by budget order and groups categories', () => {
    const order = new Map([
      ['b', 1],
      ['a', 2],
    ]);
    const { rows } = buildReportRows({
      ...base,
      sortBy: 'budget',
      order,
      data: [
        { id: 'a', month: '2026-01', amount: 900 },
        { id: 'b', month: '2026-01', amount: 100 },
      ],
    });
    expect(rows.map(r => r.id)).toEqual(['b', 'a']);

    const grouped = buildReportRows({
      ...base,
      groupOf: id => ({ id: id === 'c' ? 'g2' : 'g1', name: '' }),
      data: [
        { id: 'a', month: '2026-01', amount: 50 },
        { id: 'c', month: '2026-01', amount: 40 },
        { id: 'b', month: '2026-01', amount: 30 },
      ],
    });
    expect(grouped.rows.map(r => r.id)).toEqual(['a', 'b', 'c']);
  });
});
